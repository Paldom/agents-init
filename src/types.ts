/**
 * What has to be true for a catalog entry to be suggested.
 *
 * `npm:stripe`, `py:fastapi`, `dart:flutter`: a dependency of the repository.
 * A `*` at the end matches any ending, as in `npm:@sentry/*`.
 * `file:netlify.toml`: a file, as a glob relative to the root or a workspace.
 * `a + b`: both.
 */
export type Rule = string;

interface CatalogEntry {
  /** One matching rule is enough. */
  when: Rule[];
}

export interface SkillCatalogEntry extends CatalogEntry {
  /** GitHub repository of the vendor, as owner/name */
  repo: string;
  /** Commit the skill is installed from */
  ref: string;
  /** Folder of the skill in that repository */
  path: string;
  /** Name in the front matter of SKILL.md */
  skill: string;
}

export interface McpCatalogEntry extends CatalogEntry {
  key: string;
  /** Exactly what is written to .mcp.json. Packages carry a pinned version. */
  server: McpServerConfig;
  /** Vendor page that documents this server */
  docs: string;
  /** One-line description */
  notes: string;
}

/** A catalog entry, and what in the repository asked for it */
export interface Match<T> {
  entry: T;
  /** For example "stripe in package.json" */
  because: string;
}

export type McpServerConfig =
  | { command: string; args?: string[]; env?: Record<string, string> }
  | { type: "http"; url: string; headers?: Record<string, string> };

export interface McpConfig {
  mcpServers?: Record<string, McpServerConfig>;
}

/** One thing a run does, or would do in a dry run */
export interface Change {
  action: "create" | "update" | "replace" | "keep" | "install" | "fail";
  /** Path relative to the repository root */
  target: string;
  note?: string;
}
