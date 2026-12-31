/**
 * What a run does to somebody else's repository.
 *
 * `claude` and `npx` are replaced by stubs on PATH, so these tests need no
 * network and spend nothing.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  chmodSync,
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { MCP_CATALOG, SKILLS_CATALOG } from "../src/catalog/index.js";
import { applyPlan, createPlan, type AgentsInitOptions } from "../src/plan.js";
import type { Change } from "../src/types.js";
import { BACKUP_DIR } from "../src/utils.js";

const SECRET = "literal-secret-123";
const MCP_JSON = JSON.stringify({
  note: "a top-level key",
  mcpServers: {
    internal: { type: "http", url: "https://mcp.corp.example", headers: { Authorization: SECRET } },
    stripe: { command: "our-own-stripe" },
  },
});

let root: string;
let bin: string;
const originalPath = process.env.PATH;

/** Write files into the repository under test */
function repo(files: Record<string, string>): void {
  for (const [path, content] of Object.entries(files)) {
    mkdirSync(join(root, path, ".."), { recursive: true });
    writeFileSync(join(root, path), content);
  }
}

/** Put an executable shell script on PATH */
function stub(name: string, script: string): void {
  writeFileSync(join(bin, name), `#!/bin/sh\n${script}\n`);
  chmodSync(join(bin, name), 0o755);
}

function snapshot(): Record<string, string> {
  const files: Record<string, string> = {};
  for (const entry of readdirSync(root, { recursive: true, encoding: "utf-8" })) {
    const path = join(root, entry);
    files[entry] = lstatSync(path).isFile() ? readFileSync(path, "utf-8") : "(not a file)";
  }
  return files;
}

const read = (path: string) => readFileSync(join(root, path), "utf-8");
const action = (changes: Change[], target: string) => changes.find((c) => c.target === target)?.action;
const preview = async (options: AgentsInitOptions = {}) => (await createPlan({ root, ...options })).changes;
const init = async (options: AgentsInitOptions = {}) => applyPlan(await createPlan({ root, ...options }));
const nodeApp = (extra: object = {}) =>
  JSON.stringify({ dependencies: { express: "5" }, scripts: { start: "node ." }, ...extra });

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "agents init ő-")); // a space and a non-ASCII letter
  bin = mkdtempSync(join(tmpdir(), "agents-init-bin-"));
  process.env.PATH = `${bin}${delimiter}${originalPath}`;
  stub("npx", "exit 1");
});

afterEach(() => {
  process.env.PATH = originalPath;
  rmSync(root, { recursive: true, force: true });
  rmSync(bin, { recursive: true, force: true });
});

describe("dry run", () => {
  it.each([false, true])("writes nothing and starts nothing (force: %s)", async (force) => {
    repo({
      "package.json": nodeApp({ dependencies: { stripe: "18" } }),
      "AGENTS.md": "# Ours\n",
      ".mcp.json": MCP_JSON,
    });
    stub("npx", `touch "${root}/npx-was-called"`);
    stub("claude", `touch "${root}/claude-was-called"`);
    const before = snapshot();

    const changes = await preview({ force, claude: true });

    expect(snapshot()).toEqual(before);
    expect(changes.length).toBeGreaterThan(3);
  });

  it("announces what the real run then does", async () => {
    repo({ "package.json": nodeApp({ dependencies: { mongodb: "6" } }), "CLAUDE.md": "# Ours\n" });
    const announced = await preview();
    expect(await init()).toEqual(announced);
  });
});

