/**
 * agents-init - Programmatic API
 *
 * Initialize agent docs + tag-driven skills/MCP/subagents in one shot.
 *
 * @example
 * ```ts
 * import { agentsInit } from 'agents-init';
 *
 * // One-shot: analyze, select, and apply all changes
 * const result = await agentsInit({
 *   root: '/path/to/repo',
 * });
 *
 * // Preview mode: analyze and select without making changes
 * const preview = await agentsInit({
 *   root: '/path/to/repo',
 *   dryRun: true,
 * });
 *
 * console.log(result.tags);
 * console.log(result.selections);
 * ```
 */

import { resolve } from "node:path";
import { existsSync } from "node:fs";

import { analyzeRepo, type AnalyzerOptions } from "./analyzer/index.js";
import { tagRepo, isClaudeAvailable, type TaggerOptions } from "./tagger/index.js";
import { selectItems, explainSelection, type SelectionOptions } from "./selector/index.js";
import { getCombinedCatalog } from "./catalog/index.js";
import {
  generateDocs,
  generateMcpConfig,
  generateSubagents,
  generateScaffoldCommand,
  generateEnvExample,
} from "./generators/index.js";
import { runCommand } from "./utils.js";
import type {
  CliOptions,
  RepoProfile,
  TaggingResult,
  SelectedItems,
  Report,
  Catalog,
} from "./types.js";

// Re-export types
export type {
  CliOptions,
  RepoProfile,
  TaggingResult,
  SelectedItems,
  Report,
  Catalog,
} from "./types.js";

export { TAGS, TAG_CATEGORIES, isValidTag, filterValidTags, type Tag } from "./tags.js";

// Re-export submodules
export { analyzeRepo } from "./analyzer/index.js";
export { tagRepo, isClaudeAvailable } from "./tagger/index.js";
export { selectItems, explainSelection, filterExisting } from "./selector/index.js";
export { getCombinedCatalog, getSkillsCatalog, getMcpCatalog, getSubagentsCatalog } from "./catalog/index.js";
export {
  generateDocs,
  generateMcpConfig,
  generateSubagents,
  generateScaffoldCommand,
  generateEnvExample,
  getConfiguredMcpServers,
  getExistingAgents,
} from "./generators/index.js";
export { resolveMcpServer, clearRegistryCache } from "./registry/mcp.js";

/**
 * Options for the agentsInit function
 */
