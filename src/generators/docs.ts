import { existsSync, lstatSync, realpathSync } from "node:fs";
import { join } from "node:path";
import type { Change, RepoProfile, TaggingResult, SelectedItems } from "../types.js";
import { readFileIfExists, runCommand, safeWriteFile, writeOwned } from "../utils.js";
import { referencedEnvVars } from "./mcp.js";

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
  /** Back up and replace an existing AGENTS.md */
  force: boolean;
  /** Dry run mode */
  dryRun: boolean;
  /** Verbose logging */
  verbose?: boolean;
}

const AGENTS_IMPORT = "@AGENTS.md";

/**
 * Create AGENTS.md, and make CLAUDE.md load it.
 *
 * An existing AGENTS.md is kept unless `force` is set. An existing CLAUDE.md is
 * never replaced: it only gets an import line when it has none.
 */
export async function generateDocs(
  options: DocsGeneratorOptions
): Promise<{ changes: Change[] }> {
  const { root, profile, tags, selections, useClaude, force, dryRun, verbose = false } = options;

  const agentsPath = join(root, "AGENTS.md");
  const claudePath = join(root, "CLAUDE.md");

  let content = "";
  if (!dryRun && (force || !existsSync(agentsPath))) {
    content =
      (useClaude && (await generateAgentsMdWithClaude(root, profile, tags, selections, verbose))) ||
      generateAgentsMdDeterministic(profile, tags, selections);
  }

  // Many repositories link one file to the other. Look before AGENTS.md is written.
  const sameFile =
    existsSync(agentsPath) &&
    existsSync(claudePath) &&
    realpathSync(agentsPath) === realpathSync(claudePath);
  const claudeIsLink = sameFile && lstatSync(claudePath).isSymbolicLink();

  const { action } = writeOwned(agentsPath, content, { force, dryRun });
  const changes: Change[] = [{ action, target: "AGENTS.md" }];

  const claudeMd = readFileIfExists(claudePath);
  if (claudeMd === null) {
    if (!dryRun) safeWriteFile(claudePath, `${AGENTS_IMPORT}\n`);
    changes.push({ action: "create", target: "CLAUDE.md", note: `imports ${AGENTS_IMPORT}` });
  } else if (claudeIsLink || (sameFile && action === "keep") || /(^|\s)@(\.\/)?AGENTS\.md\b/.test(claudeMd)) {
    changes.push({ action: "keep", target: "CLAUDE.md" });
  } else {
    if (!dryRun) safeWriteFile(claudePath, `${AGENTS_IMPORT}\n\n${claudeMd}`);
    changes.push({
      action: "update",
      target: "CLAUDE.md",
      note: `adds ${AGENTS_IMPORT} at the top, keeps the rest`,
    });
  }

  return { changes };
}

/**
 * Generate AGENTS.md content using Claude, or null when that does not work out
 */
async function generateAgentsMdWithClaude(
  root: string,
  profile: RepoProfile,
  tags: TaggingResult,
  selections: SelectedItems,
  verbose: boolean
): Promise<string | null> {
  const prompt = buildAgentsMdPrompt(profile, tags, selections);

  // Read-only tools: the repository may hold text that is not to be trusted
  const { stdout, stderr, exitCode } = await runCommand(
    "claude",
    ["-p", "--tools", "Read,Glob,Grep", "--output-format", "text", prompt],
    { cwd: root, timeout: 5 * 60 * 1000 }
  );

  const content = stdout
    .trim()
    .replace(/^```(?:markdown|md)?\n/, "")
    .replace(/\n```$/, "")
    .trim();

  // A question or an apology is not a document
  if (exitCode !== 0 || !content.startsWith("#")) {
    if (verbose) {
      console.error("Claude did not return a document, using the template:", stderr || content.slice(0, 200));
    }
    return null;
  }

  return `${content}\n`;
}

/**
 * Build prompt for Claude to generate AGENTS.md
 */
function buildAgentsMdPrompt(
  profile: RepoProfile,
  tags: TaggingResult,
  selections: SelectedItems
): string {
  return `Write the AGENTS.md of the repository in the current directory. AI coding agents read it before they work here. Read the README, the manifest files, the CI workflows and a few source files first. State only what you found in the repository.

ANALYSIS SO FAR:
- Languages: ${profile.languages.join(", ") || "not detected"}
- Package managers: ${profile.packageManagers.join(", ") || "not detected"}
- package.json scripts: ${profile.scripts?.join(", ") || "none"}
- Frameworks: ${profile.frameworkHints.join(", ") || "not detected"}
- Databases: ${profile.databaseHints.join(", ") || "not detected"}
- Testing: ${profile.testingHints.join(", ") || "not detected"}
- CI/CD: ${profile.cicdHints.join(", ") || "not detected"}
- Monorepo: ${profile.directoryStructure.hasMonorepo ? "yes" : "no"}
- Primary tags: ${tags.primary.join(", ") || "none"}
- MCP servers in .mcp.json: ${selections.mcp.map((m) => m.entry.key).join(", ") || "none"}

SECTIONS, leaving out any that would be empty:
1. Project overview (1-2 sentences)
2. Project structure (the directories that matter)
3. Commands (install, build, test, lint; only commands that exist)
4. Conventions (what this code base does differently from common defaults)
5. Testing (how to run all tests and a single one)
6. MCP servers (one line each)

Keep it short and specific. Leave out general advice that is true for any project. Output only the Markdown document, starting with "# AGENTS.md".`;
}

