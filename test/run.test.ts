/**
 * What a run does to somebody else's repository.
 *
 * `claude` and `npx` are replaced by stubs on PATH and downloads are mocked, so
 * these tests need no network and spend nothing.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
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
import { agentsInit } from "../src/index.js";
import { BACKUP_DIR } from "../src/utils.js";
import { getMcpCatalog } from "../src/catalog/index.js";
import type { Change } from "../src/types.js";

const SECRET = "literal-secret-123";
const MCP_JSON = JSON.stringify({
  note: "a top-level key",
  mcpServers: {
    internal: { type: "http", url: "https://mcp.corp.example", headers: { Authorization: SECRET } },
    playwright: { command: "our-own-playwright" },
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
const nodeApp = (extra: object = {}) =>
  JSON.stringify({ dependencies: { express: "5" }, scripts: { start: "node ." }, ...extra });

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "agents init ő-")); // a space and a non-ASCII letter
  bin = mkdtempSync(join(tmpdir(), "agents-init-bin-"));
  process.env.PATH = `${bin}${delimiter}${originalPath}`;
  stub("npx", "exit 1");
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => {
      const name = url.split("/").at(-1)!.replace(".md", "");
      return new Response(`---\nname: ${name}\ndescription: "An agent"\n---\n\nYou are ${name}.\n`);
    })
  );
});

afterEach(() => {
  process.env.PATH = originalPath;
  vi.unstubAllGlobals();
  rmSync(root, { recursive: true, force: true });
  rmSync(bin, { recursive: true, force: true });
});

describe("dry run", () => {
  it.each([false, true])("writes nothing and starts nothing (force: %s)", async (force) => {
    repo({
      "package.json": nodeApp({ devDependencies: { "@playwright/test": "1" } }),
      "AGENTS.md": "# Ours\n",
      ".mcp.json": MCP_JSON,
    });
    stub("npx", `touch "${root}/npx-was-called"`);
    const before = snapshot();

    const { changes } = await agentsInit({ root, dryRun: true, noClaude: true, force });

    expect(snapshot()).toEqual(before);
    expect(fetch).not.toHaveBeenCalled();
    expect(changes.length).toBeGreaterThan(3);
  });

  it("announces what the real run then does", async () => {
    repo({ "package.json": nodeApp(), "CLAUDE.md": "# Ours\n" });
    const options = { root, noClaude: true, noSkills: true };

    const preview = await agentsInit({ ...options, dryRun: true });
    const result = await agentsInit(options);

    expect(result.changes).toEqual(preview.changes);
  });
});

describe("files that already exist", () => {
  it("are kept or extended, never replaced", async () => {
    repo({
      "package.json": nodeApp({ devDependencies: { "@playwright/test": "1", "@sentry/node": "9" } }),
      "AGENTS.md": "# Ours\n\nNever deploy on Friday.\n",
      "CLAUDE.md": "# Claude\n\nKeep me.\n",
      ".mcp.json": MCP_JSON,
      ".claude/agents/javascript-pro.md": "our agent\n",
      ".claude/commands/agents-init.md": "our command\n",
    });
    chmodSync(join(root, ".mcp.json"), 0o600);

    const { changes } = await agentsInit({ root, noClaude: true, noSkills: true });

    expect(read("AGENTS.md")).toBe("# Ours\n\nNever deploy on Friday.\n");
    expect(read("CLAUDE.md")).toBe("@AGENTS.md\n\n# Claude\n\nKeep me.\n");
    expect(read(".claude/agents/javascript-pro.md")).toBe("our agent\n");
    expect(read(".claude/commands/agents-init.md")).toBe("our command\n");

    const mcp = JSON.parse(read(".mcp.json"));
    expect(mcp.note).toBe("a top-level key");
    expect(mcp.mcpServers.playwright).toEqual({ command: "our-own-playwright" });
    expect(mcp.mcpServers.sentry.url).toBe("https://mcp.sentry.dev/mcp");
    expect(statSync(join(root, ".mcp.json")).mode & 0o777).toBe(0o600);
    expect(action(changes, "AGENTS.md")).toBe("keep");

    // A second run has nothing left to do
    const before = snapshot();
    await agentsInit({ root, noClaude: true, noSkills: true });
    expect(snapshot()).toEqual(before);
  });

  it("are backed up outside of git before --force replaces them", async () => {
    repo({
      "package.json": nodeApp({ devDependencies: { "@playwright/test": "1" } }),
      "AGENTS.md": "# Ours\n",
      ".mcp.json": MCP_JSON,
    });

    await agentsInit({ root, noClaude: true, noSkills: true, force: true });

    expect(read("AGENTS.md")).toContain("express");
    const backups = readdirSync(join(root, BACKUP_DIR));
    const saved = (name: string) => read(join(BACKUP_DIR, backups.find((f) => f.startsWith(name))!));
    expect(saved("AGENTS.md")).toBe("# Ours\n");
    expect(saved(".mcp.json")).toBe(MCP_JSON);
    expect(saved(".gitignore")).toBe("*\n");
  });

  it("leaves a .mcp.json it cannot parse alone and says so", async () => {
    const broken = '{ "mcpServers": { /* a comment */ } }';
    repo({
      "package.json": nodeApp({ devDependencies: { "@playwright/test": "1" } }),
      ".mcp.json": broken,
    });

    const { changes } = await agentsInit({ root, noClaude: true, noSkills: true, force: true });

    expect(read(".mcp.json")).toBe(broken);
    expect(action(changes, ".mcp.json")).toBe("fail");
  });

  it.each([false, true])("keeps a CLAUDE.md that is a link to AGENTS.md (force: %s)", async (force) => {
    repo({ "package.json": nodeApp(), "AGENTS.md": "# Ours\n" });
    symlinkSync("AGENTS.md", join(root, "CLAUDE.md"));

    await agentsInit({ root, noClaude: true, noSkills: true, force });

    expect(lstatSync(join(root, "CLAUDE.md")).isSymbolicLink()).toBe(true);
    expect(read("AGENTS.md")).toContain(force ? "express" : "# Ours\n");
  });

  it("never copies a secret from .mcp.json into another file", async () => {
    repo({
      "package.json": nodeApp({ dependencies: { mongodb: "6" } }),
      ".mcp.json": MCP_JSON,
      ".env.example.mcp": "# our note\nOTHER=\n",
    });

    await agentsInit({ root, noClaude: true, noSkills: true });

    const leaks = Object.entries(snapshot()).filter(
      ([path, content]) => path !== ".mcp.json" && content.includes(SECRET)
    );
    expect(leaks).toEqual([]);
    expect(read(".env.example.mcp")).toBe("# our note\nOTHER=\nMDB_MCP_CONNECTION_STRING=\n");
  });
});

