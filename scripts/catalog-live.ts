#!/usr/bin/env node
/**
 * Check the catalog against the outside world. Needs network, changes nothing.
 *
 * Fails when a pinned package version is gone or deprecated, a repository was
 * renamed or archived, a listed file is missing at the pinned commit, or a
 * hosted MCP endpoint does not answer like one.
 */

import { getMcpCatalog, getSkillsCatalog, getSubagentsCatalog } from "../src/catalog/index.js";
import { SKILLS_CLI } from "../src/generators/index.js";
import type { McpServerConfig } from "../src/types.js";

const INITIALIZE = JSON.stringify({
  jsonrpc: "2.0",
  id: 1,
  method: "initialize",
  params: {
    protocolVersion: "2025-06-18",
    capabilities: {},
    clientInfo: { name: "catalog-check", version: "1" },
  },
});

async function request(url: string, init: RequestInit = {}): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { ...init, signal: AbortSignal.timeout(30000) });
      if (attempt === 3 || (response.status !== 429 && response.status < 500)) return response;
    } catch (error) {
      if (attempt === 3) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, attempt * 3000));
  }
}

async function checkNpm(spec: string): Promise<string | null> {
  const at = spec.lastIndexOf("@");
  const [name, version] = [spec.slice(0, at), spec.slice(at + 1)];
  const response = await request(`https://registry.npmjs.org/${name.replace("/", "%2f")}/${version}`);
  if (!response.ok) return `npm: ${spec} answers HTTP ${response.status}`;
  const { deprecated } = (await response.json()) as { deprecated?: string };
  return deprecated ? `npm: ${spec} is deprecated: ${deprecated}` : null;
}

async function checkServer(server: McpServerConfig): Promise<string | null> {
  if ("url" in server) {
    const response = await request(server.url, {
      method: "POST",
      body: INITIALIZE,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
    });
    // 200: open server. 401 with a challenge: a server that wants a login.
    const challenge = response.status === 401 && response.headers.has("www-authenticate");
    const open = response.ok && (await response.text()).includes("serverInfo");
    return challenge || open ? null : `endpoint answers HTTP ${response.status}, not like an MCP server`;
  }
  const args = server.args ?? [];
  if (server.command === "npx") return checkNpm(args[1]);

  const [image, tag] = args.at(-1)!.split(":");
  const response = await request(`https://hub.docker.com/v2/repositories/${image}/tags/${tag}`);
  return response.ok ? null : `Docker Hub: ${image}:${tag} answers HTTP ${response.status}`;
}

const headers: Record<string, string> = process.env.GITHUB_TOKEN
  ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
  : {};

async function checkRepo(repo: string): Promise<string | null> {
  const response = await request(`https://api.github.com/repos/${repo}`, { headers });
  if (!response.ok) return `GitHub answers HTTP ${response.status}`;
  const { full_name, archived } = (await response.json()) as { full_name: string; archived: boolean };
  if (full_name !== repo) return `renamed to ${full_name}`;
  return archived ? "archived" : null;
}

async function checkFile(repo: string, ref: string, path: string): Promise<string | null> {
  const response = await request(`https://raw.githubusercontent.com/${repo}/${ref}/${path}`, {
    method: "HEAD",
  });
  return response.ok ? null : `${path} answers HTTP ${response.status} at ${ref.slice(0, 7)}`;
}

const checks: [name: string, check: () => Promise<string | null>][] = [
  [`skills CLI ${SKILLS_CLI}`, () => checkNpm(SKILLS_CLI)],
];
const repos = new Set<string>();

for (const { key, server } of getMcpCatalog()) {
  checks.push([`mcp ${key}`, () => checkServer(server)]);
}
for (const { repo, ref, skill } of getSkillsCatalog()) {
  repos.add(repo);
  checks.push([`skill ${skill}`, () => checkFile(repo, ref, `skills/${skill}/SKILL.md`)]);
}
for (const { name, source } of getSubagentsCatalog()) {
  if (source.type !== "github") continue;
  repos.add(source.repo);
  checks.push([`subagent ${name}`, () => checkFile(source.repo, source.ref, source.path)]);
}
for (const repo of repos) {
  checks.push([`repository ${repo}`, () => checkRepo(repo)]);
}

let failures = 0;
for (let i = 0; i < checks.length; i += 8) {
  await Promise.all(
    checks.slice(i, i + 8).map(async ([name, check]) => {
      const problem = await check().catch((error: unknown) => String(error));
      if (problem) {
        failures++;
        console.error(`FAIL ${name}: ${problem}`);
      }
    })
  );
}

console.log(`${checks.length - failures} of ${checks.length} catalog checks passed`);
process.exitCode = failures > 0 ? 1 : 0;
