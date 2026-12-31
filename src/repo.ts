import { globSync } from "node:fs";
import { basename, join, posix } from "node:path";
import { parse as parseToml } from "smol-toml";
import { parse as parseYaml } from "yaml";
import type { Match, Rule } from "./types.js";
import { readFileIfExists } from "./utils.js";

/** What the manifest files of a repository say */
export interface Repo {
  root: string;
  /** Dependency, such as "npm:stripe", and the manifest that lists it */
  dependencies: Map<string, string>;
  /** The root and its npm, pnpm or uv workspaces, relative to the root */
  folders: string[];
  name?: string;
  description?: string;
  /** Names of the scripts in the package.json at the root */
  scripts?: string[];
}

interface PackageJson {
  name?: string;
  description?: string;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  workspaces?: string[] | { packages?: string[] };
}

interface PyProject {
  project?: {
    name?: string;
    description?: string;
    dependencies?: string[];
    "optional-dependencies"?: Record<string, string[]>;
  };
  "dependency-groups"?: Record<string, unknown[]>;
  tool?: {
    uv?: { workspace?: { members?: string[]; exclude?: string[] } };
    poetry?: {
      dependencies?: Record<string, unknown>;
      group?: Record<string, { dependencies?: Record<string, unknown> }>;
    };
  };
}

/** Python treats `Foo.Bar`, `foo_bar` and `foo-bar` as the same package. */
const pythonName = (requirement: string) =>
  requirement.trim().match(/^[a-z0-9][\w.-]*/i)?.[0].toLowerCase().replace(/[-_.]+/g, "-");

/**
 * Read the manifests. A manifest that is there but cannot be read or parsed is
 * an error: guessing from half of the information is what this tool avoids.
 */