describe("files that already exist", () => {
  it("are kept or extended, never replaced, and a second run changes nothing", async () => {
    repo({
      "package.json": nodeApp({ dependencies: { stripe: "18", "@sentry/node": "9" } }),
      "AGENTS.md": "# Ours\n\nNever deploy on Friday.\n",
      "CLAUDE.md": "# Claude\n\nKeep me.\n",
      ".mcp.json": MCP_JSON,
    });
    chmodSync(join(root, ".mcp.json"), 0o600);

    const changes = await init({ noSkills: true });

    expect(read("AGENTS.md")).toBe("# Ours\n\nNever deploy on Friday.\n");
    expect(read("CLAUDE.md")).toBe("@AGENTS.md\n\n# Claude\n\nKeep me.\n");
    const mcp = JSON.parse(read(".mcp.json"));
    expect(mcp.note).toBe("a top-level key");
    expect(mcp.mcpServers.stripe).toEqual({ command: "our-own-stripe" });
    expect(mcp.mcpServers.sentry.url).toBe("https://mcp.sentry.dev/mcp");
    expect(statSync(join(root, ".mcp.json")).mode & 0o777).toBe(0o600);
    expect(action(changes, "AGENTS.md")).toBe("keep");

    const before = snapshot();
    await init({ noSkills: true });
    expect(snapshot()).toEqual(before);
  });

  it("are backed up outside of git before --force replaces them", async () => {
    repo({
      "package.json": nodeApp({ dependencies: { stripe: "18" } }),
      "AGENTS.md": "# Ours\n",
      ".mcp.json": MCP_JSON,
    });

    await init({ noSkills: true, force: true });

    expect(read("AGENTS.md")).toContain("npm run start");
    const backups = readdirSync(join(root, BACKUP_DIR));
    const saved = (name: string) => read(join(BACKUP_DIR, backups.find((f) => f.startsWith(name))!));
    expect(saved("AGENTS.md")).toBe("# Ours\n");
    expect(saved(".mcp.json")).toBe(MCP_JSON);
    expect(saved(".gitignore")).toBe("*\n");
  });

  it("leaves a .mcp.json it cannot parse alone and says so", async () => {
    const broken = '{ "mcpServers": { /* a comment */ } }';
    repo({ "package.json": nodeApp({ dependencies: { stripe: "18" } }), ".mcp.json": broken });

    const changes = await init({ noSkills: true, force: true });

    expect(read(".mcp.json")).toBe(broken);
    expect(action(changes, ".mcp.json")).toBe("fail");
  });

  it.skipIf(process.getuid?.() === 0)("does not take a file it may not read for a missing one", async () => {
    repo({ "package.json": nodeApp({ dependencies: { stripe: "18" } }), ".mcp.json": MCP_JSON, "CLAUDE.md": "# Ours\n" });
    chmodSync(join(root, ".mcp.json"), 0);
    chmodSync(join(root, "CLAUDE.md"), 0);

    const changes = await init({ noSkills: true });

    expect(changes.filter((c) => c.action === "fail").map((c) => c.target)).toEqual(["AGENTS.md", ".mcp.json"]);
    expect(changes[0].note).toContain("CLAUDE.md");
    expect(existsSync(join(root, "AGENTS.md"))).toBe(false);
    chmodSync(join(root, ".mcp.json"), 0o600);
    chmodSync(join(root, "CLAUDE.md"), 0o600);
    expect(read(".mcp.json")).toBe(MCP_JSON);
    expect(read("CLAUDE.md")).toBe("# Ours\n");
  });

  it.each([false, true])("keeps a CLAUDE.md that is a link to AGENTS.md (force: %s)", async (force) => {
    repo({ "package.json": nodeApp(), "AGENTS.md": "# Ours\n" });
    symlinkSync("AGENTS.md", join(root, "CLAUDE.md"));

    await init({ force });

    expect(lstatSync(join(root, "CLAUDE.md")).isSymbolicLink()).toBe(true);
    expect(read("AGENTS.md")).toContain(force ? "npm run start" : "# Ours\n");
  });
});

