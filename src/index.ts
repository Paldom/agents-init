/**
 * agents-init as a library
 *
 * @example
 * ```ts
 * import { applyPlan, createPlan } from "agents-init";
 *
 * const plan = await createPlan({ root: "/path/to/repo" }); // writes nothing
 * console.log(plan.changes);
 * await applyPlan(plan);
 * ```
 */
export { MCP_CATALOG, SKILLS_CATALOG } from "./catalog/index.js";
export { applyPlan, createPlan, type AgentsInitOptions, type Plan } from "./plan.js";
export type { Repo } from "./repo.js";
export type {
  Change,
  Match,
  McpCatalogEntry,
  McpConfig,
  McpServerConfig,
  Rule,
  SkillCatalogEntry,
} from "./types.js";
