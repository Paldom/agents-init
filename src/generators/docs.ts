import { existsSync, renameSync } from "node:fs";
import { join } from "node:path";
import type {
  RepoProfile,
  TaggingResult,
  SelectedItems,
  McpCatalogEntry,
} from "../types.js";
import { safeWriteFile, backupFile, runCommand, parseJsonSafe } from "../utils.js";

/**
 * Options for docs generation
 */
export interface DocsGeneratorOptions {
  /** Root directory */
  root: string;
  /** Repo profile */
  profile: RepoProfile;
  /** Detected tags */
  tags: TaggingResult;
  /** Selected items */
  selections: SelectedItems;
  /** Use Claude for generation */
  useClaude: boolean;
  /** Force overwrite */
  force: boolean;
  /** Dry run mode */
  dryRun: boolean;
  /** Verbose logging */
  verbose?: boolean;
}

/**
 * Result of docs generation
 */
export interface DocsGeneratorResult {
  agentsMdPath: string;
  agentsMdContent: string;
  claudeMdPath: string;
  claudeMdContent: string;
  backupPaths: string[];
}

/**
 * Generate AGENTS.md and CLAUDE.md files
 *
 * Workflow:
 * 1. Generate full agent guidance content
 * 2. Write to AGENTS.md (backup existing)
 * 3. Write CLAUDE.md with just "@AGENTS.md" (backup existing)
 */
export async function generateDocs(
  options: DocsGeneratorOptions
): Promise<DocsGeneratorResult> {
  const {
    root,
    profile,
    tags,
    selections,
    useClaude,
    force,
    dryRun,
    verbose = false,
  } = options;

  const log = verbose ? console.log.bind(console) : () => {};

  const agentsMdPath = join(root, "AGENTS.md");
  const claudeMdPath = join(root, "CLAUDE.md");
  const backupPaths: string[] = [];

  // Generate AGENTS.md content
  let agentsMdContent: string;

  if (useClaude) {
    log("Generating AGENTS.md content with Claude...");
    agentsMdContent = await generateAgentsMdWithClaude(profile, tags, selections, verbose);
  } else {
    log("Generating AGENTS.md content deterministically...");
    agentsMdContent = generateAgentsMdDeterministic(profile, tags, selections);
  }

  // CLAUDE.md content is always just the reference
  const claudeMdContent = "@AGENTS.md\n";

  if (!dryRun) {
    // Backup existing files if not forcing
    if (!force) {
      if (existsSync(agentsMdPath)) {
        const backup = backupFile(agentsMdPath);
        if (backup) backupPaths.push(backup);
      }
      if (existsSync(claudeMdPath)) {
        const backup = backupFile(claudeMdPath);
        if (backup) backupPaths.push(backup);
      }
    }

    // Write AGENTS.md
    safeWriteFile(agentsMdPath, agentsMdContent);
    log(`Wrote ${agentsMdPath}`);

    // Write CLAUDE.md
    safeWriteFile(claudeMdPath, claudeMdContent);
    log(`Wrote ${claudeMdPath}`);
  }

  return {
    agentsMdPath,
    agentsMdContent,
    claudeMdPath,
    claudeMdContent,
    backupPaths,
  };
}

/**
 * Generate AGENTS.md content using Claude
 */
async function generateAgentsMdWithClaude(
  profile: RepoProfile,
  tags: TaggingResult,
  selections: SelectedItems,
  verbose: boolean
): Promise<string> {
  const prompt = buildAgentsMdPrompt(profile, tags, selections);

  const { stdout, stderr, exitCode } = await runCommand(
    "claude",
    ["-p", prompt],
    { timeout: 120000 }
  );

  if (exitCode !== 0) {
    if (verbose) {
      console.error("Claude generation failed:", stderr);
    }
    // Fall back to deterministic
    return generateAgentsMdDeterministic(profile, tags, selections);
  }

  // Clean up Claude's response (remove any markdown code blocks if present)
  let content = stdout.trim();
  if (content.startsWith("```markdown")) {
    content = content.slice(11);
  }
  if (content.startsWith("```md")) {
    content = content.slice(5);
  }
  if (content.startsWith("```")) {
    content = content.slice(3);
  }
  if (content.endsWith("```")) {
    content = content.slice(0, -3);
  }

  return content.trim();
}

/**
 * Build prompt for Claude to generate AGENTS.md
 */