describe("secrets", () => {
  it("stay in the file that a linked .mcp.json points to", async () => {
    writeFileSync(join(bin, "shared.json"), MCP_JSON);
    symlinkSync(join(bin, "shared.json"), join(root, ".mcp.json"));
    repo({ "package.json": nodeApp({ dependencies: { mongodb: "6" } }) });

    await init({ noSkills: true });

    expect(lstatSync(join(root, ".mcp.json")).isSymbolicLink()).toBe(true);
    expect(readFileSync(join(bin, "shared.json"), "utf-8")).toContain("mongodb-mcp-server");
  });

  it("never leave .mcp.json, neither into a file nor into the plan", async () => {
    repo({
      "package.json": nodeApp({ dependencies: { mongodb: "6" } }),
      ".mcp.json": MCP_JSON,
      ".env.example.mcp": "# our note\nOTHER=\n",
    });

    const plan = await createPlan({ root });
    expect(JSON.stringify([plan, [...plan.repo.dependencies]])).not.toContain(SECRET);
    await applyPlan(plan);

    const leaks = Object.entries(snapshot()).filter(
      ([path, content]) => path !== ".mcp.json" && content.includes(SECRET)
    );
    expect(leaks).toEqual([]);
    expect(read(".env.example.mcp")).toBe("# our note\nOTHER=\nMDB_MCP_CONNECTION_STRING=\n");
  });

  it("in a report of version 1.x are pointed out", async () => {
    repo({ "package.json": nodeApp() });
    expect((await createPlan({ root })).notes).toEqual([]);
    repo({ ".claude/agents-init.report.json": "{}" });
    expect((await createPlan({ root })).notes.join()).toContain("Delete it");
  });
});

describe("a repository that 1.0.2 has set up", () => {
  it("keeps its files, gets the import and the new server, and hears about old settings", async () => {
    repo({
      "package.json": nodeApp({ dependencies: { stripe: "18", "@sentry/node": "9" } }),
      "AGENTS.md": "# AGENTS.md\n\nGenerated by 1.0.2\n",
      "CLAUDE.md": "# CLAUDE.md\n\nSee AGENTS.md\n",
      ".mcp.json":
        '{"mcpServers":{"mysql":{"command":"npx","args":["-y","@modelcontextprotocol/server-mysql"]},"sentry":{"command":"npx","args":["-y","@sentry/mcp"]}}}',
      ".claude/agents/backend-developer.md": "placeholder\n",
      ".claude/commands/agents-init.md": "npx agents-init@latest --no-subagents\n",
    });
    const before = snapshot();

    const changes = await init({ noSkills: true });

    expect(changes.find((c) => c.note?.includes("--force"))?.note).toContain("not the ones above: sentry");
    const after = snapshot();
    expect(Object.keys(after).filter((path) => after[path] !== before[path]).sort()).toEqual([".mcp.json", "CLAUDE.md"]);
    expect(Object.keys(JSON.parse(read(".mcp.json")).mcpServers)).toEqual(["mysql", "sentry", "stripe"]);
  });
});

describe("AGENTS.md", () => {
  it("names the project, and only scripts that exist", async () => {
    repo({
      "package.json": nodeApp({ name: "shop", description: "Sells tea.", scripts: { start: "node .", lint: "eslint" } }),
      "pnpm-lock.yaml": "",
    });
    await init();
    const text = read("AGENTS.md");
    expect(text).toContain("work on shop.\n\nSells tea.");
    expect(text).toContain("pnpm install\npnpm run start\npnpm run lint\n");
    expect(text).not.toMatch(/run (dev|build|test)|MCP/);
  });

  it.each([
    ["Python", { "requirements.txt": "fastapi\npytest\n" }, "```bash\npytest\n```"],
    ["Rust", { "Cargo.toml": "" }, "cargo build\ncargo test"],
    ["an unknown stack", { "main.zig": "" }, "No commands were found."],
  ])("does not tell %s to use npm", async (_name, files, expected) => {
    repo(files);
    await init({ noSkills: true });
    expect(read("AGENTS.md")).toContain(expected);
    expect(read("AGENTS.md")).not.toContain("npm");
  });

  it("lists only commands that work at the root", async () => {
    repo({
      "package.json": nodeApp({ workspaces: ["apps/*"] }),
      "apps/web/package.json": "{}",
      "apps/web/pnpm-lock.yaml": "",
      "apps/web/Cargo.toml": "",
      "apps/web/requirements.txt": "pytest\n",
    });
    await init();
    expect(read("AGENTS.md")).toContain("```bash\nnpm install\nnpm run start\n```");
  });

  it("is all that is written when servers and skills are switched off", async () => {
    repo({ "package.json": nodeApp({ dependencies: { stripe: "18" } }) });
    const changes = await init({ noSkills: true, noMcp: true });
    expect(changes.map((c) => c.target)).toEqual(["AGENTS.md", "CLAUDE.md"]);
  });
});

