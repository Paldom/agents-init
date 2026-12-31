import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";
import type { Change, Match, McpCatalogEntry, McpConfig, McpServerConfig } from "../types.js";
import { readFileIfExists, safeWriteFile } from "../utils.js";

export interface McpOptions {
  root: string;
  mcp: Match<McpCatalogEntry>[];
  /** Replace servers that are already configured under the same name */
  force: boolean;
  dryRun: boolean;
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

function parse(text: string): McpConfig | null {
  try {
    const config: unknown = JSON.parse(text);
    return isObject(config) && isObject(config.mcpServers ?? {}) ? (config as McpConfig) : null;
  } catch {
    return null;
  }
}

/**
 * Add the selected servers to .mcp.json.
 *
 * Servers and top-level keys that are already there are kept. A file that
 * cannot be parsed is reported and left alone.
 */
export function generateMcpConfig(options: McpOptions): { config: McpConfig; changes: Change[] } {
  const { root, mcp, force, dryRun } = options;
  const target = ".mcp.json";
  const path = join(root, target);

  const text = readFileIfExists(path);
  const existing = text === null ? {} : parse(text);
  if (existing === null) {
    return { config: {}, changes: [{ action: "fail", target, note: "not valid JSON, left unchanged" }] };
  }

  const current = existing.mcpServers ?? {};
  const added: Record<string, McpServerConfig> = {};
  const kept: string[] = [];
  const different: string[] = [];
  for (const { entry } of mcp) {
    if (!Object.hasOwn(current, entry.key) || force) added[entry.key] = entry.server;
    else if (isDeepStrictEqual(current[entry.key], entry.server)) kept.push(entry.key);
    else different.push(entry.key);
  }

  const config: McpConfig = { ...existing, mcpServers: { ...current, ...added } };
  const names = Object.keys(added);
  const changes: Change[] = [];
  if (names.length > 0) {
    // Adding keys loses nothing, so only a replacement needs a backup
    const replaces = names.some((name) => Object.hasOwn(current, name));
    if (!dryRun) safeWriteFile(path, JSON.stringify(config, null, 2) + "\n", { backup: replaces });
    changes.push({
      action: replaces ? "replace" : text === null ? "create" : "update",
      target,
      note: names.join(", "),
    });
  }
  if (kept.length > 0) {
    changes.push({ action: "keep", target, note: `already configured: ${kept.join(", ")}` });
  }
  if (different.length > 0) {
    changes.push({
      action: "keep",
      target,
      note: `your own settings, not the ones above: ${different.join(", ")}. If version 1.x wrote them, replace them with --force`,
    });
  }
  return { config, changes };
}

/**
 * Names of the environment variables a config refers to as ${NAME} or
 * ${NAME:-default}. Literal values are never returned.
 */
export function referencedEnvVars(config: unknown): string[] {
  const names = JSON.stringify(config ?? {}).matchAll(/\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-[^}]*)?\}/g);
  return [...new Set([...names].map((match) => match[1]))].sort();
}
