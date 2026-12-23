#!/usr/bin/env node
/**
 * Catalog linting script - validates all catalog entries
 *
 * Checks:
 * 1. All tags exist in the canonical TAGS vocabulary
 * 2. No duplicate IDs/keys/names within each catalog
 * 3. Required fields are present
 * 4. No invalid characters in identifiers
 * 5. Everything that gets downloaded or executed is pinned
 */

import { TAGS, isValidTag } from "../src/tags.js";
import { SKILLS_CATALOG_SEED } from "../src/catalog/skills.js";
import { MCP_CATALOG_SEED } from "../src/catalog/mcp.js";
import { SUBAGENTS_CATALOG_SEED } from "../src/catalog/subagents.js";

interface LintError {
  catalog: string;
  entry: string;
  field: string;
  message: string;
}

const errors: LintError[] = [];

function addError(catalog: string, entry: string, field: string, message: string): void {
  errors.push({ catalog, entry, field, message });
}

const COMMIT = /^[0-9a-f]{40}$/;

// Where in the arguments each launcher names what it runs, and what a pin looks like
const PINNED: Record<string, RegExp> = {
  npx: /^-y (@[\w.-]+\/)?[\w.-]+@\d+\.\d+\.\d+( |$)/,
  docker: /^run .*[\w./-]+:\d+\.\d+\.\d+$/,
};

// Validate identifier format (alphanumeric, hyphens, underscores)
// Basic identifier: alphanumeric with hyphens/underscores
function isValidIdentifier(id: string): boolean {
  return /^[a-z0-9][a-z0-9-_]*[a-z0-9]$|^[a-z0-9]$/.test(id);
}

// Skill IDs can include slashes (owner/repo/skill format) and dots
function isValidSkillIdentifier(id: string): boolean {
  return /^[a-z0-9][a-z0-9-_./]*[a-z0-9]$|^[a-z0-9]$/.test(id);
}

// Subagent names can include dots and numbers (e.g., dotnet-framework-4.8-expert)
function isValidSubagentIdentifier(id: string): boolean {
  return /^[a-z0-9][a-z0-9-_.]*[a-z0-9]$|^[a-z0-9]$/.test(id);
}

console.log("Validating catalogs...\n");

// =============================================================================
// Validate Skills Catalog
// =============================================================================
console.log(`Skills catalog: ${SKILLS_CATALOG_SEED.length} entries`);

const skillIds = new Set<string>();
for (const skill of SKILLS_CATALOG_SEED) {
  // Check ID exists and is valid
  if (!skill.id) {
    addError("skills", "(missing)", "id", "Missing required field: id");
  } else if (!isValidSkillIdentifier(skill.id)) {
    addError("skills", skill.id, "id", `Invalid identifier format: ${skill.id}`);
  } else if (skillIds.has(skill.id)) {
    addError("skills", skill.id, "id", `Duplicate ID: ${skill.id}`);
  } else {
    skillIds.add(skill.id);
  }

  // Check repo exists and is pinned
  if (!skill.repo) {
    addError("skills", skill.id || "(unknown)", "repo", "Missing required field: repo");
  }
  if (!COMMIT.test(skill.ref)) {
    addError("skills", skill.id || "(unknown)", "ref", "Must be a full commit SHA");
  }

  // Validate tags
  if (!skill.tags || skill.tags.length === 0) {
    addError("skills", skill.id || "(unknown)", "tags", "Missing or empty tags array");
  } else {
    for (const tag of skill.tags) {
      if (!isValidTag(tag)) {
        addError("skills", skill.id || "(unknown)", "tags", `Invalid tag: ${tag}`);
      }
    }
  }
}

// =============================================================================
// Validate MCP Catalog
// =============================================================================
console.log(`MCP catalog: ${MCP_CATALOG_SEED.length} entries`);

