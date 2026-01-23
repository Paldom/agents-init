export {
  SKILLS_CATALOG_SEED,
  getSkillsCatalog,
  findSkillById,
  findSkillsByTag,
} from "./skills.js";

export {
  MCP_CATALOG_SEED,
  getMcpCatalog,
  findMcpByKey,
  findMcpByTag,
} from "./mcp.js";

export {
  SUBAGENTS_CATALOG_SEED,
  getSubagentsCatalog,
  findSubagentByName,
  findSubagentsByTag,
  findSubagentsByPlugin,
  getPluginNames,
  getRoleSubagents,
} from "./subagents.js";

import type { Catalog } from "../types.js";
import { getSkillsCatalog } from "./skills.js";
import { getMcpCatalog } from "./mcp.js";
import { getSubagentsCatalog } from "./subagents.js";

/**
 * Get the combined catalog with all skills, MCP servers, and subagents
 */
export function getCombinedCatalog(): Catalog {
  return {
    skills: getSkillsCatalog(),
    mcp: getMcpCatalog(),
    subagents: getSubagentsCatalog(),
  };
}