describe("selection", () => {
  it("adds nothing for products the repository does not use", async () => {
    repo({ "package.json": nodeApp(), "index.js": "" });

    const { selections } = await agentsInit({ root, dryRun: true, noClaude: true });

    expect(selections.mcp).toEqual([]);
    expect(selections.subagents.map((s) => s.entry.name).sort()).toEqual([
      "backend-developer",
      "javascript-pro",
    ]);
  });

  it("picks the server of a product that is used", async () => {
    repo({ "package.json": nodeApp({ dependencies: { mongodb: "6", stripe: "18" } }) });

    const { selections } = await agentsInit({ root, dryRun: true, noClaude: true });

    expect(selections.mcp.map((m) => m.entry.key).sort()).toEqual(["mongodb", "stripe"]);
  });

  it("leaves parts that are switched off out of AGENTS.md", async () => {
    repo({ "package.json": nodeApp({ dependencies: { stripe: "18" } }) });

    await agentsInit({ root, noClaude: true, noSkills: true, noMcp: true, noSubagents: true });

    expect(existsSync(join(root, ".mcp.json"))).toBe(false);
    expect(read("AGENTS.md")).not.toContain("MCP");
  });
});

describe("generated content", () => {
  it("lists only package.json scripts that exist", async () => {
    repo({ "package.json": nodeApp({ scripts: { start: "node .", lint: "eslint" } }) });
    await agentsInit({ root, noClaude: true, noSkills: true });
    expect(read("AGENTS.md")).toContain("npm run start");
    expect(read("AGENTS.md")).toContain("npm run lint");
    expect(read("AGENTS.md")).not.toMatch(/npm run (dev|build|test)/);
  });

  it("does not tell a Python repository to use npm", async () => {
    repo({ "main.py": "", "requirements.txt": "fastapi\n" });
    await agentsInit({ root, noClaude: true, noSkills: true });
    expect(read("AGENTS.md")).not.toContain("npm");
  });

  it("reports an agent that cannot be downloaded instead of inventing one", async () => {
    vi.stubGlobal("fetch", async () => new Response("404: Not Found", { status: 404 }));
    repo({ "package.json": nodeApp() });
    const { changes } = await agentsInit({ root, noClaude: true, noSkills: true });
    expect(action(changes, ".claude/agents/backend-developer.md")).toBe("fail");
    expect(existsSync(join(root, ".claude/agents"))).toBe(false);
  });

  it("installs skills in one call, pinned, with telemetry off", async () => {
    stub("npx", `printf '%s\\n' "$@" "telemetry=$DISABLE_TELEMETRY" >> "${bin}/calls"; mkdir -p .claude/skills/nodejs-best-practices; touch .claude/skills/nodejs-best-practices/SKILL.md`);
    repo({ "package.json": nodeApp(), "server.js": "" });

    const { changes } = await agentsInit({ root, noClaude: true });

    const calls = readFileSync(join(bin, "calls"), "utf-8");
    expect(calls.match(/^add$/gm)).toHaveLength(1);
    expect(calls).toMatch(/^skills@\d+\.\d+\.\d+$/m);
    expect(calls).toMatch(/^[\w-]+\/[\w-]+@[0-9a-f]{40}$/m);
    expect(calls).toContain("telemetry=1");
    expect(action(changes, ".claude/skills/nodejs-best-practices")).toBe("install");
    // The stub exits 0 without installing the others, which must not pass as success
    expect(changes.some((c) => c.target.startsWith(".claude/skills/") && c.action === "fail")).toBe(true);
  });
});

