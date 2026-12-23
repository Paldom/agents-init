import { join } from "node:path";
import { readFileIfExists, safeWriteFile } from "../utils.js";
import { referencedEnvVars } from "./mcp.js";
import type { Change, McpConfig } from "../types.js";

/**
 * Options for env example generation
 */
export interface EnvExampleOptions {
  /** Root directory */
  root: string;
  /** MCP configuration to read the variable names from */
  mcpConfig: McpConfig;
  /** Dry run mode */
  dryRun: boolean;
}

/**
 * Result of env example generation
 */
export interface EnvExampleResult {
  /** Variables the MCP configuration refers to */
  envVars: string[];
  changes: Change[];
}

const HEADER = `# Environment variables that .mcp.json refers to. Names only, no values.
#
# Claude Code reads them from the environment it was started in, not from .env.
# Export them in your shell, and never commit the values.
`;

/**
 * List the environment variables .mcp.json needs in .env.example.mcp.
 * Lines that are already in the file are kept.
 */
export async function generateEnvExample(
  options: EnvExampleOptions
): Promise<EnvExampleResult> {
  const { root, mcpConfig, dryRun } = options;
  const target = ".env.example.mcp";
  const path = join(root, target);

  const envVars = referencedEnvVars(mcpConfig);
  const existing = readFileIfExists(path);
  const missing = envVars.filter(
    (name) => !new RegExp(`^\\s*#?\\s*(export\\s+)?${name}=`, "m").test(existing ?? "")
  );

  if (missing.length === 0) {
    return { envVars, changes: [] };
  }

  if (!dryRun) {
    const before = existing === null ? `${HEADER}\n` : existing.replace(/\n?$/, "\n");
    safeWriteFile(path, before + missing.map((name) => `${name}=\n`).join(""));
  }

  return {
    envVars,
    changes: [
      { action: existing === null ? "create" : "update", target, note: missing.join(", ") },
    ],
  };
}