const mcpKeys = new Set<string>();
for (const mcp of MCP_CATALOG_SEED) {
  // Check key exists and is valid
  if (!mcp.key) {
    addError("mcp", "(missing)", "key", "Missing required field: key");
  } else if (!isValidIdentifier(mcp.key)) {
    addError("mcp", mcp.key, "key", `Invalid identifier format: ${mcp.key}`);
  } else if (mcpKeys.has(mcp.key)) {
    addError("mcp", mcp.key, "key", `Duplicate key: ${mcp.key}`);
  } else {
    mcpKeys.add(mcp.key);
  }

  // Check the server is a hosted HTTPS endpoint or a pinned package
  const { server } = mcp;
  if ("url" in server) {
    if (server.type !== "http" || !server.url.startsWith("https://")) {
      addError("mcp", mcp.key, "server", "Hosted servers need type http and an https:// URL");
    }
  } else if (!PINNED[server.command]?.test((server.args ?? []).join(" "))) {
    addError("mcp", mcp.key, "server", "Must be started by npx or docker with an exact version");
  }
  const literals = [
    ...Object.values(("env" in server && server.env) || {}),
    ...Object.values(("headers" in server && server.headers) || {}),
  ].filter((value) => value !== "true" && !/\$\{[A-Z0-9_]+(:-\w+)?\}/.test(value));
  if (literals.length > 0) {
    addError("mcp", mcp.key, "server", "Environment values and headers must be ${NAME} references");
  }
  if (!mcp.docs.startsWith("https://")) {
    addError("mcp", mcp.key, "docs", "Missing the vendor page for this server");
  }

  // Validate tags
  if (!mcp.tags || mcp.tags.length === 0) {
    addError("mcp", mcp.key || "(unknown)", "tags", "Missing or empty tags array");
  } else {
    for (const tag of mcp.tags) {
      if (!isValidTag(tag)) {
        addError("mcp", mcp.key || "(unknown)", "tags", `Invalid tag: ${tag}`);
      }
    }
  }
}

// =============================================================================
// Validate Subagents Catalog
// =============================================================================
console.log(`Subagents catalog: ${SUBAGENTS_CATALOG_SEED.length} entries`);

const subagentNames = new Set<string>();
for (const subagent of SUBAGENTS_CATALOG_SEED) {
  // Check name exists and is valid
  if (!subagent.name) {
    addError("subagents", "(missing)", "name", "Missing required field: name");
  } else if (!isValidSubagentIdentifier(subagent.name)) {
    addError("subagents", subagent.name, "name", `Invalid identifier format: ${subagent.name}`);
  } else if (subagentNames.has(subagent.name)) {
    addError("subagents", subagent.name, "name", `Duplicate name: ${subagent.name}`);
  } else {
    subagentNames.add(subagent.name);
  }

  // Check the source is pinned
  if (subagent.source.type === "github" && !COMMIT.test(subagent.source.ref)) {
    addError("subagents", subagent.name || "(unknown)", "source.ref", "Must be a full commit SHA");
  }

  // Validate tags
  if (!subagent.tags || subagent.tags.length === 0) {
    addError("subagents", subagent.name || "(unknown)", "tags", "Missing or empty tags array");
  } else {
    for (const tag of subagent.tags) {
      if (!isValidTag(tag)) {
        addError("subagents", subagent.name || "(unknown)", "tags", `Invalid tag: ${tag}`);
      }
    }
  }
}

// =============================================================================
// Report results
// =============================================================================
console.log(`\nTag vocabulary: ${TAGS.length} valid tags\n`);

if (errors.length === 0) {
  console.log("All catalogs valid!\n");
  console.log("Summary:");
  console.log(`  - Skills: ${SKILLS_CATALOG_SEED.length} entries`);
  console.log(`  - MCP servers: ${MCP_CATALOG_SEED.length} entries`);
  console.log(`  - Subagents: ${SUBAGENTS_CATALOG_SEED.length} entries`);
  console.log(`  - Tags: ${TAGS.length} in vocabulary`);
  process.exit(0);
} else {
  console.error(`Found ${errors.length} error(s):\n`);
  for (const error of errors) {
    console.error(`  [${error.catalog}] ${error.entry}.${error.field}: ${error.message}`);
  }
  process.exit(1);
}
