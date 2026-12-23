import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type {
  Change,
  McpConfig,
  McpServerConfig,
  McpCatalogEntry,
  SelectionResult,
} from "../types.js";
import { safeWriteFile, parseJsonSafe } from "../utils.js";

/**
 * Options for MCP config generation
 */
export interface McpGeneratorOptions {
  /** Root directory */
  root: string;
  /** Selected MCP servers */
  selections: SelectionResult<McpCatalogEntry>[];
  /** Replace servers that are already configured under the same name */
  force: boolean;
  /** Dry run mode */
  dryRun: boolean;
}

/**
 * Result of MCP config generation
 */
export interface McpGeneratorResult {
  mcpConfig: McpConfig;
  addedServers: string[];
  skippedServers: string[];
  changes: Change[];
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * Add the selected servers to .mcp.json.
 *
 * Servers and top-level keys that are already there are kept. A file that
 * cannot be parsed is reported and left alone.
 */
export async function generateMcpConfig(
  options: McpGeneratorOptions
): Promise<McpGeneratorResult> {
  const { root, selections, force, dryRun } = options;
  const target = ".mcp.json";
  const mcpJsonPath = join(root, target);
  const exists = existsSync(mcpJsonPath);

  let existing: McpConfig = {};
  if (exists) {
    const parsed = parseJsonSafe<unknown>(readFileSync(mcpJsonPath, "utf-8"));
    if (!isObject(parsed) || !isObject(parsed.mcpServers ?? {})) {
      return {
        mcpConfig: {},
        addedServers: [],
        skippedServers: [],
        changes: [{ action: "fail", target, note: "not valid JSON, left unchanged" }],
      };
    }
    existing = parsed as McpConfig;
  }

  const current = existing.mcpServers ?? {};
  const added: Record<string, McpServerConfig> = {};
  const skippedServers: string[] = [];

  for (const { entry } of selections) {
    if (Object.hasOwn(current, entry.key) && !force) {
      skippedServers.push(entry.key);
    } else {
      added[entry.key] = entry.server;
    }
  }

  const addedServers = Object.keys(added);
  const mcpConfig: McpConfig = { ...existing, mcpServers: { ...current, ...added } };
  const replaces = addedServers.some((key) => Object.hasOwn(current, key));
  const changes: Change[] = [];

  if (addedServers.length > 0) {
    if (!dryRun) {
      safeWriteFile(mcpJsonPath, JSON.stringify(mcpConfig, null, 2) + "\n", {
        // Adding keys loses nothing, so only a replacement needs a backup
        backup: replaces,
      });
    }
    changes.push({
      action: replaces ? "replace" : exists ? "update" : "create",
      target,
      note: addedServers.join(", "),
    });
  }
  if (skippedServers.length > 0) {
    changes.push({
      action: "keep",
      target,
      note: `already configured: ${skippedServers.join(", ")}`,
    });
  }

  return { mcpConfig, addedServers, skippedServers, changes };
}

/**
 * Names of the environment variables a config refers to as ${NAME} or
 * ${NAME:-default}. Literal values are never returned.
 */
export function referencedEnvVars(config: unknown): string[] {
  const names = JSON.stringify(config ?? {}).matchAll(/\$\{([A-Za-z_][A-Za-z0-9_]*)(?::-[^}]*)?\}/g);
  return [...new Set([...names].map((match) => match[1]))].sort();
}

/**
 * Get list of currently configured MCP servers
 */
export function getConfiguredMcpServers(root: string): string[] {
  const mcpJsonPath = join(root, ".mcp.json");
  if (!existsSync(mcpJsonPath)) {
    return [];
  }

  const config = parseJsonSafe<McpConfig>(readFileSync(mcpJsonPath, "utf-8"));
  return Object.keys(config?.mcpServers ?? {});
}
