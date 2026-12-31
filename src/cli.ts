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

const gray = (text: string) => styleText("gray", text);

function printChanges(changes: Change[]): void {
  for (const { action, target, note } of changes) {
    console.log(`  ${styleText(COLORS[action], action.padEnd(8))}${target}${note ? gray(`  ${note}`) : ""}`);
  }
}

function printPlan({ mcp, skills, changes, notes }: Plan): void {
  const suggestions = [
    ...mcp.map(({ entry, because }) => {
      const { server } = entry;
      const origin = "url" in server ? server.url : [server.command, ...(server.args ?? [])].join(" ");
      return ["MCP", entry.key, because, origin];
    }),
    ...skills.map(({ entry, because }) => [
      "skill",
      entry.skill,
      because,
      `https://github.com/${entry.repo}/tree/${entry.ref.slice(0, 10)}/${entry.path}`,
    ]),
  ];
  if (suggestions.length === 0) {
    console.log("No MCP server or skill in the catalog fits this repository.");
  }
  for (const [kind, name, because, origin] of suggestions) {
    console.log(`${kind.padEnd(6)}${name}, because of ${because}\n      ${gray(origin)}`);
  }
  console.log("\nChanges:");
  printChanges(changes);
  for (const note of notes) console.log(styleText("yellow", `\n${note}`));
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
  force: boolean;
  telemetry: boolean;
}

async function run(root: string | undefined, flags: CliFlags): Promise<void> {
  console.log(`agents-init v${version}\n`);

  const plan = await createPlan({
    root,
    claude: flags.claude,
    noAgentsMd: !flags.agentsMd,
    noSkills: !flags.skills,
    noMcp: !flags.mcp,
    force: flags.force,
    telemetry: flags.telemetry,
  });
  printPlan(plan);

  if (flags.dryRun) {
    if (plan.changes.some((c) => c.action === "fail")) process.exitCode = 1;
    console.log("\nDry run: nothing was written.");
    return;
  }

  if (flags.interactive) {
    if (!process.stdin.isTTY || !process.stdout.isTTY) {
      console.error("\nNothing was written, because there is no terminal to ask in. Use --no-interactive to apply.");
      process.exitCode = 1;
      return;
    }
    if (!(await confirm("\nApply these changes? [y/N] "))) {
      console.log("Nothing was written.");
      return;
    }
  }

  console.log("\nApplying. Skills can take a few minutes...");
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
  console.log("  1. Read the diff. Skills are instructions that your agent follows.");
  console.log("  2. Export the variables listed in .env.example.mcp, if there are any.");
  console.log("  3. Start claude here, approve the MCP servers you want, and sign in with /mcp.");
}

await new Command()
  .name("agents-init")
  .description("Set up a repository for AI coding agents: AGENTS.md, MCP servers and skills")
  .version(version)
  .argument("[root]", "Target directory (defaults to current directory)")
  .option("--dry-run", "Show what would change without writing anything", false)
  .option("--no-interactive", "Apply without asking (for CI)")
  .option("--claude", "Let the Claude CLI write AGENTS.md, with your login", false)
  .option("--no-agents-md", "Skip AGENTS.md and CLAUDE.md")
  .option("--no-skills", "Skip skills installation")
  .option("--no-mcp", "Skip MCP configuration")
  .option("--force", "Back up and replace files that already exist", false)
  .option("--telemetry", "Allow telemetry of the skills CLI (off by default)", false)
  .action(run)
  .parseAsync()
  .catch((error: unknown) => {
    console.error(`Error: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 1;
  });