function buildAgentsMdPrompt(
  profile: RepoProfile,
  tags: TaggingResult,
  selections: SelectedItems
): string {
  const mcpEnvVars = selections.mcp
    .flatMap((m) => m.entry.requiredEnv || [])
    .filter((v, i, a) => a.indexOf(v) === i);

  return `Generate an AGENTS.md file for this repository. This file provides guidance for AI coding assistants.

REPO ANALYSIS:
- Languages: ${profile.languages.join(", ") || "not detected"}
- Package managers: ${profile.packageManagers.join(", ") || "not detected"}
- Frameworks: ${profile.frameworkHints.join(", ") || "not detected"}
- Databases: ${profile.databaseHints.join(", ") || "not detected"}
- Testing: ${profile.testingHints.join(", ") || "not detected"}
- CI/CD: ${profile.cicdHints.join(", ") || "not detected"}
- Monorepo: ${profile.directoryStructure.hasMonorepo ? "yes" : "no"}
- Primary tags: ${tags.primary.join(", ") || "none"}
- Role focus: ${tags.roles.join(", ") || "general"}

SELECTED MCP SERVERS: ${selections.mcp.map((m) => m.entry.key).join(", ") || "none"}
REQUIRED ENV VARS: ${mcpEnvVars.join(", ") || "none"}

SELECTED SUBAGENTS: ${selections.subagents.map((s) => s.entry.name).join(", ") || "none"}

Generate a comprehensive AGENTS.md with these sections:
1. Project Overview (1-2 sentences describing the project type)
2. Tech Stack (list key technologies)
3. Project Structure (describe important directories)
4. Development Guidelines (coding standards, patterns)
5. Testing (how to run tests, what frameworks are used)
6. Commands (common npm/yarn/pnpm scripts)
7. Environment Variables (list required env vars with descriptions)
8. MCP Servers (brief note about configured servers, remind to review third-party servers)

Keep it concise and actionable. Use markdown formatting. Do not include any preamble or explanation, just output the AGENTS.md content directly.`;
}

/**
 * Generate AGENTS.md content deterministically (without Claude)
 */
function generateAgentsMdDeterministic(
  profile: RepoProfile,
  tags: TaggingResult,
  selections: SelectedItems
): string {
  const lines: string[] = [];

  // Header
  lines.push("# AGENTS.md");
  lines.push("");
  lines.push("> AI-assisted development guidance for this repository");
  lines.push("");

  // Project Overview
  lines.push("## Project Overview");
  lines.push("");
  lines.push(generateProjectDescription(profile, tags));
  lines.push("");

  // Tech Stack
  lines.push("## Tech Stack");
  lines.push("");
  if (profile.languages.length > 0) {
    lines.push(`- **Languages:** ${profile.languages.join(", ")}`);
  }
  if (profile.frameworkHints.length > 0) {
    lines.push(`- **Frameworks:** ${profile.frameworkHints.join(", ")}`);
  }
  if (profile.databaseHints.length > 0) {
    lines.push(`- **Database/ORM:** ${profile.databaseHints.join(", ")}`);
  }
  if (profile.testingHints.length > 0) {
    lines.push(`- **Testing:** ${profile.testingHints.join(", ")}`);
  }
  if (profile.platformHints.length > 0) {
    lines.push(`- **Platform:** ${profile.platformHints.join(", ")}`);
  }
  lines.push("");

  // Project Structure
  lines.push("## Project Structure");
  lines.push("");
  lines.push("```");
  if (profile.directoryStructure.hasMonorepo) {
    if (profile.directoryStructure.hasApps) {
      lines.push("apps/           # Application packages");
    }
    if (profile.directoryStructure.hasPackages) {
      lines.push("packages/       # Shared packages");
    }
  } else {
    if (profile.directoryStructure.hasSrc) {
      lines.push("src/            # Source code");
    }
  }
  lines.push("```");
  lines.push("");

  // Development Guidelines
  lines.push("## Development Guidelines");
  lines.push("");
  lines.push(generateGuidelines(profile, tags));
  lines.push("");

  // Testing
  if (profile.testingHints.length > 0) {
    lines.push("## Testing");
    lines.push("");
    lines.push(generateTestingSection(profile));
    lines.push("");
  }

  // Commands
  lines.push("## Commands");
  lines.push("");
  lines.push(generateCommandsSection(profile));
  lines.push("");

  // Environment Variables
  const envVars = collectEnvVars(selections);
  if (envVars.length > 0) {
    lines.push("## Environment Variables");
    lines.push("");
    lines.push("The following environment variables may be required:");
    lines.push("");
    for (const envVar of envVars) {
      lines.push(`- \`${envVar}\``);
    }
    lines.push("");
    lines.push("Copy `.env.example` to `.env` and fill in the values.");
    lines.push("");
  }

  // MCP Servers
  if (selections.mcp.length > 0) {
    lines.push("## MCP Servers");
    lines.push("");
    lines.push("This project is configured to use the following MCP servers:");
    lines.push("");
    for (const mcp of selections.mcp) {
      lines.push(`- **${mcp.entry.key}**: ${mcp.entry.notes || "No description"}`);
    }
    lines.push("");
    lines.push("> **Note:** Review third-party MCP servers before enabling them in your environment.");
    lines.push("");
  }

  // Subagents
  if (selections.subagents.length > 0) {
    lines.push("## Available Subagents");
    lines.push("");
    lines.push("The following specialized subagents are available in `.claude/agents/`:");
    lines.push("");
    for (const subagent of selections.subagents) {
      lines.push(`- **${subagent.entry.name}**: ${subagent.entry.description || "Specialized assistant"}`);
    }
    lines.push("");
  }

  // Footer
  lines.push("---");
  lines.push("");
  lines.push("*Generated by [agents-init](https://github.com/Paldom/agents-init)*");

  return lines.join("\n");
}

/**
 * Generate project description based on profile
 */