describe("the Claude CLI", () => {
  it("is not called unless asked for", async () => {
    stub("claude", `touch "${bin}/called"`);
    repo({ "package.json": nodeApp() });
    await init();
    expect(existsSync(join(bin, "called"))).toBe(false);
  });

  it("writes the document it returns", async () => {
    stub("claude", `pwd > "${bin}/cwd"; echo "# AGENTS.md"; echo; echo "By Claude"`);
    repo({ "package.json": nodeApp() });
    await init({ claude: true });
    expect(read("AGENTS.md")).toBe("# AGENTS.md\n\nBy Claude\n");
    expect(readFileSync(join(bin, "cwd"), "utf-8")).toContain("agents init"); // runs in the target repository
  });

  it("does not load the settings of the repository, which can hold hooks", async () => {
    stub("claude", `echo "# $*"`);
    repo({ "package.json": nodeApp() });
    await init({ claude: true });
    expect(read("AGENTS.md")).toContain("--setting-sources user --strict-mcp-config --tools Read,Glob,Grep");
  });

  it("changes nothing when the answer is not a document", async () => {
    stub("claude", 'echo "Do you want me to create the file?"');
    repo({ "package.json": nodeApp(), "AGENTS.md": "# Ours\n" });
    const changes = await init({ claude: true, force: true });
    expect(read("AGENTS.md")).toBe("# Ours\n");
    expect(changes[0]).toMatchObject({ action: "fail", target: "AGENTS.md" });
  });
});

describe("skills", () => {
  it("are installed in one call per repository, pinned, with telemetry off", async () => {
    stub(
      "npx",
      `printf '%s\\n' "$@" "telemetry=$DISABLE_TELEMETRY" >> "${bin}/calls"; mkdir -p .claude/skills/databricks-core; touch .claude/skills/databricks-core/SKILL.md`
    );
    repo({ "requirements.txt": "databricks-sdk\n", "app.yaml": "" });

    const changes = await init();

    const calls = readFileSync(join(bin, "calls"), "utf-8");
    expect(calls.match(/^add$/gm)).toHaveLength(1);
    expect(calls).toMatch(/^skills@\d+\.\d+\.\d+$/m);
    expect(calls).toMatch(/^databricks\/databricks-agent-skills@[0-9a-f]{40}$/m);
    expect(calls).toContain("telemetry=1");
    expect(action(changes, ".claude/skills/databricks-core")).toBe("install");
    // The stub exits 0 without installing the other one, which must not pass as success
    expect(action(changes, ".claude/skills/databricks-apps-python")).toBe("fail");
  });
});

describe("README", () => {
  it("lists exactly what is in the catalog", () => {
    const readme = readFileSync(join(import.meta.dirname, "..", "README.md"), "utf-8");
    const listed = (heading: string) =>
      [...readme.split(`\n### ${heading}\n`)[1].split("\n#")[0].matchAll(/`([\w-]+)`/g)].map((match) => match[1]).sort();
    expect(listed("MCP servers")).toEqual(MCP_CATALOG.map((m) => m.key).sort());
    expect(listed("Skills")).toEqual(SKILLS_CATALOG.map((s) => s.skill).sort());
  });
});
