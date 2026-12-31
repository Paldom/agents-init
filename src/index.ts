import { analyzeRepo, type AnalyzerOptions } from "./analyzer/index.js";
import { tagRepo, isClaudeAvailable, type TaggerOptions } from "./tagger/index.js";
import { selectItems, explainSelection, type SelectionOptions } from "./selector/index.js";
import { getCombinedCatalog } from "./catalog/index.js";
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

export const NOTICE = `agents-init 1.x is switched off. This run changed nothing.

It added MCP servers whose npm packages do not exist, and copied your .mcp.json,
with every secret in it, to .claude/agents-init.report.json, even in a dry run.

If you used it before:
  1. Delete .claude/agents-init.report.json. If it was committed or shared,
     replace the secrets that were in .mcp.json.
  2. Remove the servers you do not recognise from .mcp.json, above all
     @modelcontextprotocol/server-* and @anthropic/*.

Version 2 will replace it: https://github.com/Paldom/agents-init`;

/**
 * Switched off, see NOTICE
 */
export async function agentsInit(_options: AgentsInitOptions = {}): Promise<AgentsInitResult> {
  throw new Error(NOTICE);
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
