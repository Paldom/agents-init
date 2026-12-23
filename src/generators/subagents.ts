import { existsSync, readdirSync } from "node:fs";
import { join, basename } from "node:path";
import type { Change, SubagentCatalogEntry, SelectionResult } from "../types.js";
import { writeOwned } from "../utils.js";

/**
 * Options for subagent generation
 */
export interface SubagentGeneratorOptions {
  /** Root directory */
  root: string;
  /** Selected subagents */
  selections: SelectionResult<SubagentCatalogEntry>[];
  /** Back up and replace agents that already exist */
  force: boolean;
  /** Dry run mode */
  dryRun: boolean;
}

/**
 * Install the selected subagents in .claude/agents/
 */
export async function generateSubagents(
  options: SubagentGeneratorOptions
): Promise<{ changes: Change[] }> {
  const { root, selections, force, dryRun } = options;

  const changes = await Promise.all(
    selections.map(async ({ entry }): Promise<Change> => {
      const target = `.claude/agents/${entry.name}.md`;
      const path = join(root, target);

      // Nothing to download when the file stays as it is, or in a dry run
      if (dryRun || (existsSync(path) && !force)) {
        return { action: writeOwned(path, "", { force, dryRun: true }).action, target };
      }

      try {
        const content = await loadAgent(entry);
        return { action: writeOwned(path, content, { force, dryRun }).action, target };
      } catch (error) {
        return {
          action: "fail",
          target,
          note: error instanceof Error ? error.message : String(error),
        };
      }
    })
  );

  return { changes };
}

/**
 * Get list of existing agents in .claude/agents/
 */
export function getExistingAgents(root: string): string[] {
  const agentsDir = join(root, ".claude", "agents");
  if (!existsSync(agentsDir)) {
    return [];
  }

  return readdirSync(agentsDir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => basename(f, ".md"));
}

/**
 * Get the agent definition, from the pinned commit for GitHub sources
 */
async function loadAgent(entry: SubagentCatalogEntry): Promise<string> {
  const { source } = entry;
  if (source.type === "inline") {
    return source.content;
  }

  const file = `${source.repo}/${source.ref}/${source.path}`;
  const response = await fetch(`https://raw.githubusercontent.com/${file}`, {
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    throw new Error(`download failed (HTTP ${response.status})`);
  }

  const content = await response.text();
  if (!new RegExp(`^---\\n(?:.*\\n)*?name:\\s*${entry.name}\\s*\\n`).test(content)) {
    throw new Error("the downloaded file is not the expected agent definition");
  }

  const origin = `https://github.com/${source.repo}`;
  return `${content.trimEnd()}

<!-- Source: ${origin}/blob/${source.ref}/${source.path} (license: ${origin}/blob/${source.ref}/LICENSE) -->
`;
}
