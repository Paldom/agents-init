import type { Tag } from "./tags.js";

/**
 * CLI configuration options
 */
export interface CliOptions {
  /** Target directory (defaults to cwd) */
  root: string;
  /** Skip calling claude -p, use deterministic templates only */
  noClaude: boolean;
  /** Skip AGENTS.md generation */
  noAgentsMd: boolean;
  /** Skip skills installation */
  noSkills: boolean;
  /** Skip MCP configuration */
  noMcp: boolean;
  /** Skip subagent installation */
  noSubagents: boolean;
  /** Overwrite existing files */
  force: boolean;
  /** Preview changes without writing anything */
  dryRun: boolean;
  /** Path to custom catalog file */
  catalog?: string;
  /** Allow skills CLI telemetry (default off) */
  telemetry: boolean;
  /** Verbose logging */
  verbose: boolean;
  /** Non-interactive mode */
  noInteractive: boolean;
}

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
  /** Existing CLAUDE.md or AGENTS.md content */
  existingDocs?: string;
  /** Existing .mcp.json content */
  existingMcpConfig?: McpConfig;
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
 * Skill catalog entry
 */
export interface SkillCatalogEntry {
  /** Stable internal ID */
  id: string;
  /** GitHub repo in owner/name form */
  repo: string;
  /** The skill name to pass to `npx add-skill <repo> --skill "<skill>" -a claude-code -y` */
  skill: string;
  /** Tags from allowlist */
  tags: Tag[];
  /** Optional notes */
  notes?: string;
}

/**
 * MCP server catalog entry
 */
export interface McpCatalogEntry {
  /** Unique key for this MCP server */
  key: string;
  /** Registry search term to resolve server */
  registrySearch: string;
  /** Tags from allowlist */
  tags: Tag[];
  /** Required environment variables */
  requiredEnv?: string[];
  /** Optional notes */
  notes?: string;
}

/**
 * Subagent catalog entry
 */
export interface SubagentCatalogEntry {
  /** Agent name (used as filename) */
  name: string;
  /** Source information */
  source: {
    /** Installation type */
    type: "plugin" | "github" | "inline";
    /** Plugin name if type is plugin */
    pluginName?: string;
    /** GitHub repo if type is github */
    repo?: string;
    /** Path in repo if type is github */
    path?: string;
    /** Inline markdown content if type is inline */
    content?: string;
  };
  /** Tags from allowlist */
  tags: Tag[];
  /** Optional description */
  description?: string;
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
export interface McpServerConfig {
  command: string;
  args?: string[];
  env?: Record<string, string>;
}

/**
 * .mcp.json file structure
 */
export interface McpConfig {
  mcpServers?: Record<string, McpServerConfig>;
}

/**
 * MCP Registry API response for a server
 */
export interface McpRegistryServer {
  name: string;
  description?: string;
  repository?: string;
  command?: string;
  args?: string[];
  env?: string[];
}

/**
 * Generation plan - what will be created/modified
 */
export interface GenerationPlan {
  /** Files to create */
  filesToCreate: {
    path: string;
    content: string;
    description: string;
  }[];
  /** Files to modify */
  filesToModify: {
    path: string;
    diff: string;
    description: string;
  }[];
  /** Commands to run */
  commandsToRun: {
    command: string;
    description: string;
  }[];
  /** Selected skills */
  skills: SelectionResult<SkillCatalogEntry>[];
  /** Selected MCP servers */
  mcp: SelectionResult<McpCatalogEntry>[];
  /** Selected subagents */
  subagents: SelectionResult<SubagentCatalogEntry>[];
  /** Detected tags */
  tags: TaggingResult;
  /** Repo profile */
  profile: RepoProfile;
}

/**
 * Debug/report output
 */
export interface Report {
  timestamp: string;
  profile: RepoProfile;
  tags: TaggingResult;
  selections: SelectedItems;
  plan: GenerationPlan;
}
