---
description: "Set up this repository for AI coding agents with agents-init"
disable-model-invocation: true
---

# Run agents-init

1. Go to the repository root (`git rev-parse --show-toplevel`, or the current directory)
   and run `git status --short`. If there are uncommitted changes, tell the user that
   the new files will mix with them.

2. Run a preview with the same options, show it, and wait for a clear yes. Do this also when
   there was a preview before, because the options can differ:

   ```bash
   npx -y agents-init@2 --dry-run $ARGUMENTS
   ```

3. Apply. Installing skills can take a few minutes, so allow a 10 minute timeout:

   ```bash
   npx -y agents-init@2 --no-interactive $ARGUMENTS
   ```

4. Run `git status --short` again and report:
   - what was created, updated and kept
   - every line marked `fail`, with its reason

5. Tell the user what is left for them:
   - read the diff before committing; skills are third-party instructions
   - export the variables named in `.env.example.mcp` in the shell that starts Claude Code,
     which does not read `.env`
   - restart Claude Code, approve the MCP servers they want, and sign in with `/mcp`

## Options

| Flag | Effect |
|------|--------|
| `--no-agents-md` | Leave out AGENTS.md and CLAUDE.md |
| `--no-mcp` | Leave out `.mcp.json` |
| `--no-skills` | Leave out skills |
| `--claude` | Let the Claude CLI write AGENTS.md instead of using a template |
| `--force` | Back up and replace files that already exist. Only when the user asks for it |