export function readRepo(root: string): Repo {
  const repo: Repo = { root, dependencies: new Map(), folders: ["."] };

  function manifest<T>(path: string, parse: (text: string) => unknown): T | null {
    const text = readFileIfExists(join(root, path));
    if (text === null) return null;
    try {
      return (parse(text) ?? {}) as T;
    } catch (error) {
      throw new Error(`Cannot parse ${path}: ${error instanceof Error ? error.message : error}`, { cause: error });
    }
  }

  const add = (kind: string, names: (string | undefined)[], path: string) => {
    for (const name of names) {
      const key = `${kind}:${name}`;
      if (name && !repo.dependencies.has(key)) repo.dependencies.set(key, path);
    }
  };

  const { workspaces } = manifest<PackageJson>("package.json", JSON.parse) ?? {};
  const uv = manifest<PyProject>("pyproject.toml", parseToml)?.tool?.uv?.workspace;
  const patterns = [
    ...((Array.isArray(workspaces) ? workspaces : workspaces?.packages) ?? []),
    ...(manifest<{ packages?: string[] }>("pnpm-workspace.yaml", parseYaml)?.packages ?? []),
    ...(uv?.members ?? []),
    ...(uv?.exclude ?? []).map((pattern) => `!${pattern}`),
  ];
  const members = globSync(
    patterns.filter((p) => !p.startsWith("!")).map((p) => posix.join(p, "{package.json,pyproject.toml}")),
    { cwd: root, exclude: ["**/node_modules/**", ...patterns.filter((p) => p.startsWith("!")).map((p) => p.slice(1))] }
  ).map((path) => posix.dirname(path));
  // What an example uses says little about the project
  repo.folders.push(...members.filter((path) => !/(^|\/)(examples?|samples?|fixtures?|playgrounds?)\b/i.test(path)).sort());

  for (const folder of new Set(repo.folders)) {
    const at = (file: string) => posix.join(folder, file);

    const pkg = manifest<PackageJson>(at("package.json"), JSON.parse);
    add("npm", Object.keys({ ...pkg?.dependencies, ...pkg?.devDependencies }), at("package.json"));

    const py = manifest<PyProject>(at("pyproject.toml"), parseToml);
    const poetry = py?.tool?.poetry;
    add(
      "py",
      [
        ...(py?.project?.dependencies ?? []),
        ...Object.values(py?.project?.["optional-dependencies"] ?? {}).flat(),
        ...Object.values(py?.["dependency-groups"] ?? {}).flat().filter((r) => typeof r === "string"),
        ...[poetry, ...Object.values(poetry?.group ?? {})].flatMap((g) => Object.keys(g?.dependencies ?? {})),
      ].map(pythonName),
      at("pyproject.toml")
    );
    for (const path of globSync(at("requirements*.txt"), { cwd: root }).sort()) {
      // Lines such as "-r other.txt" and "https://…" name no package
      const lines = (readFileIfExists(join(root, path)) ?? "").split("\n");
      add("py", lines.filter((line) => !/^\s*[\w+]+:\/\//.test(line)).map(pythonName), path);
    }

    const pub = manifest<{ dependencies?: object }>(at("pubspec.yaml"), parseYaml);
    add("dart", Object.keys(pub?.dependencies ?? {}), at("pubspec.yaml"));

    if (folder === ".") {
      repo.name = pkg?.name ?? py?.project?.name;
      repo.description = pkg?.description ?? py?.project?.description;
      repo.scripts = pkg ? Object.keys(pkg.scripts ?? {}) : undefined;
    }
  }
  return repo;
}

/** The part of the repository that satisfies one rule, in words, or undefined */
function reason(rule: Rule, repo: Repo): string | undefined {
  if (rule.includes(" + ")) {
    const parts = rule.split(" + ").map((part) => reason(part, repo));
    return parts.every(Boolean) ? parts.join(" and ") : undefined;
  }
  if (rule.startsWith("file:")) {
    const patterns = repo.folders.map((folder) => posix.join(folder, rule.slice("file:".length)));
    return globSync(patterns, { cwd: repo.root, exclude: ["**/node_modules/**"] }).sort()[0];
  }
  const found = rule.endsWith("*")
    ? [...repo.dependencies].find(([name]) => name.startsWith(rule.slice(0, -1)))
    : ([rule, repo.dependencies.get(rule)] as const);
  return found?.[1] && `${found[0].slice(found[0].indexOf(":") + 1)} in ${found[1]}`;
}

/** The catalog entries a repository asks for, each with its reason */
export function matchCatalog<T extends { when: Rule[] }>(catalog: T[], repo: Repo): Match<T>[] {
  return catalog.flatMap((entry) => {
    for (const rule of entry.when) {
      const because = reason(rule, repo);
      if (because) return [{ entry, because }];
    }
    return [];
  });
}

/** Commands that are certain to work at the root, by what the manifests there show */
export function knownCommands(repo: Repo): string[] {
  const dependencies = new Map([...repo.dependencies].filter(([, path]) => !path.includes("/")));
  const has = (rule: Rule) => reason(rule, { ...repo, folders: ["."], dependencies }) !== undefined;
  const commands: string[] = [];
  if (repo.scripts) {
    const lock = { "pnpm-lock.yaml": "pnpm", "yarn.lock": "yarn", "bun.lock": "bun", "bun.lockb": "bun" };
    const npm = Object.entries(lock).find(([file]) => has(`file:${file}`))?.[1] ?? "npm";
    const useful = ["dev", "start", "build", "test", "test:e2e", "lint", "typecheck", "format"];
    commands.push(`${npm} install`);
    commands.push(...useful.filter((s) => repo.scripts?.includes(s)).map((s) => `${npm} run ${s}`));
  }
  if (has("py:pytest")) commands.push(has("file:uv.lock") ? "uv run pytest" : "pytest");
  if (has("file:Cargo.toml")) commands.push("cargo build", "cargo test");
  if (has("file:go.mod")) commands.push("go build ./...", "go test ./...");
  if (has("dart:flutter")) commands.push("flutter pub get", "flutter test");
  return commands;
}

/** What to call the project in AGENTS.md */
export const projectName = (repo: Repo): string => repo.name ?? basename(repo.root);
