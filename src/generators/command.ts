import { existsSync } from "node:fs";
import { join } from "node:path";
import { safeWriteFile, ensureDir, backupFile } from "../utils.js";

/**
 * Options for slash command generation
 */
export interface CommandGeneratorOptions {
  /** Root directory */
  root: string;
  /** Force overwrite */
  force: boolean;
  /** Dry run mode */
  dryRun: boolean;
  /** Verbose logging */
  verbose?: boolean;
}

/**
 * Result of command generation
 */
export interface CommandGeneratorResult {
  commandPath: string;
  commandContent: string;
  backupPath?: string;
}

/**
 * Generate the /agents-init slash command
 */
export async function generateScaffoldCommand(
  options: CommandGeneratorOptions
): Promise<CommandGeneratorResult> {
  const { root, force, dryRun, verbose = false } = options;

  const log = verbose ? console.log.bind(console) : () => {};

  const commandsDir = join(root, ".claude", "commands");
  const commandPath = join(commandsDir, "agents-init.md");
  let backupPath: string | undefined;

  const commandContent = generateCommandContent();

  if (!dryRun) {
    ensureDir(commandsDir);

    // Backup if exists and not forcing
    if (existsSync(commandPath) && !force) {
      backupPath = backupFile(commandPath) || undefined;
    }

    safeWriteFile(commandPath, commandContent);
    log(`Wrote ${commandPath}`);

    // Generate deprecated scaffold.md shim for backwards compatibility
    const deprecatedPath = join(commandsDir, "scaffold.md");
    const deprecatedContent = generateDeprecatedScaffoldContent();
    if (existsSync(deprecatedPath) && !force) {
      backupFile(deprecatedPath);
    }
    safeWriteFile(deprecatedPath, deprecatedContent);
    log(`Wrote ${deprecatedPath} (deprecated alias)`);
  }

  return {
    commandPath,
    commandContent,
    backupPath,
  };
}

/**
 * Generate the content for the agents-init command
 */
function generateCommandContent(): string {
  return `---
description: "Regenerate AGENTS.md + CLAUDE.md wrapper, plus tag-driven skills/MCP/subagents"
allowed-tools: ["Bash", "Read", "Write", "Edit", "Glob", "Grep"]
---

# /agents-init

Regenerate or update the AI-ready configuration for this repository using \`agents-init\`.

## What This Does

This command will:

1. **Analyze** your repository structure, dependencies, and configuration
2. **Detect** applicable tags (languages, frameworks, tools, platforms)
3. **Generate/Update** AGENTS.md with project-specific guidance
4. **Update** CLAUDE.md to reference AGENTS.md
5. **Configure** MCP servers based on detected technologies
6. **Install** relevant subagents in \`.claude/agents/\`

## Usage

### One-Shot (Analyze + Apply)

\`\`\`bash
npx -y agents-init@latest
\`\`\`

### Preview Changes (Dry Run)

\`\`\`bash
npx -y agents-init@latest --dry-run
\`\`\`

### Non-Interactive Mode (CI/CD)

\`\`\`bash
npx -y agents-init@latest --no-interactive
\`\`\`

## Options

| Flag | Description |
|------|-------------|
| \`--dry-run\` | Preview changes without writing anything |
| \`--no-interactive\` | Non-interactive mode (for CI/CD) |
| \`--no-claude\` | Skip Claude-powered generation, use templates only |
| \`--no-agents-md\` | Skip AGENTS.md generation |
| \`--no-skills\` | Skip skills installation |
| \`--no-mcp\` | Skip MCP configuration |
| \`--no-subagents\` | Skip subagent installation |
| \`--force\` | Overwrite existing files |
| \`--verbose\` | Show detailed output |

## Notes

- Existing files are backed up before modification (unless \`--force\` is used)
- Skills telemetry is disabled by default
- Review third-party MCP servers before enabling them
- Run this command whenever you want to update your AI configuration

---

*Powered by [agents-init](https://github.com/Paldom/agents-init)*
`;
}

/**
 * Generate deprecated scaffold.md content that forwards to /agents-init
 */
function generateDeprecatedScaffoldContent(): string {
  return `---
description: "DEPRECATED: Use /agents-init instead"
allowed-tools: ["Bash", "Read", "Write", "Edit", "Glob", "Grep"]
---

# /scaffold (Deprecated)

> **This command has been renamed to \`/agents-init\`.**
> Please use \`/agents-init\` instead.

This is a compatibility shim. The functionality has moved to the \`/agents-init\` command.

## Quick Migration

Instead of \`/scaffold\`, use:

\`\`\`
/agents-init
\`\`\`

Or run the CLI directly:

\`\`\`bash
npx -y agents-init@latest
\`\`\`

---

*Powered by [agents-init](https://github.com/Paldom/agents-init)*
`;
}

/**
 * Generate additional helper commands
 */
export async function generateHelperCommands(
  options: CommandGeneratorOptions
): Promise<CommandGeneratorResult[]> {
  const { root, force, dryRun, verbose = false } = options;

  const log = verbose ? console.log.bind(console) : () => {};

  const commandsDir = join(root, ".claude", "commands");
  const results: CommandGeneratorResult[] = [];

  if (!dryRun) {
    ensureDir(commandsDir);
  }

  // /agents-report command
  const reportPath = join(commandsDir, "agents-report.md");
  const reportContent = generateReportCommand();

  if (!dryRun) {
    if (existsSync(reportPath) && !force) {
      const backup = backupFile(reportPath);
      results.push({
        commandPath: reportPath,
        commandContent: reportContent,
        backupPath: backup || undefined,
      });
    } else {
      safeWriteFile(reportPath, reportContent);
      results.push({
        commandPath: reportPath,
        commandContent: reportContent,
      });
    }
    log(`Wrote ${reportPath}`);
  } else {
    results.push({
      commandPath: reportPath,
      commandContent: reportContent,
    });
  }

  return results;
}

/**
 * Generate the /agents-report command content
 */
function generateReportCommand(): string {
  return `---
description: "Generate a report of the current agents-init configuration"
allowed-tools: ["Read", "Glob"]
---

# /agents-report

Generate a summary report of the current AI configuration in this repository.

## What This Shows

- Detected technologies and tags
- Configured MCP servers
- Installed subagents
- AGENTS.md summary

## Usage

Run this command to see the current state of your AI configuration.

\`\`\`bash
npx -y agents-init@latest --dry-run --verbose
\`\`\`

This will analyze your repository and show what would be generated without making any changes.
`;
}
