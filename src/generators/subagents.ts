import { existsSync, readdirSync } from "node:fs";
import { join, basename } from "node:path";
import type { SubagentCatalogEntry, SelectionResult } from "../types.js";
import { safeWriteFile, ensureDir, backupFile, runCommand } from "../utils.js";

/**
 * Options for subagent generation
 */
export interface SubagentGeneratorOptions {
  /** Root directory */
  root: string;
  /** Selected subagents */
  selections: SelectionResult<SubagentCatalogEntry>[];
  /** Force overwrite */
  force: boolean;
  /** Dry run mode */
  dryRun: boolean;
  /** Verbose logging */
  verbose?: boolean;
}

/**
 * Result of subagent generation
 */
export interface SubagentGeneratorResult {
  agentsDir: string;
  installedAgents: string[];
  skippedAgents: string[];
  backupPaths: string[];
}

/**
 * Generate/install subagents in .claude/agents/
 */
export async function generateSubagents(
  options: SubagentGeneratorOptions
): Promise<SubagentGeneratorResult> {
  const { root, selections, force, dryRun, verbose = false } = options;

  const log = verbose ? console.log.bind(console) : () => {};

  const agentsDir = join(root, ".claude", "agents");
  const installedAgents: string[] = [];
  const skippedAgents: string[] = [];
  const backupPaths: string[] = [];

  if (!dryRun) {
    ensureDir(agentsDir);
  }

  // Get existing agents
  const existingAgents = getExistingAgents(root);

  for (const selection of selections) {
    const entry = selection.entry;
    const agentPath = join(agentsDir, `${entry.name}.md`);

    // Skip if exists and not forcing
    if (existingAgents.includes(entry.name) && !force) {
      log(`Skipping ${entry.name} - already exists`);
      skippedAgents.push(entry.name);
      continue;
    }

    // Generate agent content based on source type
    let content: string;

    switch (entry.source.type) {
      case "inline":
        content = entry.source.content || generateDefaultAgentContent(entry);
        break;

      case "github":
        // Try to fetch from GitHub, fallback to generated
        content = await fetchGitHubAgent(entry, verbose);
        break;

      case "plugin":
        // For plugins, generate a reference/stub
        content = generatePluginAgentContent(entry);
        break;

      default:
        content = generateDefaultAgentContent(entry);
    }

    if (!dryRun) {
      // Backup if exists
      if (existsSync(agentPath) && !force) {
        const backup = backupFile(agentPath);
        if (backup) backupPaths.push(backup);
      }

      safeWriteFile(agentPath, content);
      log(`Installed ${entry.name}`);
    }

    installedAgents.push(entry.name);
  }

  return {
    agentsDir,
    installedAgents,
    skippedAgents,
    backupPaths,
  };
}

/**
 * Get list of existing agents in .claude/agents/
 */
export function getExistingAgents(root: string): string[] {
  const agentsDir = join(root, ".claude", "agents");
  if (!existsSync(agentsDir)) {
    return [];
  }

  try {
    return readdirSync(agentsDir)
      .filter((f) => f.endsWith(".md"))
      .map((f) => basename(f, ".md"));
  } catch {
    return [];
  }
}

/**
 * Fetch agent content from GitHub
 */
async function fetchGitHubAgent(
  entry: SubagentCatalogEntry,
  verbose: boolean
): Promise<string> {
  const { repo, path } = entry.source;

  if (!repo || !path) {
    return generateDefaultAgentContent(entry);
  }

  // Try to fetch raw content from GitHub
  const rawUrl = `https://raw.githubusercontent.com/${repo}/main/${path}`;

  try {
    const response = await fetch(rawUrl);
    if (response.ok) {
      const content = await response.text();
      return content;
    }
  } catch (error) {
    if (verbose) {
      console.error(`Failed to fetch ${entry.name} from GitHub:`, error);
    }
  }

  // Fallback to generated content
  return generateDefaultAgentContent(entry);
}

/**
 * Generate content for a plugin-based agent
 */
function generatePluginAgentContent(entry: SubagentCatalogEntry): string {
  return `---
name: ${entry.name}
description: ${entry.description || `Specialized ${entry.name} assistant`}
source: ${entry.source.pluginName || "voltagent"}
---

# ${formatAgentName(entry.name)}

${entry.description || `A specialized assistant for ${entry.name.replace(/-/g, " ")} tasks.`}

## Expertise

${entry.tags.map((t) => `- ${t}`).join("\n")}

## Usage

This agent is sourced from the **${entry.source.pluginName || "voltagent"}** plugin.

To use this agent, reference it in your prompts or use the \`/agents\` command in Claude Code.

## Capabilities

${generateCapabilities(entry)}
`;
}

/**
 * Generate default agent content
 */
