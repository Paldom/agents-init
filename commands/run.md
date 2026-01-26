---
description: "Run agents-init to scaffold AI configuration"
---

# Run agents-init

Execute agents-init to generate AI-ready configuration for this repository.

## Steps

1. **Recommend dry-run first:**
   - If the user hasn't run `/agents-init:analyze` recently, suggest running it first to preview changes
   - If user explicitly asked to run, proceed with applying changes

2. **Determine repository root** using `git rev-parse --show-toplevel` (fallback to current directory)

3. **Show pre-execution status:**
   - Run `git status --porcelain` to show current state

4. **Execute agents-init:**
   ```bash
   npx -y agents-init@latest --no-interactive $ARGUMENTS
   ```
   - If user includes `--dry-run` in `$ARGUMENTS`, respect it but note it won't apply changes

5. **Show post-execution status:**
   - Run `git status --porcelain` to show what changed
   - List generated artifacts that exist:
     - `AGENTS.md`
     - `CLAUDE.md`
     - `.mcp.json`
     - `.env.example.mcp`
     - `.claude/commands/agents-init.md`
     - `.claude/agents/*.md`

6. **Recommend next steps:**
   - Review the generated files and diffs
   - Copy `.env.example.mcp` to `.env` and add API keys if needed
   - Run any project tests to verify nothing broke
   - Commit the changes when satisfied

## Options

| Flag | Description |
|------|-------------|
| `--force` | Overwrite existing files (backups created by default) |
| `--no-skills` | Skip skills installation |
| `--no-mcp` | Skip MCP configuration |
| `--no-subagents` | Skip subagent installation |
| `--verbose` | Show detailed output |
