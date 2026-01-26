#!/usr/bin/env node

import { Command } from "commander";
import chalk from "chalk";
import ora from "ora";
import { resolve, join } from "node:path";
import { existsSync, writeFileSync } from "node:fs";

import { analyzeRepo } from "./analyzer/index.js";
import { tagRepo, isClaudeAvailable } from "./tagger/index.js";
import { selectItems, explainSelection } from "./selector/index.js";
import { getCombinedCatalog } from "./catalog/index.js";
import {
  generateDocs,
  generateMcpConfig,
  generateSubagents,
  generateScaffoldCommand,
  generateEnvExample,
  getConfiguredMcpServers,
  getExistingAgents,
} from "./generators/index.js";
import { runCommand, commandExists } from "./utils.js";
import type { CliOptions, Report } from "./types.js";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { version: VERSION } = require("../package.json");

/**
 * Exit codes for CLI
 * Following common conventions:
 * - 0: Success
 * - 1: General failure
 * - 2: Missing prerequisites (git, node, etc.)
 * - 3: Claude CLI failure (not installed or invocation failed)
 */
export const EXIT_CODES = {
  SUCCESS: 0,
  GENERAL_FAILURE: 1,
  MISSING_PREREQUISITES: 2,
  CLAUDE_FAILURE: 3,
} as const;

const program = new Command();

program
  .name("agents-init")
  .description("Initialize agent docs + tag-driven skills/MCP/subagents in one shot")
  .version(VERSION)
  .argument("[root]", "Target directory (defaults to current directory)")
  .option("--dry-run", "Preview changes without writing anything", false)
  .option("--no-interactive", "Non-interactive mode (for CI/CD)")
  .option("--no-claude", "Skip Claude-powered generation, use templates only")
  .option("--no-agents-md", "Skip AGENTS.md generation")
  .option("--no-skills", "Skip skills installation")
  .option("--no-mcp", "Skip MCP configuration")
  .option("--no-subagents", "Skip subagent installation")
  .option("--force", "Overwrite existing files", false)
  .option("--catalog <path>", "Path to custom catalog file")
  .option("--telemetry", "Allow skills CLI telemetry (default off)", false)
  .option("-v, --verbose", "Verbose logging", false)
  .action(run);

