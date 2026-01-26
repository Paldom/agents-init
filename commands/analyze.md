---
description: "Preview agents-init changes without applying them"
---

# Analyze Repository with agents-init

Run agents-init in dry-run mode to preview what would be generated.

## Steps

1. **Determine repository root** using `git rev-parse --show-toplevel` (fallback to current directory)

2. **Show current status:**
   - Run `pwd` to show working directory
   - Run `git status --porcelain` to check for uncommitted changes (warn if dirty but continue)

3. **Run dry-run analysis:**
   ```bash
   npx -y agents-init@latest --dry-run $ARGUMENTS
   ```

4. **Summarize the results:**
   - List files that would be created/updated
   - Highlight key artifacts: `AGENTS.md`, `CLAUDE.md`, `.mcp.json`, `.claude/commands/agents-init.md`
   - Note any MCP servers or subagents that would be configured

5. **Next steps:**
   - If the user is happy with the preview, recommend running `/agents-init:run` to apply changes
   - Do NOT automatically apply changes

## Notes

- This is a safe, read-only operation
- No files will be modified
- A report file is written to `.claude/agents-init.report.json`