/**
 * Generate AGENTS.md content deterministically (without Claude)
 */
function generateAgentsMdDeterministic(
  profile: RepoProfile,
  tags: TaggingResult,
  selections: SelectedItems
): string {
  const sections: [title: string, body: string][] = [
    ["Project Overview", generateProjectDescription(profile, tags)],
    ["Tech Stack", generateTechStack(profile)],
    ["Project Structure", generateStructure(profile)],
    ["Development Guidelines", generateGuidelines(profile)],
    ["Commands", generateCommandsSection(profile)],
    ["MCP Servers", generateMcpSection(selections)],
  ];

  return [
    "# AGENTS.md",
    "Guidance for AI coding agents that work in this repository.",
    ...sections.filter(([, body]) => body).map(([title, body]) => `## ${title}\n\n${body}`),
    "---",
    "*Generated by [agents-init](https://github.com/Paldom/agents-init). Edit it: a new run keeps your version.*",
  ].join("\n\n") + "\n";
}

function generateTechStack(profile: RepoProfile): string {
  const rows: [string, string[]][] = [
    ["Languages", profile.languages],
    ["Frameworks", profile.frameworkHints],
    ["Database/ORM", profile.databaseHints],
    ["Testing", profile.testingHints.filter((hint) => hint !== "testing")],
    ["Platform", profile.platformHints],
  ];
  return rows
    .filter(([, values]) => values.length > 0)
    .map(([label, values]) => `- **${label}:** ${values.join(", ")}`)
    .join("\n");
}

function generateStructure({ directoryStructure: dirs }: RepoProfile): string {
  return [
    dirs.hasApps && "- `apps/`: applications",
    dirs.hasPackages && "- `packages/`: shared packages",
    dirs.hasSrc && "- `src/`: source code",
  ]
    .filter(Boolean)
    .join("\n");
}

function generateMcpSection(selections: SelectedItems): string {
  if (selections.mcp.length === 0) return "";
  const envVars = referencedEnvVars(selections.mcp.map((m) => m.entry.server));
  return [
    "Configured in `.mcp.json`:",
    selections.mcp.map((m) => `- **${m.entry.key}**: ${m.entry.notes}`).join("\n"),
    ...(envVars.length > 0
      ? [`They read these environment variables: ${envVars.map((v) => `\`${v}\``).join(", ")}.`]
      : []),
  ].join("\n\n");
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
function generateGuidelines(profile: RepoProfile): string {
  const guidelines: string[] = [];

  if (profile.languages.includes("typescript")) {
    guidelines.push("- Prefer explicit types over `any`");
  }
  if (profile.frameworkHints.includes("react")) {
    guidelines.push("- Use functional components with hooks");
  }
  if (profile.testingHints.length > 0) {
    guidelines.push("- Write tests for new features and bug fixes");
  }
  if (profile.scripts?.includes("lint")) {
    guidelines.push("- Run the linter before committing");
  }
  if (profile.devDependencies.includes("prettier")) {
    guidelines.push("- Format code with Prettier");
  }
  guidelines.push("- Follow the patterns and conventions of the surrounding code");

  return guidelines.join("\n");
}

/** package.json scripts worth telling an agent about, with a description */
const KNOWN_SCRIPTS: Record<string, string> = {
  dev: "Start the development server",
  start: "Start the application",
  build: "Build",
  test: "Run the tests",
  "test:e2e": "Run the end-to-end tests",
  lint: "Lint",
  typecheck: "Check types",
  format: "Format",
};

/**
 * Generate commands section, from scripts that exist in package.json
 */
function generateCommandsSection(profile: RepoProfile): string {
  if (!profile.scripts) return "";

  const pm = profile.packageManagers[0] || "npm";
  const commands: [string, string][] = [
    ["Install dependencies", `${pm} install`],
    ...Object.entries(KNOWN_SCRIPTS)
      .filter(([script]) => profile.scripts?.includes(script))
      .map(([script, label]): [string, string] => [label, `${pm} run ${script}`]),
  ];

  return `\`\`\`bash\n${commands.map(([label, command]) => `# ${label}\n${command}`).join("\n\n")}\n\`\`\``;
}
