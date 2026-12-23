#!/usr/bin/env node

import { createRequire } from "node:module";
import { createInterface } from "node:readline/promises";
import { styleText } from "node:util";
import { Command } from "commander";
import { applyPlan, createPlan, type Plan } from "./plan.js";
import type { Change } from "./types.js";

const { version } = createRequire(import.meta.url)("../package.json") as { version: string };

const COLORS = {
  create: "green",
  install: "green",
  update: "yellow",
  replace: "yellow",
  keep: "gray",
  fail: "red",
} as const;

function printChanges(changes: Change[]): void {
  for (const { action, target, note } of changes) {
    const label = styleText(COLORS[action], action.padEnd(8));
    console.log(`  ${label}${target}${note ? styleText("gray", `  ${note}`) : ""}`);
  }
}

function printPlan({ tags, useClaude, options, selections, changes }: Plan): void {
  console.log(`Detected: ${tags.primary.join(", ") || "nothing specific"}`);
  if (selections.mcp.length > 0) {
    console.log("\nMCP servers:");
    for (const { entry } of selections.mcp) {
      const { server } = entry;
      const origin = "url" in server ? server.url : [server.command, ...(server.args ?? [])].join(" ");
      console.log(`  ${entry.key.padEnd(15)} ${styleText("gray", origin)}`);
    }
  }
  console.log("\nChanges:");
  printChanges(changes);
  if (useClaude && changes.some((c) => c.target === "AGENTS.md" && c.action !== "keep")) {
    console.log(styleText("gray", "\nAGENTS.md is written with your Claude Code login (--no-claude for a template)."));
  } else if (!useClaude && !options.noClaude) {
    console.log(styleText("gray", "\nClaude CLI not found: AGENTS.md comes from a template."));
  }
}

async function confirm(question: string): Promise<boolean> {
  const prompt = createInterface({ input: process.stdin, output: process.stdout });
  try {
    return /^y(es)?$/i.test((await prompt.question(question)).trim());
  } finally {
    prompt.close();
  }
}

interface CliFlags {
  dryRun: boolean;
  interactive: boolean;
  claude: boolean;
  agentsMd: boolean;
  skills: boolean;
  mcp: boolean;
  subagents: boolean;
  force: boolean;
  telemetry: boolean;
  verbose: boolean;
}

async function run(root: string | undefined, flags: CliFlags): Promise<void> {
  console.log(`agents-init v${version}\n`);

  const plan = await createPlan({
    root,
    noClaude: !flags.claude,
    noAgentsMd: !flags.agentsMd,
    noSkills: !flags.skills,
    noMcp: !flags.mcp,
    noSubagents: !flags.subagents,
    force: flags.force,
    telemetry: flags.telemetry,
    verbose: flags.verbose,
  });
  printPlan(plan);

  if (flags.dryRun) {
    console.log("\nDry run: nothing was written.");
    return;
  }

  if (flags.interactive && process.stdin.isTTY && process.stdout.isTTY) {
    if (!(await confirm("\nApply these changes? [y/N] "))) {
      console.log("Nothing was written.");
      return;
    }
  }

  console.log("\nApplying. Skills and AGENTS.md can take a few minutes...");
  const changes = await applyPlan(plan);
  const failed = changes.filter((c) => c.action === "fail");
  const kept = changes.filter((c) => c.action === "keep");
  console.log(`Done: ${changes.length - failed.length - kept.length} changes, ${kept.length} kept, ${failed.length} failed.`);
  if (failed.length > 0) {
    printChanges(failed);
    console.log("Run the command again to retry what failed.");
    process.exitCode = 1;
  }

  console.log("\nNext:");
  console.log("  1. Read the diff. Skills and agents are third-party instructions.");
  console.log("  2. Export the variables listed in .env.example.mcp, if there are any.");
  console.log("  3. Start claude here, approve the MCP servers you want, and sign in with /mcp.");
}

await new Command()
  .name("agents-init")
  .description("Set up a repository for AI coding agents: AGENTS.md, MCP servers, subagents and skills")
  .version(version)
  .argument("[root]", "Target directory (defaults to current directory)")
  .option("--dry-run", "Show what would change without writing anything", false)
  .option("--no-interactive", "Apply without asking (for CI)")
  .option("--no-claude", "Do not call the Claude CLI, use templates only")
  .option("--no-agents-md", "Skip AGENTS.md and CLAUDE.md")
  .option("--no-skills", "Skip skills installation")
  .option("--no-mcp", "Skip MCP configuration")
  .option("--no-subagents", "Skip subagent installation")
  .option("--force", "Back up and replace files that already exist", false)
  .option("--telemetry", "Allow telemetry of the skills CLI (off by default)", false)
  .option("-v, --verbose", "Verbose logging", false)
  .action(run)
  .parseAsync()
  .catch((error: unknown) => {
    console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  });
