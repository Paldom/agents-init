/**
 * agents-init - Programmatic API
 *
 * @example
 * ```ts
 * import { agentsInit } from 'agents-init';
 *
 * // Preview: writes nothing
 * const preview = await agentsInit({ root: '/path/to/repo', dryRun: true });
 * console.log(preview.changes);
 *
 * // Apply
 * const result = await agentsInit({ root: '/path/to/repo' });
 * console.log(result.changes);
 * ```
 */

import { applyPlan, createPlan, type AgentsInitOptions } from "./plan.js";
import { explainSelection } from "./selector/index.js";
import type { Change, RepoProfile, SelectedItems, TaggingResult } from "./types.js";

export type {
  Catalog,
  Change,
  McpCatalogEntry,
  McpConfig,
  McpServerConfig,
  RepoProfile,
  SelectedItems,
  SkillCatalogEntry,
  SubagentCatalogEntry,
  TaggingResult,
} from "./types.js";

export { TAGS, TAG_CATEGORIES, isValidTag, filterValidTags, type Tag } from "./tags.js";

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
  installSkills,
  getConfiguredMcpServers,
  getExistingAgents,
} from "./generators/index.js";
export { createPlan, applyPlan, type AgentsInitOptions, type Plan } from "./plan.js";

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
  /** What was done, or what would be done with `dryRun` */
  changes: Change[];
}

/**
 * Main entry point for programmatic usage
 */
export async function agentsInit(options: AgentsInitOptions = {}): Promise<AgentsInitResult> {
  const plan = await createPlan(options);
  const changes = options.dryRun ? plan.changes : await applyPlan(plan);
  return { profile: plan.profile, tags: plan.tags, selections: plan.selections, changes };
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
  const { profile, tags, selections } = await createPlan({ root, verbose: options.verbose });
  return { profile, tags, selections, explanation: explainSelection(selections, tags) };
}

// Default export
export default agentsInit;
