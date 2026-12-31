import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { MCP_CATALOG, SKILLS_CATALOG } from "./catalog/index.js";
import { generateDocs } from "./generators/docs.js";
import { generateEnvExample } from "./generators/env.js";
import { generateMcpConfig } from "./generators/mcp.js";
import { installSkills } from "./generators/skills.js";
import { matchCatalog, readRepo, type Repo } from "./repo.js";
import type { Change, Match, McpCatalogEntry, SkillCatalogEntry } from "./types.js";

/** More skills than this cost an agent more context than they give back. */
const MAX_SKILLS = 5;

export interface AgentsInitOptions {
  /** Target directory (defaults to cwd) */
  root?: string;
  /** Report what would change without writing anything */
  dryRun?: boolean;
  /** Let the Claude CLI write AGENTS.md, instead of the template */
  claude?: boolean;
  /** Skip AGENTS.md and CLAUDE.md */
  noAgentsMd?: boolean;
  /** Skip skills installation */
  noSkills?: boolean;
  /** Skip MCP configuration */
  noMcp?: boolean;
  /** Back up and replace files that already exist */
  force?: boolean;
  /** Allow telemetry of the skills CLI */
  telemetry?: boolean;
}

/** What was found in a repository and what a run will do about it */
export interface Plan {
  root: string;
  options: AgentsInitOptions;
  repo: Repo;
  mcp: Match<McpCatalogEntry>[];
  skills: Match<SkillCatalogEntry>[];
  /** What applyPlan would do right now */
  changes: Change[];
  /** Things the user should know, such as skills left out by the limit */
  notes: string[];
}

/** Analyze a repository and work out the changes. Writes nothing. */
export async function createPlan(options: AgentsInitOptions = {}): Promise<Plan> {
  const root = resolve(options.root || process.cwd());
  if (!existsSync(root)) {
    throw new Error(`Directory not found: ${root}`);
  }

  const repo = readRepo(root);
  const mcp = options.noMcp ? [] : matchCatalog(MCP_CATALOG, repo);
  const allSkills = options.noSkills ? [] : matchCatalog(SKILLS_CATALOG, repo);
  const skills = allSkills.slice(0, MAX_SKILLS);

  const notes: string[] = [];
  if (allSkills.length > MAX_SKILLS) {
    const names = allSkills.slice(MAX_SKILLS).map(({ entry }) => `${entry.skill} (${entry.repo})`);
    notes.push(`At most ${MAX_SKILLS} skills are installed. Left out: ${names.join(", ")}.`);
  }
  const oldReport = ".claude/agents-init.report.json";
  if (existsSync(join(root, oldReport))) {
    notes.push(
      `Version 1.x wrote ${oldReport}, with a copy of your .mcp.json and every secret in it. Delete it, and replace those secrets if the file was committed or shared.`
    );
  }

  const plan: Plan = { root, options, repo, mcp, skills, changes: [], notes };
  plan.changes = await run(plan, true);
  return plan;
}

/** Carry out a plan */
export function applyPlan(plan: Plan): Promise<Change[]> {
  return run(plan, false);
}

/**
 * Dry runs and real runs share this code, so a preview cannot drift from what
 * is applied. One failed step does not stop the others.
 */
async function run({ root, options, repo, mcp, skills }: Plan, dryRun: boolean): Promise<Change[]> {
  const { force = false, claude = false, telemetry = false } = options;
  const steps: Record<string, () => Change[] | Promise<Change[]>> = {
    "AGENTS.md": () => (options.noAgentsMd ? [] : generateDocs({ repo, mcp, claude, force, dryRun })),
    ".mcp.json": () => {
      if (mcp.length === 0) return [];
      const { config, changes } = generateMcpConfig({ root, mcp, force, dryRun });
      return [...changes, ...generateEnvExample({ root, config, dryRun })];
    },
    ".claude/skills": () => installSkills({ root, skills, dryRun, telemetry }),
  };

  const changes: Change[] = [];
  for (const [target, step] of Object.entries(steps)) {
    try {
      changes.push(...(await step()));
    } catch (error) {
      changes.push({ action: "fail", target, note: error instanceof Error ? error.message : String(error) });
    }
  }
  return changes;
}