function generateProjectDescription(
  profile: RepoProfile,
  tags: TaggingResult
): string {
  const parts: string[] = [];

  // Determine project type
  if (tags.tags.some((t) => t.tag === "full-stack")) {
    parts.push("A full-stack");
  } else if (tags.tags.some((t) => t.tag === "frontend")) {
    parts.push("A frontend");
  } else if (tags.tags.some((t) => t.tag === "backend")) {
    parts.push("A backend");
  } else {
    parts.push("A");
  }

  // Add framework
  const mainFramework =
    profile.frameworkHints.find((f) =>
      ["next", "nuxt", "remix", "astro", "sveltekit"].includes(f)
    ) ||
    profile.frameworkHints.find((f) =>
      ["react", "vue", "svelte", "angular"].includes(f)
    ) ||
    profile.frameworkHints[0];

  if (mainFramework) {
    parts.push(`${mainFramework}`);
  }

  // Add language
  const mainLang =
    profile.languages.find((l) => l === "typescript") ||
    profile.languages.find((l) => l === "javascript") ||
    profile.languages[0];

  if (mainLang) {
    parts.push(`${mainLang}`);
  }

  parts.push("project");

  // Add monorepo note
  if (profile.directoryStructure.hasMonorepo) {
    parts.push("using a monorepo structure");
  }

  return parts.join(" ") + ".";
}

/**
 * Generate development guidelines
 */
function generateGuidelines(profile: RepoProfile, tags: TaggingResult): string {
  const guidelines: string[] = [];

  // TypeScript guidelines
  if (profile.languages.includes("typescript")) {
    guidelines.push("- Use TypeScript with strict mode enabled");
    guidelines.push("- Prefer explicit types over `any`");
  }

  // React guidelines
  if (profile.frameworkHints.includes("react")) {
    guidelines.push("- Use functional components with hooks");
    guidelines.push("- Keep components small and focused");
  }

  // Testing guidelines
  if (profile.testingHints.length > 0) {
    guidelines.push("- Write tests for new features and bug fixes");
    guidelines.push("- Maintain test coverage for critical paths");
  }

  // Code quality
  if (profile.devDependencies.some((d) => d.includes("eslint"))) {
    guidelines.push("- Run linter before committing");
  }
  if (profile.devDependencies.some((d) => d.includes("prettier"))) {
    guidelines.push("- Format code with Prettier");
  }

  // Default guidelines
  if (guidelines.length === 0) {
    guidelines.push("- Follow existing code patterns and conventions");
    guidelines.push("- Write clear, self-documenting code");
    guidelines.push("- Add comments for complex logic");
  }

  return guidelines.join("\n");
}

/**
 * Generate testing section
 */
function generateTestingSection(profile: RepoProfile): string {
  const lines: string[] = [];

  if (profile.testingHints.includes("vitest")) {
    lines.push("Run tests with Vitest:");
    lines.push("");
    lines.push("```bash");
    lines.push("npm run test");
    lines.push("```");
  } else if (profile.testingHints.includes("jest")) {
    lines.push("Run tests with Jest:");
    lines.push("");
    lines.push("```bash");
    lines.push("npm test");
    lines.push("```");
  } else if (profile.testingHints.includes("pytest")) {
    lines.push("Run tests with pytest:");
    lines.push("");
    lines.push("```bash");
    lines.push("pytest");
    lines.push("```");
  }

  if (profile.testingHints.includes("playwright")) {
    lines.push("");
    lines.push("Run E2E tests with Playwright:");
    lines.push("");
    lines.push("```bash");
    lines.push("npx playwright test");
    lines.push("```");
  } else if (profile.testingHints.includes("cypress")) {
    lines.push("");
    lines.push("Run E2E tests with Cypress:");
    lines.push("");
    lines.push("```bash");
    lines.push("npx cypress run");
    lines.push("```");
  }

  return lines.join("\n");
}

/**
 * Generate commands section
 */
function generateCommandsSection(profile: RepoProfile): string {
  const pm = profile.packageManagers[0] || "npm";
  const run = pm === "npm" ? "npm run" : pm;

  const lines: string[] = [];
  lines.push("```bash");
  lines.push(`# Install dependencies`);
  lines.push(`${pm} install`);
  lines.push("");
  lines.push(`# Start development server`);
  lines.push(`${run} dev`);
  lines.push("");
  lines.push(`# Build for production`);
  lines.push(`${run} build`);

  if (profile.testingHints.length > 0) {
    lines.push("");
    lines.push(`# Run tests`);
    lines.push(`${run} test`);
  }

  if (profile.devDependencies.some((d) => d.includes("eslint"))) {
    lines.push("");
    lines.push(`# Lint code`);
    lines.push(`${run} lint`);
  }

  lines.push("```");

  return lines.join("\n");
}

/**
 * Collect required environment variables from selections
 */
function collectEnvVars(selections: SelectedItems): string[] {
  const envVars = new Set<string>();

  for (const mcp of selections.mcp) {
    for (const envVar of mcp.entry.requiredEnv || []) {
      envVars.add(envVar);
    }
  }

  return Array.from(envVars).sort();
}
