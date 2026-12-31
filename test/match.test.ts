/**
 * What the tool suggests, and nothing else. Every catalog entry needs a sample
 * here, and every sample lists all of its suggestions: this is what keeps the
 * tool from suggesting too much again.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { MCP_CATALOG, SKILLS_CATALOG } from "../src/catalog/index.js";
import { createPlan } from "../src/plan.js";
import { matchCatalog, readRepo } from "../src/repo.js";

let root: string;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "agents-init-match-"));
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

type Files = Record<string, string>;
const npm = (...names: string[]): Files => ({
  "package.json": JSON.stringify({ dependencies: Object.fromEntries(names.map((name) => [name, "1"])) }),
});
const py = (...names: string[]): Files => ({ "requirements.txt": names.join("\n") });

function suggest(files: Files): string[] {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), content);
  }
  const repo = readRepo(root);
  return [
    ...matchCatalog(MCP_CATALOG, repo).map((m) => m.entry.key),
    ...matchCatalog(SKILLS_CATALOG, repo).map((m) => `skill:${m.entry.skill}`),
  ];
}

const SAMPLES: [name: string, files: Files, expected: string[]][] = [
  // Nothing to suggest
  ["an empty folder", {}, []],
  ["Express", npm("express", "cors", "typescript", "vitest"), []],
  ["React without Next.js", npm("react", "react-dom", "vite", "tailwindcss"), []],
  ["Express with Postgres and Redis", npm("express", "pg", "ioredis"), []],
  ["Rust", { "Cargo.toml": '[dependencies]\naxum = "0.9"\n', "src/main.rs": "" }, []],
  ["Go", { "go.mod": "module x\n" }, []],
  ["Django", { ...py("Django>=6", "psycopg[binary]", "celery"), "manage.py": "" }, []],
  ["a Cordova plugin", { ...npm(), "plugin.xml": "", "src/ios/A.m": "" }, []],
  ["any project on GitHub", { ".github/workflows/ci.yml": "", ".gitlab-ci.yml": "" }, []],
  ["an app that stores files in S3", npm("@aws-sdk/client-s3", "@azure/identity"), []],
  ["a React Native app with a list from Shopify", npm("react-native", "@shopify/flash-list"), []],
  ["a tool that can connect to Databricks too", py("sqlalchemy", "databricks-sql-connector", "boto3"), []],
  ["App Engine, which has an app.yaml too", { ...py("flask", "databricks-sql-connector"), "app.yaml": "runtime: python314\n" }, []],

  // Web
  ["Next.js", npm("next", "react", "tailwindcss"), ["skill:vercel-react-best-practices"]],
  [
    "a Next.js shop",
    npm("next", "@prisma/client", "stripe", "@playwright/test"),
    [
      "stripe",
      "skill:vercel-react-best-practices",
      "skill:prisma-client-api",
      "skill:stripe-best-practices",
      "skill:playwright-cli",
    ],
  ],
  ["Angular", npm("@angular/core", "rxjs"), ["skill:angular-developer"]],
  ["Supabase", npm("@supabase/ssr"), ["supabase", "skill:supabase"]],
  ["Supabase, by its folder", { "supabase/config.toml": "" }, ["supabase", "skill:supabase"]],
  ["Cloudflare Worker", { ...npm("hono"), "wrangler.jsonc": "{}" }, ["cloudflare", "skill:wrangler"]],
  ["Vercel", { ...npm(), "vercel.json": "{}" }, ["vercel"]],
  ["Netlify", { "netlify.toml": "" }, ["netlify"]],
  ["Clerk and Sentry", npm("@clerk/nextjs", "@sentry/node"), ["sentry", "clerk"]],
  ["Sanity", npm("next-sanity"), ["sanity"]],
  ["Contentful", npm("contentful"), ["contentful"]],
  ["Shopify", npm("@shopify/shopify-api"), ["shopify"]],
  ["Medusa", npm("@medusajs/medusa"), ["medusa"]],

  // Python
  ["FastAPI", py("fastapi[standard]==0.150", "sqlmodel"), ["skill:fastapi"]],
  ["Stripe in Python", py("stripe"), ["stripe", "skill:stripe-best-practices"]],
  ["LangChain and OpenAI", py("langchain", "openai"), ["openai-docs", "langchain-docs"]],
  ["Sentry in Python", py("sentry_sdk"), ["sentry"]],

  // Databricks
  ["a Databricks bundle", { "databricks.yml": "bundle:\n" }, ["skill:databricks-core"]],
  [
    "a Databricks app with Streamlit",
    { ...py("streamlit", "databricks-sdk"), "app.yaml": "command: []\n" },
    ["skill:databricks-core", "skill:databricks-apps-python"],
  ],
  [
    "a Databricks app with AppKit",
    { ...npm("@databricks/appkit"), "app.yaml": "", "databricks.yml": "" },
    ["skill:databricks-core", "skill:databricks-apps"],
  ],

  // Mobile
  [
    "Flutter",
    { "pubspec.yaml": "name: x\ndependencies:\n  flutter:\n    sdk: flutter\n" },
    ["skill:flutter-apply-architecture-best-practices"],
  ],
  ["Dart without Flutter", { "pubspec.yaml": "name: x\ndependencies:\n  args: ^3.0.0\n" }, []],

  // Backends, infrastructure and CI
  ["Neon", npm("@neondatabase/serverless"), ["neon"]],
  ["PlanetScale", npm("@planetscale/database"), ["planetscale"]],
  ["MongoDB", npm("mongoose"), ["mongodb"]],
  ["Firebase", { "firebase.json": "{}" }, ["firebase"]],
  ["Convex", npm("convex"), ["convex"]],
  ["Appwrite", npm("node-appwrite"), ["appwrite"]],
  ["Pinecone", py("pinecone"), ["pinecone"]],
  ["AWS CDK", npm("aws-cdk-lib"), ["aws-knowledge"]],
  ["Azure", { "infra/main.bicep": "" }, ["azure"]],
  ["DigitalOcean", { ".do/app.yaml": "" }, ["digitalocean"]],
  ["Render", { "render.yaml": "" }, ["render"]],
  ["Railway", { "railway.toml": "" }, ["railway"]],
  ["Terraform in a folder", { "infra/prod/main.tf": "" }, ["terraform", "skill:terraform-style-guide"]],
  ["Pulumi", { "Pulumi.yaml": "" }, ["pulumi"]],
  ["New Relic", npm("newrelic"), ["newrelic"]],
  ["CircleCI", { ".circleci/config.yml": "" }, ["circleci"]],
];

describe("suggestions", () => {
  it.each(SAMPLES)("for %s", (_name, files, expected) => {
    expect(suggest(files)).toEqual(expected);
  });

  it("has a sample for every entry in the catalog", () => {
    const covered = new Set(SAMPLES.flatMap(([, , expected]) => expected));
    const all = [...MCP_CATALOG.map((m) => m.key), ...SKILLS_CATALOG.map((s) => `skill:${s.skill}`)];
    expect(all.filter((name) => !covered.has(name))).toEqual([]);
  });

  it("stops at five skills and names the rest", async () => {
    suggest(npm("next", "@prisma/client", "stripe", "@supabase/ssr", "@playwright/test", "wrangler"));
    const plan = await createPlan({ root });
    expect(plan.skills).toHaveLength(5);
    expect(plan.notes.join()).toContain("playwright-cli (microsoft/playwright-cli)");
  });
});

describe("manifests", () => {
  const names = (files: Files) => {
    suggest(files);
    return [...readRepo(root).dependencies].map(([name, path]) => `${name} in ${path}`);
  };

  it("reads uv workspaces", () => {
    expect(
      names({
        "pyproject.toml": '[tool.uv.workspace]\nmembers = ["backend", "libs/*"]\nexclude = ["libs/old"]\n',
        "backend/pyproject.toml": '[project]\ndependencies = ["fastapi"]\n',
        "libs/old/pyproject.toml": '[project]\ndependencies = ["stripe"]\n',
      })
    ).toEqual(["py:fastapi in backend/pyproject.toml"]);
  });

  it("reads npm and pnpm workspaces, but nothing that is excluded, installed or an example", () => {
    expect(
      names({
        "package.json": JSON.stringify({ workspaces: { packages: ["apps/*", "examples/*", "example-apps/*"] } }),
        "pnpm-workspace.yaml": 'packages:\n  - "packages/**"\n  - "!packages/old"\n',
        "apps/web/package.json": '{"dependencies":{"next":"16"}}',
        "packages/a/b/package.json": '{"devDependencies":{"stripe":"18"}}',
        "packages/old/package.json": '{"dependencies":{"firebase":"1"}}',
        "packages/a/node_modules/x/package.json": '{"dependencies":{"convex":"1"}}',
        "example-apps/sync/package.json": '{"dependencies":{"@prisma/client":"7"}}',
        "examples/shop/package.json": '{"dependencies":{"@medusajs/medusa":"2"}}',
      })
    ).toEqual(["npm:next in apps/web/package.json", "npm:stripe in packages/a/b/package.json"]);
  });

  it("reads every place where pyproject.toml lists dependencies", () => {
    expect(
      names({
        "pyproject.toml": `
[project]
dependencies = [
  "FastAPI[standard]>=0.150; python_version > '3.11'",  # a comment with "quotes"
  "sentry_sdk",
]
[project.optional-dependencies]
pay = ["stripe"]
[dependency-groups]
dev = ["pytest", { include-group = "lint" }]
[tool.poetry.dependencies]
boto3 = "*"
[tool.poetry.group.ai.dependencies]
openai = { version = "2" }
`,
      }).map((line) => line.split(" ")[0])
    ).toEqual(["py:fastapi", "py:sentry-sdk", "py:stripe", "py:pytest", "py:boto3", "py:openai"]);
  });

  it("skips lines in requirements.txt that name no package", () => {
    expect(
      names({ "requirements.txt": "# stripe\n-r base.txt\n--index-url https://x\nhttps://x/openai.whl\n\n  Flask == 3 # web\n" })
    ).toEqual(["py:flask in requirements.txt"]);
  });

  it.each([
    ["package.json", "{ // no comments here\n}"],
    ["pyproject.toml", "[project"],
    ["pubspec.yaml", "a: [1"],
  ])("stops at a %s it cannot parse", (path, content) => {
    expect(() => suggest({ [path]: content })).toThrow(`Cannot parse ${path}`);
  });
});

describe("catalog", () => {
  const RULE = /^((npm|py|dart):[@\w./-]+\*?|file:[\w.*/{},-]+)( \+ ((npm|py|dart):[@\w./-]+\*?|file:[\w.*/{},-]+))*$/;
  // Where each launcher names what it runs, and what a pin looks like
  const PINNED: Record<string, RegExp> = {
    npx: /^-y (@[\w.-]+\/)?[\w.-]+@\d+\.\d+\.\d+( |$)/,
    docker: /^run .*[\w./-]+:\d+\.\d+\.\d+$/,
  };

  it("has no duplicates and only well-formed rules", () => {
    const names = [...MCP_CATALOG.map((m) => m.key), ...SKILLS_CATALOG.map((s) => s.skill)];
    expect(new Set(MCP_CATALOG.map((m) => m.key)).size).toBe(MCP_CATALOG.length);
    expect(new Set(SKILLS_CATALOG.map((s) => s.skill)).size).toBe(SKILLS_CATALOG.length);
    expect(names.filter((name) => !/^[a-z0-9-]+$/.test(name))).toEqual([]);
    const rules = [...MCP_CATALOG, ...SKILLS_CATALOG].flatMap((entry) => entry.when);
    expect(rules.filter((rule) => !RULE.test(rule))).toEqual([]);
  });

  it.each(SKILLS_CATALOG.map((s) => [s.skill, s] as const))("pins the skill %s to a commit", (_name, skill) => {
    expect(skill.ref).toMatch(/^[0-9a-f]{40}$/);
  });

  it.each(MCP_CATALOG.map((m) => [m.key, m] as const))("pins the server %s and holds no secret", (_name, { server, docs }) => {
    expect(docs).toMatch(/^https:\/\//);
    if ("url" in server) expect(server.url).toMatch(/^https:\/\//);
    else expect((server.args ?? []).join(" ")).toMatch(PINNED[server.command]);
    const values = Object.values({ ...("env" in server && server.env), ...("headers" in server && server.headers) });
    expect(values.filter((value) => value !== "true" && !/\$\{[A-Z0-9_]+(:-\w+)?\}/.test(value))).toEqual([]);
  });
});