function generateDefaultAgentContent(entry: SubagentCatalogEntry): string {
  return `---
name: ${entry.name}
description: ${entry.description || `Specialized ${entry.name} assistant`}
---

# ${formatAgentName(entry.name)}

${entry.description || `A specialized assistant for ${entry.name.replace(/-/g, " ")} tasks.`}

## Expertise Areas

${entry.tags.map((t) => `- **${t}**`).join("\n")}

## Capabilities

${generateCapabilities(entry)}

## Guidelines

${generateGuidelines(entry)}

---

*Generated by [agents-init](https://github.com/Paldom/agents-init)*
`;
}

/**
 * Format agent name for display
 */
function formatAgentName(name: string): string {
  return name
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/**
 * Generate capabilities based on tags
 */
function generateCapabilities(entry: SubagentCatalogEntry): string {
  const capabilities: string[] = [];
  const tags = new Set(entry.tags);

  // Role-based capabilities
  if (tags.has("frontend-developer") || tags.has("frontend")) {
    capabilities.push("- Build responsive and accessible user interfaces");
    capabilities.push("- Implement component-based architecture");
    capabilities.push("- Optimize frontend performance");
  }

  if (tags.has("backend-developer") || tags.has("backend")) {
    capabilities.push("- Design and implement APIs");
    capabilities.push("- Handle data validation and security");
    capabilities.push("- Optimize database queries");
  }

  if (tags.has("fullstack-developer") || tags.has("full-stack")) {
    capabilities.push("- End-to-end feature development");
    capabilities.push("- Integration between frontend and backend");
    capabilities.push("- Full application architecture");
  }

  if (tags.has("database-expert") || tags.has("data-architect")) {
    capabilities.push("- Database schema design");
    capabilities.push("- Query optimization");
    capabilities.push("- Data modeling and migrations");
  }

  if (tags.has("qa-engineer") || tags.has("test-writer")) {
    capabilities.push("- Write comprehensive test suites");
    capabilities.push("- Design testing strategies");
    capabilities.push("- Ensure code quality and coverage");
  }

  if (tags.has("devops-engineer")) {
    capabilities.push("- CI/CD pipeline configuration");
    capabilities.push("- Infrastructure automation");
    capabilities.push("- Deployment and monitoring");
  }

  if (tags.has("security-engineer") || tags.has("security")) {
    capabilities.push("- Security best practices implementation");
    capabilities.push("- Vulnerability assessment");
    capabilities.push("- Authentication and authorization");
  }

  if (tags.has("technical-writer")) {
    capabilities.push("- Write clear documentation");
    capabilities.push("- Create API references");
    capabilities.push("- Maintain README and guides");
  }

  if (tags.has("ui-designer") || tags.has("ux-designer")) {
    capabilities.push("- Design consistent UI components");
    capabilities.push("- Ensure accessibility compliance");
    capabilities.push("- Create design systems");
  }

  if (tags.has("charting") || tags.has("data-viz")) {
    capabilities.push("- Create interactive visualizations");
    capabilities.push("- Implement charts and graphs");
    capabilities.push("- Handle data transformation for display");
  }

  if (tags.has("ai") || tags.has("llm") || tags.has("mcp")) {
    capabilities.push("- Integrate AI/LLM capabilities");
    capabilities.push("- Build agent-based systems");
    capabilities.push("- Implement RAG architectures");
  }

  // Default capabilities if none matched
  if (capabilities.length === 0) {
    capabilities.push("- Provide specialized expertise in this domain");
    capabilities.push("- Follow best practices and patterns");
    capabilities.push("- Write clean, maintainable code");
  }

  return capabilities.join("\n");
}

/**
 * Generate guidelines based on agent type
 */
function generateGuidelines(entry: SubagentCatalogEntry): string {
  const guidelines: string[] = [];
  const tags = new Set(entry.tags);

  guidelines.push("When working on tasks:");
  guidelines.push("");

  if (tags.has("frontend") || tags.has("react") || tags.has("vue")) {
    guidelines.push("1. Prioritize user experience and accessibility");
    guidelines.push("2. Use semantic HTML and ARIA attributes");
    guidelines.push("3. Ensure responsive design across devices");
  } else if (tags.has("backend") || tags.has("api")) {
    guidelines.push("1. Follow RESTful or GraphQL best practices");
    guidelines.push("2. Implement proper error handling");
    guidelines.push("3. Consider security implications");
  } else if (tags.has("testing") || tags.has("qa-engineer")) {
    guidelines.push("1. Write tests that are maintainable and readable");
    guidelines.push("2. Focus on critical user paths");
    guidelines.push("3. Use appropriate test types (unit, integration, e2e)");
  } else if (tags.has("devops-engineer")) {
    guidelines.push("1. Automate repetitive tasks");
    guidelines.push("2. Document infrastructure changes");
    guidelines.push("3. Consider security and cost implications");
  } else {
    guidelines.push("1. Follow existing code patterns");
    guidelines.push("2. Write self-documenting code");
    guidelines.push("3. Consider edge cases and error handling");
  }

  return guidelines.join("\n");
}
