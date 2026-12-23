import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { analyzeRepo } from "./analyzer/index.js";
import { tagRepo, isClaudeAvailable } from "./tagger/index.js";
import { selectItems } from "./selector/index.js";
import { getCombinedCatalog } from "./catalog/index.js";
import {
  generateDocs,
  generateMcpConfig,
  generateSubagents,
  generateScaffoldCommand,
  generateEnvExample,
  installSkills,
} from "./generators/index.js";
import type { Change, RepoProfile, SelectedItems, TaggingResult } from "./types.js";

/**
 * Options for the agentsInit function
 */
export interface AgentsInitOptions {
  /** Target directory (defaults to cwd) */
  root?: string;
  /** Report what would change without writing anything */
  dryRun?: boolean;
  /** Do not call the Claude CLI, use templates only */
  noClaude?: boolean;
  /** Skip AGENTS.md and CLAUDE.md */
  noAgentsMd?: boolean;
  /** Skip skills installation */
  noSkills?: boolean;
  /** Skip MCP configuration */
  noMcp?: boolean;
  /** Skip subagent installation */
  noSubagents?: boolean;
  /** Back up and replace files that already exist */
  force?: boolean;
  /** Allow telemetry of the skills CLI */
  telemetry?: boolean;
  /** Verbose logging */
  verbose?: boolean;
  /** Maximum skills to select */
  maxSkills?: number;
  /** Maximum MCP servers to select */
  maxMcp?: number;
  /** Maximum subagents to select */
  maxSubagents?: number;
  /** Minimum selection score threshold */
  minScore?: number;
}

/**
 * What was found in a repository and what a run will do about it
 */
export interface Plan {
  root: string;
  options: AgentsInitOptions;
  useClaude: boolean;
  profile: RepoProfile;
  tags: TaggingResult;
  selections: SelectedItems;
  /** What applyPlan would do right now */
  changes: Change[];
}

/**
 * Analyze a repository and work out the changes. Writes nothing.
 */
export async function createPlan(options: AgentsInitOptions = {}): Promise<Plan> {
  const root = resolve(options.root || process.cwd());
  if (!existsSync(root)) {
    throw new Error(`Directory not found: ${root}`);
  }

  const { verbose, maxSkills = 8, maxMcp = 8, maxSubagents = 10, minScore = 0.4 } = options;
  const useClaude = !options.noClaude && (await isClaudeAvailable());
  const profile = await analyzeRepo({ root, verbose });
  const tags = await tagRepo({ profile, useClaude, verbose });
  const selected = selectItems({
    tags,
    catalog: getCombinedCatalog(),
    maxSkills,
    maxMcp,
    maxSubagents,
    minScore,
  });

  // A part that is switched off must not show up in the generated docs either
  const selections: SelectedItems = {
    skills: options.noSkills ? [] : selected.skills,
    mcp: options.noMcp ? [] : selected.mcp,
    subagents: options.noSubagents ? [] : selected.subagents,
  };

  const plan: Plan = { root, options, useClaude, profile, tags, selections, changes: [] };
  plan.changes = await run(plan, true);
  return plan;
}

/**
 * Carry out a plan
 */
export function applyPlan(plan: Plan): Promise<Change[]> {
  return run(plan, false);
}

/**
 * Dry runs and real runs share this code, so a preview cannot drift from what
 * is applied. One failed step does not stop the others.
 */
async function run(plan: Plan, dryRun: boolean): Promise<Change[]> {
  const { root, options, useClaude, profile, tags, selections } = plan;
  const { force = false, telemetry = false, verbose = false } = options;

  const steps: [target: string, step: () => Promise<{ changes: Change[] }>][] = [];

  if (!options.noAgentsMd) {
    steps.push([
      "AGENTS.md",
      () => generateDocs({ root, profile, tags, selections, useClaude, force, dryRun, verbose }),
    ]);
  }
  if (selections.mcp.length > 0) {
    steps.push([
      ".mcp.json",
      async () => {
        const mcp = await generateMcpConfig({ root, selections: selections.mcp, force, dryRun });
        const env = await generateEnvExample({ root, mcpConfig: mcp.mcpConfig, dryRun });
        return { changes: [...mcp.changes, ...env.changes] };
      },
    ]);
  }
  steps.push(
    [".claude/agents", () => generateSubagents({ root, selections: selections.subagents, force, dryRun })],
    [".claude/commands", () => generateScaffoldCommand({ root, force, dryRun })],
    [".claude/skills", () => installSkills({ root, selections: selections.skills, dryRun, telemetry })]
  );

  const changes: Change[] = [];
  for (const [target, step] of steps) {
    try {
      changes.push(...(await step()).changes);
    } catch (error) {
      changes.push({
        action: "fail",
        target,
        note: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return changes;
}