async function run(
  rootArg: string | undefined,
  options: {
    interactive: boolean;
    claude: boolean;
    agentsMd: boolean;
    skills: boolean;
    mcp: boolean;
    subagents: boolean;
    force: boolean;
    dryRun: boolean;
    catalog?: string;
    telemetry: boolean;
    verbose: boolean;
  }
) {
  const root = resolve(rootArg || process.cwd());

  const cliOptions: CliOptions = {
    root,
    noClaude: !options.claude,
    noAgentsMd: !options.agentsMd,
    noSkills: !options.skills,
    noMcp: !options.mcp,
    noSubagents: !options.subagents,
    force: options.force,
    dryRun: options.dryRun,
    catalog: options.catalog,
    telemetry: options.telemetry,
    verbose: options.verbose,
    noInteractive: !options.interactive,
  };

  console.log();
  console.log(chalk.bold.cyan("  agents-init") + chalk.gray(` v${VERSION}`));
  console.log(chalk.gray(`  Initialize AI-ready configuration for your repository`));
  console.log();

  // Validate root directory
  if (!existsSync(root)) {
    console.error(chalk.red(`Error: Directory not found: ${root}`));
    process.exit(EXIT_CODES.GENERAL_FAILURE);
  }

  // Check if package.json exists (optional but recommended)
  if (!existsSync(join(root, "package.json"))) {
    console.log(
      chalk.yellow("  ⚠ No package.json found. Some features may be limited.")
    );
    console.log();
  }

  // Check Claude availability if needed
  let useClaude = !cliOptions.noClaude;
  if (useClaude) {
    const claudeAvailable = await isClaudeAvailable();
    if (!claudeAvailable) {
      console.log(
        chalk.yellow("  ⚠ Claude CLI not found. Using deterministic templates only.")
      );
      console.log(
        chalk.gray("    Install Claude Code for enhanced generation: https://claude.ai/code")
      );
      console.log();
      useClaude = false;
    }
  }

  // Step 1: Analyze repository
  const analyzeSpinner = ora("Analyzing repository...").start();
  let profile;
  try {
    profile = await analyzeRepo({
      root,
      verbose: cliOptions.verbose,
    });
    analyzeSpinner.succeed(
      `Analyzed repository (${profile.files.length} files, ${profile.languages.length} languages)`
    );
  } catch (error) {
    analyzeSpinner.fail("Failed to analyze repository");
    if (cliOptions.verbose) {
      console.error(error);
    }
    process.exit(EXIT_CODES.GENERAL_FAILURE);
  }

  // Step 2: Tag repository
  const tagSpinner = ora("Detecting technologies...").start();
  let tags;
  try {
    tags = await tagRepo({
      profile,
      useClaude,
      verbose: cliOptions.verbose,
    });
    tagSpinner.succeed(
      `Detected ${tags.tags.length} tags (primary: ${tags.primary.join(", ") || "none"})`
    );
  } catch (error) {
    tagSpinner.fail("Failed to detect technologies");
    if (cliOptions.verbose) {
      console.error(error);
    }
    process.exit(EXIT_CODES.GENERAL_FAILURE);
  }

  // Step 3: Select items from catalog
  const catalog = getCombinedCatalog();
  const selections = selectItems({
    tags,
    catalog,
    maxSkills: 8,
    maxMcp: 8,
    maxSubagents: 10,
    minScore: 0.4,
  });

  // Display selections summary
  console.log();
  console.log(chalk.bold("  Selection Summary"));
  console.log(chalk.gray("  ─────────────────"));

  if (selections.skills.length > 0) {
    console.log(
      chalk.cyan(`  Skills (${selections.skills.length}):`),
      selections.skills.map((s) => s.entry.id).join(", ")
    );
  }

  if (selections.mcp.length > 0) {
    console.log(
      chalk.cyan(`  MCP Servers (${selections.mcp.length}):`),
      selections.mcp.map((m) => m.entry.key).join(", ")
    );
  }

  if (selections.subagents.length > 0) {
    console.log(
      chalk.cyan(`  Subagents (${selections.subagents.length}):`),
      selections.subagents.map((s) => s.entry.name).join(", ")
    );
  }

  console.log();

  // Dry run mode - just show plan
  if (cliOptions.dryRun) {
    console.log(chalk.bold.yellow("  Dry Run Mode - No changes will be made"));
    console.log();

    if (!cliOptions.noAgentsMd) {
      console.log(chalk.gray("  Would create:"));
      console.log(chalk.white("    • AGENTS.md"));
      console.log(chalk.white("    • CLAUDE.md (→ @AGENTS.md)"));
    }

    if (!cliOptions.noMcp && selections.mcp.length > 0) {
      console.log(chalk.white("    • .mcp.json"));
      console.log(chalk.white("    • .env.example.mcp"));
    }

    if (!cliOptions.noSubagents && selections.subagents.length > 0) {
      console.log(chalk.white("    • .claude/agents/*.md"));
    }

    console.log(chalk.white("    • .claude/commands/agents-init.md"));

    if (!cliOptions.noSkills && selections.skills.length > 0) {
      console.log(chalk.gray("  Would install skills:"));
      for (const skill of selections.skills) {
        console.log(chalk.white(`    • ${skill.entry.repo}`));
      }
    }

    // Write report file
    const report: Report = {
      timestamp: new Date().toISOString(),
      profile,
      tags,
      selections,
      plan: {
        filesToCreate: [],
        filesToModify: [],
        commandsToRun: [],
        skills: selections.skills,
        mcp: selections.mcp,
        subagents: selections.subagents,
        tags,
        profile,
      },
    };

    const reportPath = join(root, ".claude", "agents-init.report.json");
    try {
      const { ensureDir } = await import("./utils.js");
      ensureDir(join(root, ".claude"));
      writeFileSync(reportPath, JSON.stringify(report, null, 2));
      console.log();
      console.log(chalk.gray(`  Report written to: ${reportPath}`));
    } catch {
      // Ignore report write errors
    }

    console.log();
    console.log(chalk.gray("  Run without --dry-run to apply changes"));
    return;
  }

  // Step 4: Generate AGENTS.md and CLAUDE.md
  if (!cliOptions.noAgentsMd) {
    const docsSpinner = ora("Generating AGENTS.md...").start();
    try {
      const docsResult = await generateDocs({
        root,
        profile,
        tags,
        selections,
        useClaude,
        force: cliOptions.force,
        dryRun: false,
        verbose: cliOptions.verbose,
      });
      docsSpinner.succeed("Generated AGENTS.md and CLAUDE.md");

      if (docsResult.backupPaths.length > 0) {
        console.log(
          chalk.gray(`    Backups: ${docsResult.backupPaths.join(", ")}`)
        );
      }
    } catch (error) {
      docsSpinner.fail("Failed to generate docs");
      if (cliOptions.verbose) {
        console.error(error);
      }
    }
  }

  // Step 5: Generate .mcp.json
  if (!cliOptions.noMcp && selections.mcp.length > 0) {
    const mcpSpinner = ora("Configuring MCP servers...").start();
    try {
      const mcpResult = await generateMcpConfig({
        root,
        selections: selections.mcp,
        force: cliOptions.force,
        dryRun: false,
        verbose: cliOptions.verbose,
      });
      mcpSpinner.succeed(
        `Configured ${mcpResult.addedServers.length} MCP servers`
      );

      if (mcpResult.skippedServers.length > 0) {
        console.log(
          chalk.gray(`    Skipped (already configured): ${mcpResult.skippedServers.join(", ")}`)
        );
      }
    } catch (error) {
      mcpSpinner.fail("Failed to configure MCP servers");
      if (cliOptions.verbose) {
        console.error(error);
      }
    }

    // Step 5b: Generate .env.example.mcp
    try {
      const envResult = await generateEnvExample({
        root,
        dryRun: false,
        verbose: cliOptions.verbose,
      });
      if (envResult.envVars.length > 0) {
        console.log(
          chalk.gray(`    Created .env.example.mcp (${envResult.envVars.length} env vars)`)
        );
      }
    } catch (error) {
      if (cliOptions.verbose) {
        console.error("Failed to generate .env.example.mcp:", error);
      }
    }
  }

  // Step 6: Generate subagents
  if (!cliOptions.noSubagents && selections.subagents.length > 0) {
    const subagentsSpinner = ora("Installing subagents...").start();
    try {
      const subagentsResult = await generateSubagents({
        root,
        selections: selections.subagents,
        force: cliOptions.force,
        dryRun: false,
        verbose: cliOptions.verbose,
      });
      subagentsSpinner.succeed(
        `Installed ${subagentsResult.installedAgents.length} subagents`
      );

      if (subagentsResult.skippedAgents.length > 0) {
        console.log(
          chalk.gray(`    Skipped (already exist): ${subagentsResult.skippedAgents.join(", ")}`)
        );
      }
    } catch (error) {
      subagentsSpinner.fail("Failed to install subagents");
      if (cliOptions.verbose) {
        console.error(error);
      }
    }
  }

  // Step 7: Generate slash command
  const commandSpinner = ora("Creating /agents-init command...").start();
  try {
    await generateScaffoldCommand({
      root,
      force: cliOptions.force,
      dryRun: false,
      verbose: cliOptions.verbose,
    });
    commandSpinner.succeed("Created /agents-init slash command");
  } catch (error) {
    commandSpinner.fail("Failed to create slash command");
    if (cliOptions.verbose) {
      console.error(error);
    }
  }

  // Step 8: Install skills
  if (!cliOptions.noSkills && selections.skills.length > 0) {
    console.log();
    console.log(chalk.bold("  Installing Skills"));
    console.log(chalk.gray("  ─────────────────"));

    for (const skill of selections.skills) {
      const skillSpinner = ora(`Installing ${skill.entry.repo}...`).start();
      try {
        const env = cliOptions.telemetry ? {} : { SKILLS_NO_TELEMETRY: "1" };
        const { exitCode, stderr } = await runCommand(
          "npx",
          ["-y", "add-skill", skill.entry.repo, "--skill", skill.entry.skill, "-a", "claude-code", "-y"],
          { cwd: root, env, timeout: 60000 }
        );

        if (exitCode === 0) {
          skillSpinner.succeed(`Installed ${skill.entry.repo}`);
        } else {
          skillSpinner.warn(`Could not install ${skill.entry.repo}`);
          if (cliOptions.verbose && stderr) {
            console.log(chalk.gray(`    ${stderr}`));
          }
        }
      } catch (error) {
        skillSpinner.fail(`Failed to install ${skill.entry.repo}`);
        if (cliOptions.verbose) {
          console.error(error);
        }
      }
    }
  }

  // Done!
  console.log();
  console.log(chalk.bold.green("  ✓ Done!"));
  console.log();
  console.log(chalk.gray("  Next steps:"));
  console.log(chalk.yellow("    1. Copy .env.example.mcp to .env and add your API keys"));
  console.log(chalk.white("    2. Review AGENTS.md and customize as needed"));
  console.log(chalk.white("    3. Review .mcp.json and enable servers you need"));
  console.log(chalk.white("    4. Run /agents-init in Claude Code to update configuration"));
  console.log();
}

program.parse();