describe("with the Claude CLI", () => {
  it("reads tags from the JSON envelope and writes the returned document", async () => {
    const answer = '```json\n{"tags":[{"tag":"terraform","confidence":0.9}],"primary":["terraform"],"roles":[]}\n```';
    writeFileSync(join(bin, "tags.json"), JSON.stringify({ type: "result", result: answer }));
    stub("claude", `case "$*" in *"--output-format json"*) cat "${bin}/tags.json";; *) pwd > "${bin}/cwd"; echo "# AGENTS.md"; echo; echo "By Claude";; esac`);
    repo({ "main.tf": "" });

    const { selections } = await agentsInit({ root, noSkills: true });

    expect(selections.mcp.map((m) => m.entry.key)).toEqual(["terraform"]);
    expect(read("AGENTS.md")).toBe("# AGENTS.md\n\nBy Claude\n");
    expect(readFileSync(join(bin, "cwd"), "utf-8")).toContain("agents init"); // runs in the target repository
  });

  it("uses the template when the answer is not a document", async () => {
    stub("claude", 'echo "Do you want me to create the file?"');
    repo({ "package.json": nodeApp() });
    await agentsInit({ root, noSkills: true });
    expect(read("AGENTS.md")).toContain("## Project Overview");
  });
});

describe("README", () => {
  it("lists exactly the MCP servers in the catalog", () => {
    const readme = readFileSync(join(import.meta.dirname, "..", "README.md"), "utf-8");
    const section = readme.split("\n### MCP servers\n")[1].split("\n#")[0];
    const listed = [...section.matchAll(/`([\w-]+)`/g)].map((match) => match[1]);
    expect(listed.sort()).toEqual(getMcpCatalog().map((m) => m.key).sort());
  });
});