export interface AgentsInitOptions {
  /** Target directory (defaults to cwd) */
  root?: string;
  /** Preview changes without writing anything */
  dryRun?: boolean;
  /** Skip Claude-powered generation, use templates only */
  noClaude?: boolean;
  /** Skip AGENTS.md generation */
  noAgentsMd?: boolean;
  /** Skip skills installation */
  noSkills?: boolean;
  /** Skip MCP configuration */
  noMcp?: boolean;
  /** Skip subagent installation */
  noSubagents?: boolean;
  /** Overwrite existing files */
  force?: boolean;
  /** Allow skills CLI telemetry */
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
 * Result of agentsInit
 */
export interface AgentsInitResult {
  /** Repository profile from analysis */
  profile: RepoProfile;
  /** Detected tags */
  tags: TaggingResult;
  /** Selected items */
  selections: SelectedItems;
  /** Files created/modified */
  files: {
    agentsMd?: string;
    claudeMd?: string;
    mcpJson?: string;
    envExample?: string;
    scaffoldCommand?: string;
    subagents?: string[];
  };
  /** Skills installed */
  skillsInstalled?: string[];
  /** Backups created */
  backups?: string[];
}

/**
 * Main entry point for programmatic usage
 */
export async function agentsInit(
  options: AgentsInitOptions = {}
): Promise<AgentsInitResult> {
  const {
    root: rootArg,
    dryRun = false,
    noClaude = false,
    noAgentsMd = false,
    noSkills = false,
    noMcp = false,
    noSubagents = false,
    force = false,
    telemetry = false,
    verbose = false,
    maxSkills = 8,
    maxMcp = 8,
    maxSubagents = 10,
    minScore = 0.4,
  } = options;

  const root = resolve(rootArg || process.cwd());

  if (!existsSync(root)) {
    throw new Error(`Directory not found: ${root}`);
  }

  // Check Claude availability
  let useClaude = !noClaude;
  if (useClaude) {
    useClaude = await isClaudeAvailable();
  }

  // Step 1: Analyze repository
  const profile = await analyzeRepo({ root, verbose });

  // Step 2: Tag repository
  const tags = await tagRepo({ profile, useClaude, verbose });

  // Step 3: Select items from catalog
  const catalog = getCombinedCatalog();
  const selections = selectItems({
    tags,
    catalog,
    maxSkills,
    maxMcp,
    maxSubagents,
    minScore,
  });

  const result: AgentsInitResult = {
    profile,
    tags,
    selections,
    files: {},
    backups: [],
  };

  // Dry run mode - return selections without making changes
  if (dryRun) {
    return result;
  }

  // Step 4: Generate AGENTS.md and CLAUDE.md
  if (!noAgentsMd) {
    const docsResult = await generateDocs({
      root,
      profile,
      tags,
      selections,
      useClaude,
      force,
      dryRun: false,
      verbose,
    });
    result.files.agentsMd = docsResult.agentsMdPath;
    result.files.claudeMd = docsResult.claudeMdPath;
    result.backups!.push(...docsResult.backupPaths);
  }

  // Step 5: Generate .mcp.json
  if (!noMcp && selections.mcp.length > 0) {
    const mcpResult = await generateMcpConfig({
      root,
      selections: selections.mcp,
      force,
      dryRun: false,
      verbose,
    });
    result.files.mcpJson = mcpResult.mcpJsonPath;
    if (mcpResult.backupPath) {
      result.backups!.push(mcpResult.backupPath);
    }

    // Step 5b: Generate .env.example.mcp
    const envResult = await generateEnvExample({
      root,
      dryRun: false,
      verbose,
    });
    if (envResult.envVars.length > 0) {
      result.files.envExample = envResult.envExamplePath;
    }
  }

  // Step 6: Generate subagents
  if (!noSubagents && selections.subagents.length > 0) {
    const subagentsResult = await generateSubagents({
      root,
      selections: selections.subagents,
      force,
      dryRun: false,
      verbose,
    });
    result.files.subagents = subagentsResult.installedAgents.map(
      (name) => `${subagentsResult.agentsDir}/${name}.md`
    );
    result.backups!.push(...subagentsResult.backupPaths);
  }

  // Step 7: Generate slash command
  const commandResult = await generateScaffoldCommand({
    root,
    force,
    dryRun: false,
    verbose,
  });
  result.files.scaffoldCommand = commandResult.commandPath;
  if (commandResult.backupPath) {
    result.backups!.push(commandResult.backupPath);
  }

  // Step 8: Install skills
  if (!noSkills && selections.skills.length > 0) {
    result.skillsInstalled = [];

    for (const skill of selections.skills) {
      try {
        const env = telemetry ? {} : { SKILLS_NO_TELEMETRY: "1" };
        const { exitCode } = await runCommand(
          "npx",
          ["-y", "add-skill", skill.entry.repo, "--skill", skill.entry.skill, "-a", "claude-code", "-y"],
          { cwd: root, env, timeout: 60000 }
        );

        if (exitCode === 0) {
          result.skillsInstalled.push(skill.entry.repo);
        }
      } catch {
        // Ignore skill installation errors
      }
    }
  }

  return result;
}

/**
 * Analyze a repository without making changes
 */
export async function analyzeRepository(
  root: string,
  options: { verbose?: boolean } = {}
): Promise<{
  profile: RepoProfile;
  tags: TaggingResult;
  selections: SelectedItems;
  explanation: string;
}> {
  const profile = await analyzeRepo({ root, verbose: options.verbose });

  const useClaude = await isClaudeAvailable();
  const tags = await tagRepo({ profile, useClaude, verbose: options.verbose });

  const catalog = getCombinedCatalog();
  const selections = selectItems({
    tags,
    catalog,
  });

  const explanation = explainSelection(selections, tags);

  return { profile, tags, selections, explanation };
}

// Default export
export default agentsInit;
