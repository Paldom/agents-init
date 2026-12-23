import type { Tag } from "./tags.js";

/**
 * Result of repo analysis - information extracted from project files
 */
export interface RepoProfile {
  /** Detected package managers */
  packageManagers: ("npm" | "yarn" | "pnpm" | "bun")[];
  /** Detected programming languages */
  languages: string[];
  /** Dependencies from package.json or similar */
  dependencies: string[];
  /** Dev dependencies */
  devDependencies: string[];
  /** Config files found */
  configFiles: string[];
  /** Framework indicators */
  frameworkHints: string[];
  /** Database/ORM indicators */
  databaseHints: string[];
  /** Platform/hosting indicators */
  platformHints: string[];
  /** CI/CD configuration detected */
  cicdHints: string[];
  /** Testing framework indicators */
  testingHints: string[];
  /** Directory structure info */
  directoryStructure: {
    hasMonorepo: boolean;
    hasSrc: boolean;
    hasApps: boolean;
    hasPackages: boolean;
  };
  /** Raw file listing (filtered by .gitignore) */
  files: string[];
  /** Script names from package.json (undefined when there is no package.json) */
  scripts?: string[];
}

/**
 * Tag with confidence score from Claude
 */
export interface TagWithConfidence {
  tag: Tag;
  confidence: number;
}

/**
 * Result of Claude tagging
 */
export interface TaggingResult {
  /** All applicable tags with confidence */
  tags: TagWithConfidence[];
  /** Most important/primary tags */
  primary: Tag[];
  /** Recommended role tags */
  roles: Tag[];
}

/**
 * Catalog entries share one rule: `tags[0]` is the technology or role the entry
 * is for. An entry is only selected when that tag was detected; the remaining
 * tags just rank it against other candidates.
 */

/**
 * Skill catalog entry
 */
export interface SkillCatalogEntry {
  /** Stable internal ID */
  id: string;
  /** GitHub repo in owner/name form */
  repo: string;
  /** Commit the skill is installed from */
  ref: string;
  /** The skill name to pass to `npx skills add <repo>@<ref> --skill <skill>` */
  skill: string;
  /** Tags from allowlist; the first one is required */
  tags: Tag[];
}

/**
 * MCP server catalog entry
 */
export interface McpCatalogEntry {
  /** Unique key for this MCP server */
  key: string;
  /** Exactly what is written to .mcp.json. Packages carry a pinned version. */
  server: McpServerConfig;
  /** Vendor page that documents this server */
  docs: string;
  /** Tags from allowlist; the first one is required */
  tags: Tag[];
  /** One-line description */
  notes: string;
}

/**
 * Subagent catalog entry
 */
export interface SubagentCatalogEntry {
  /** Agent name (used as filename) */
  name: string;
  /** Where the agent definition comes from */
  source:
    | { type: "github"; repo: string; ref: string; path: string }
    | { type: "inline"; content: string };
  /** Tags from allowlist; the first one is required */
  tags: Tag[];
}

/**
 * Combined catalog structure
 */
export interface Catalog {
  skills: SkillCatalogEntry[];
  mcp: McpCatalogEntry[];
  subagents: SubagentCatalogEntry[];
}

/**
 * Selection result with scores
 */
export interface SelectionResult<T> {
  entry: T;
  score: number;
  matchedTags: Tag[];
}

/**
 * Selected items from catalogs
 */
export interface SelectedItems {
  skills: SelectionResult<SkillCatalogEntry>[];
  mcp: SelectionResult<McpCatalogEntry>[];
  subagents: SelectionResult<SubagentCatalogEntry>[];
}

/**
 * MCP server configuration in .mcp.json
 */
export type McpServerConfig =
  | { command: string; args?: string[]; env?: Record<string, string> }
  | { type: "http"; url: string; headers?: Record<string, string> };

/**
 * .mcp.json file structure
 */
export interface McpConfig {
  mcpServers?: Record<string, McpServerConfig>;
}

/**
 * One thing a run does, or would do in a dry run
 */
export interface Change {
  action: "create" | "update" | "replace" | "keep" | "install" | "fail";
  /** Path relative to the repository root, or the name of a skill */
  target: string;
  note?: string;
}
