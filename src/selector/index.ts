import type {
  TaggingResult,
  SkillCatalogEntry,
  McpCatalogEntry,
  SubagentCatalogEntry,
  SelectionResult,
  SelectedItems,
  Catalog,
} from "../types.js";
import type { Tag } from "../tags.js";

/**
 * Selection options
 */
export interface SelectionOptions {
  /** Tags from repo analysis */
  tags: TaggingResult;
  /** Combined catalog to select from */
  catalog: Catalog;
  /** Maximum skills to select */
  maxSkills?: number;
  /** Maximum MCP servers to select */
  maxMcp?: number;
  /** Maximum subagents to select */
  maxSubagents?: number;
  /** Minimum score threshold (0-1) */
  minScore?: number;
  /** Boost factor for role tags */
  roleBoost?: number;
  /** Boost factor for primary tags */
  primaryBoost?: number;
}

/**
 * Select skills, MCP servers, and subagents based on tag overlap scoring
 */
export function selectItems(options: SelectionOptions): SelectedItems {
  const {
    tags,
    catalog,
    maxSkills = 10,
    maxMcp = 10,
    maxSubagents = 10,
    minScore = 0.5,
    roleBoost = 1.5,
    primaryBoost = 1.3,
  } = options;

  // Build tag confidence map
  const tagConfidence = new Map<Tag, number>();
  for (const t of tags.tags) {
    tagConfidence.set(t.tag, t.confidence);
  }

  // Track which tags are primary/role for boosting
  const primarySet = new Set(tags.primary);
  const roleSet = new Set(tags.roles);

  // Score a single entry
  const scoreEntry = <T extends { tags: Tag[] }>(
    entry: T
  ): SelectionResult<T> => {
    let score = 0;
    const matchedTags: Tag[] = [];

    // tags[0] says what the entry is for. Without it, a match on "backend" or
    // "typescript" alone would pick a MongoDB server for a repo without MongoDB.
    const requiredTag = entry.tags[0];
    if (!tagConfidence.has(requiredTag) && !roleSet.has(requiredTag)) {
      return { entry, score, matchedTags };
    }

    for (const tag of entry.tags) {
      const confidence = tagConfidence.get(tag);
      if (confidence !== undefined) {
        let tagScore = confidence;

        // Apply boosts
        if (primarySet.has(tag)) {
          tagScore *= primaryBoost;
        }
        if (roleSet.has(tag)) {
          tagScore *= roleBoost;
        }

        score += tagScore;
        matchedTags.push(tag);
      }
    }

    // Normalize score by number of tags in entry (reward specificity)
    // But don't penalize too much for having many tags
    const normalizer = Math.sqrt(entry.tags.length);
    score = score / normalizer;

    return { entry, score, matchedTags };
  };

  // Score all entries
  const scoredSkills = catalog.skills
    .map(scoreEntry)
    .filter((r) => r.matchedTags.length > 0 && r.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSkills);

  const scoredMcp = catalog.mcp
    .map(scoreEntry)
    .filter((r) => r.matchedTags.length > 0 && r.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxMcp);

  // For subagents, prioritize role-matching agents
  const scoredSubagents = catalog.subagents
    .map((entry) => {
      const result = scoreEntry(entry);

      // Extra boost for role-specific subagents when role tags match
      const isRoleAgent = entry.tags.some((t) => roleSet.has(t));
      if (isRoleAgent) {
        result.score *= 1.2;
      }

      return result;
    })
    .filter((r) => r.matchedTags.length > 0 && r.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSubagents);

  return {
    skills: scoredSkills,
    mcp: scoredMcp,
    subagents: scoredSubagents,
  };
}

/**
 * Get a human-readable explanation of why items were selected
 */
