import { join } from "node:path";
import type { Change, McpConfig } from "../types.js";
import { readFileIfExists, safeWriteFile } from "../utils.js";
import { referencedEnvVars } from "./mcp.js";

const HEADER = `# Environment variables that .mcp.json refers to. Names only, no values.
#
# Claude Code reads them from the environment it was started in, not from .env.
# Export them in your shell, and never commit the values.
`;

/**
 * List the environment variables .mcp.json needs in .env.example.mcp.
 * Lines that are already in the file are kept.
 */
export function generateEnvExample(options: { root: string; config: McpConfig; dryRun: boolean }): Change[] {
  const { root, config, dryRun } = options;
  const target = ".env.example.mcp";
  const path = join(root, target);

  const existing = readFileIfExists(path);
  const missing = referencedEnvVars(config).filter(
    (name) => !new RegExp(`^\\s*#?\\s*(export\\s+)?${name}=`, "m").test(existing ?? "")
  );
  if (missing.length === 0) return [];

  if (!dryRun) {
    const before = existing === null ? `${HEADER}\n` : existing.replace(/\n?$/, "\n");
    safeWriteFile(path, before + missing.map((name) => `${name}=\n`).join(""));
  }
  return [{ action: existing === null ? "create" : "update", target, note: missing.join(", ") }];
}
