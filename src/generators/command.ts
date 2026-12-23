import { join } from "node:path";
import { writeOwned } from "../utils.js";
import type { Change } from "../types.js";

/**
 * Options for slash command generation
 */
export interface CommandGeneratorOptions {
  /** Root directory */
  root: string;
  /** Back up and replace the command when it exists */
  force: boolean;
  /** Dry run mode */
  dryRun: boolean;
}

/**
 * Generate the /agents-init slash command
 */
export async function generateScaffoldCommand(
  options: CommandGeneratorOptions
): Promise<{ changes: Change[] }> {
  const { root, ...writeOptions } = options;
  const target = ".claude/commands/agents-init.md";
  const { action } = writeOwned(join(root, target), COMMAND, writeOptions);
  return { changes: [{ action, target }] };
}

const COMMAND = `---
description: "Update the agent setup of this repository with agents-init"
disable-model-invocation: true
---

# /agents-init

1. Preview. This writes nothing:

   \`\`\`bash
   npx -y agents-init@latest --dry-run
   \`\`\`

2. Show the user what would change and wait for a clear yes.

3. Apply:

   \`\`\`bash
   npx -y agents-init@latest --no-interactive
   \`\`\`

4. Show \`git status --short\` and list anything reported as failed.

Files that already exist are kept. Add \`--force\` only when the user asks to
regenerate them; the old versions go to \`.agents-init-backup/\`.
Use \`--no-skills\`, \`--no-mcp\`, \`--no-subagents\` or \`--no-agents-md\` to leave a part out.
`;
