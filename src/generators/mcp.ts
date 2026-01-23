import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type {
  McpConfig,
  McpServerConfig,
  McpCatalogEntry,
  SelectionResult,
} from "../types.js";
import { safeWriteFile, parseJsonSafe, deepMerge, backupFile } from "../utils.js";
import { resolveMcpServer } from "../registry/mcp.js";

/**
 * Options for MCP config generation
 */
export interface McpGeneratorOptions {
  /** Root directory */
  root: string;
  /** Selected MCP servers */
  selections: SelectionResult<McpCatalogEntry>[];
  /** Force overwrite */
  force: boolean;
  /** Dry run mode */
  dryRun: boolean;
  /** Verbose logging */
  verbose?: boolean;
}

/**
 * Result of MCP config generation
 */
export interface McpGeneratorResult {
  mcpJsonPath: string;
  mcpConfig: McpConfig;
  addedServers: string[];
  skippedServers: string[];
  backupPath?: string;
}

/**
 * Generate or update .mcp.json configuration
 */
export async function generateMcpConfig(
  options: McpGeneratorOptions
): Promise<McpGeneratorResult> {
  const { root, selections, force, dryRun, verbose = false } = options;

  const log = verbose ? console.log.bind(console) : () => {};

  const mcpJsonPath = join(root, ".mcp.json");
  let backupPath: string | undefined;

  // Read existing config
  let existingConfig: McpConfig = { mcpServers: {} };
  if (existsSync(mcpJsonPath)) {
    try {
      const content = readFileSync(mcpJsonPath, "utf-8");
      existingConfig = parseJsonSafe<McpConfig>(content) || { mcpServers: {} };
    } catch {
      // Start fresh if can't parse
    }
  }

  const addedServers: string[] = [];
  const skippedServers: string[] = [];

  // Build new server configs
  const newServers: Record<string, McpServerConfig> = {};

  for (const selection of selections) {
    const entry = selection.entry;
    const key = entry.key;

    // Skip if already configured
    if (existingConfig.mcpServers?.[key] && !force) {
      log(`Skipping ${key} - already configured`);
      skippedServers.push(key);
      continue;
    }

    // Resolve server from registry
    log(`Resolving MCP server: ${key}...`);
    const serverConfig = await resolveMcpServer(entry, verbose);

    if (serverConfig) {
      newServers[key] = serverConfig;
      addedServers.push(key);
      log(`Added ${key}`);
    } else {
      // Use a fallback config with placeholder
      newServers[key] = buildFallbackConfig(entry);
      addedServers.push(key);
      log(`Added ${key} (using fallback config)`);
    }
  }

  // Merge configs
  const mcpConfig: McpConfig = {
    mcpServers: {
      ...existingConfig.mcpServers,
      ...newServers,
    },
  };

  if (!dryRun) {
    // Backup existing if needed
    if (existsSync(mcpJsonPath) && !force) {
      backupPath = backupFile(mcpJsonPath) || undefined;
    }

    // Write config
    const content = JSON.stringify(mcpConfig, null, 2) + "\n";
    safeWriteFile(mcpJsonPath, content);
    log(`Wrote ${mcpJsonPath}`);
  }

  return {
    mcpJsonPath,
    mcpConfig,
    addedServers,
    skippedServers,
    backupPath,
  };
}

/**
 * Build a fallback config for an MCP server when registry resolution fails
 */
function buildFallbackConfig(entry: McpCatalogEntry): McpServerConfig {
  // Build env object with placeholders
  const env: Record<string, string> = {};
  for (const envVar of entry.requiredEnv || []) {
    env[envVar] = `\${${envVar}}`;
  }

  // Common server patterns
  const serverPatterns: Record<string, { command: string; args?: string[] }> = {
    github: {
      command: "npx",
      args: ["-y", "@modelcontextprotocol/server-github"],
    },
    postgres: {
      command: "npx",
      args: ["-y", "@modelcontextprotocol/server-postgres"],
    },
    sqlite: {
      command: "npx",
      args: ["-y", "@modelcontextprotocol/server-sqlite"],
    },
    filesystem: {
      command: "npx",
      args: ["-y", "@modelcontextprotocol/server-filesystem"],
    },
    playwright: {
      command: "npx",
      args: ["-y", "@playwright/mcp"],
    },
    puppeteer: {
      command: "npx",
      args: ["-y", "@anthropic/mcp-server-puppeteer"],
    },
    slack: {
      command: "npx",
      args: ["-y", "@modelcontextprotocol/server-slack"],
    },
    sentry: {
      command: "npx",
      args: ["-y", "@sentry/mcp-server"],
    },
    supabase: {
      command: "npx",
      args: ["-y", "@supabase/mcp-server"],
    },
    firebase: {
      command: "npx",
      args: ["-y", "@anthropic/mcp-server-firebase"],
    },
    stripe: {
      command: "npx",
      args: ["-y", "@stripe/mcp-server"],
    },
    notion: {
      command: "npx",
      args: ["-y", "@modelcontextprotocol/server-notion"],
    },
    linear: {
      command: "npx",
      args: ["-y", "@linear/mcp-server"],
    },
    vercel: {
      command: "npx",
      args: ["-y", "@vercel/mcp-server"],
    },
    cloudflare: {
      command: "npx",
      args: ["-y", "@cloudflare/mcp-server"],
    },
    aws: {
      command: "npx",
      args: ["-y", "@aws/mcp-server"],
    },
    docker: {
      command: "npx",
      args: ["-y", "@docker/mcp-server"],
    },
  };

  const pattern = serverPatterns[entry.key];
  if (pattern) {
    return {
      command: pattern.command,
      args: pattern.args,
      ...(Object.keys(env).length > 0 && { env }),
    };
  }

  // Generic fallback
  return {
    command: "npx",
    args: ["-y", `@modelcontextprotocol/server-${entry.key}`],
    ...(Object.keys(env).length > 0 && { env }),
  };
}

/**
 * Get list of currently configured MCP servers
 */
export function getConfiguredMcpServers(root: string): string[] {
  const mcpJsonPath = join(root, ".mcp.json");
  if (!existsSync(mcpJsonPath)) {
    return [];
  }

  try {
    const content = readFileSync(mcpJsonPath, "utf-8");
    const config = parseJsonSafe<McpConfig>(content);
    return Object.keys(config?.mcpServers || {});
  } catch {
    return [];
  }
}

/**
 * Validate an MCP config file
 */
export function validateMcpConfig(config: McpConfig): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  if (!config.mcpServers) {
    errors.push("Missing mcpServers object");
    return { valid: false, errors };
  }

  for (const [key, server] of Object.entries(config.mcpServers)) {
    if (!server.command) {
      errors.push(`Server "${key}" is missing required "command" field`);
    }
    if (typeof server.command !== "string") {
      errors.push(`Server "${key}" command must be a string`);
    }
    if (server.args && !Array.isArray(server.args)) {
      errors.push(`Server "${key}" args must be an array`);
    }
    if (server.env && typeof server.env !== "object") {
      errors.push(`Server "${key}" env must be an object`);
    }
  }

  return { valid: errors.length === 0, errors };
}