export function explainSelection(
  items: SelectedItems,
  tags: TaggingResult
): string {
  const lines: string[] = [];

  lines.push("## Selection Summary\n");

  lines.push(`### Detected Tags (${tags.tags.length})`);
  lines.push(`Primary: ${tags.primary.join(", ") || "none"}`);
  lines.push(`Roles: ${tags.roles.join(", ") || "none"}`);
  lines.push("");

  if (items.skills.length > 0) {
    lines.push(`### Selected Skills (${items.skills.length})`);
    for (const s of items.skills) {
      lines.push(
        `- **${s.entry.repo}** (score: ${s.score.toFixed(2)}) - matched: ${s.matchedTags.join(", ")}`
      );
    }
    lines.push("");
  }

  if (items.mcp.length > 0) {
    lines.push(`### Selected MCP Servers (${items.mcp.length})`);
    for (const m of items.mcp) {
      lines.push(
        `- **${m.entry.key}** (score: ${m.score.toFixed(2)}) - matched: ${m.matchedTags.join(", ")}`
      );
    }
    lines.push("");
  }

  if (items.subagents.length > 0) {
    lines.push(`### Selected Subagents (${items.subagents.length})`);
    for (const s of items.subagents) {
      lines.push(
        `- **${s.entry.name}** (score: ${s.score.toFixed(2)}) - matched: ${s.matchedTags.join(", ")}`
      );
    }
    lines.push("");
  }

  return lines.join("\n");
}

/**
 * Calculate similarity score between two tag sets
 */
export function calculateTagSimilarity(
  tags1: Tag[],
  tags2: Tag[]
): number {
  const set1 = new Set(tags1);
  const set2 = new Set(tags2);

  const intersection = [...set1].filter((t) => set2.has(t));
  const union = new Set([...set1, ...set2]);

  // Jaccard similarity
  return intersection.length / union.size;
}

/**
 * Group selected items by category for display
 */
export function groupByCategory(items: SelectedItems): {
  categories: Map<string, SelectionResult<SkillCatalogEntry | McpCatalogEntry | SubagentCatalogEntry>[]>;
} {
  const categories = new Map<string, SelectionResult<SkillCatalogEntry | McpCatalogEntry | SubagentCatalogEntry>[]>();

  // Categorize skills
  for (const skill of items.skills) {
    const category = inferCategory(skill.matchedTags);
    if (!categories.has(category)) {
      categories.set(category, []);
    }
    categories.get(category)!.push(skill);
  }

  // Categorize MCP
  for (const mcp of items.mcp) {
    const category = inferCategory(mcp.matchedTags);
    if (!categories.has(category)) {
      categories.set(category, []);
    }
    categories.get(category)!.push(mcp);
  }

  // Categorize subagents
  for (const subagent of items.subagents) {
    const category = inferCategory(subagent.matchedTags);
    if (!categories.has(category)) {
      categories.set(category, []);
    }
    categories.get(category)!.push(subagent);
  }

  return { categories };
}

/**
 * Infer a category from matched tags
 */
function inferCategory(matchedTags: Tag[]): string {
  const tagSet = new Set(matchedTags);

  // Priority order for categorization
  if (tagSet.has("frontend") || tagSet.has("react") || tagSet.has("vue") || tagSet.has("svelte")) {
    return "Frontend";
  }
  if (tagSet.has("backend") || tagSet.has("api") || tagSet.has("rest") || tagSet.has("graphql")) {
    return "Backend";
  }
  if (tagSet.has("database-expert") || tagSet.has("postgres") || tagSet.has("mongodb") || tagSet.has("prisma")) {
    return "Database";
  }
  if (tagSet.has("testing") || tagSet.has("qa-engineer") || tagSet.has("e2e")) {
    return "Testing";
  }
  if (tagSet.has("devops-engineer") || tagSet.has("ci") || tagSet.has("docker") || tagSet.has("kubernetes")) {
    return "DevOps";
  }
  if (tagSet.has("ai") || tagSet.has("llm") || tagSet.has("mcp")) {
    return "AI";
  }
  if (tagSet.has("auth") || tagSet.has("security")) {
    return "Security";
  }
  if (tagSet.has("observability") || tagSet.has("monitoring")) {
    return "Observability";
  }

  return "General";
}

/**
 * Filter out items that are already installed/configured
 */
export function filterExisting(
  items: SelectedItems,
  existingSkills: string[],
  existingMcp: string[],
  existingSubagents: string[]
): SelectedItems {
  const existingSkillSet = new Set(existingSkills);
  const existingMcpSet = new Set(existingMcp);
  const existingSubagentSet = new Set(existingSubagents);

  return {
    skills: items.skills.filter((s) => !existingSkillSet.has(s.entry.id)),
    mcp: items.mcp.filter((m) => !existingMcpSet.has(m.entry.key)),
    subagents: items.subagents.filter((s) => !existingSubagentSet.has(s.entry.name)),
  };
}
