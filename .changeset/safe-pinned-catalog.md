---
"agents-init": major
---

Safer and pinned: no more guessed packages, no more overwritten files

**Security**

- MCP servers come from a checked catalog of 34 vendor servers. Before, the tool searched a registry endpoint that no longer exists and then guessed a package name: 104 of 113 servers pointed to npm packages that do not exist, and 6 more to deprecated ones. If you used 1.x, check the `@modelcontextprotocol/server-*` and `@anthropic/*` entries it left in your `.mcp.json` and remove those you do not recognise.
- Packages, Docker images, skills and subagents are pinned to an exact version or commit.
- `--dry-run` writes nothing. It used to write `.claude/agents-init.report.json`, which contained your whole `.mcp.json`, secrets included. Delete that file if you have it.
- The telemetry opt-out works again. The skills CLI had stopped reading the variable that was set.
- Offensive security skills and a skill that turns off permission checks are no longer in the catalog.

**Breaking**

- Existing files are kept. AGENTS.md is only replaced with `--force`, CLAUDE.md only gets an `@AGENTS.md` line, `.mcp.json` is merged, and a `.mcp.json` that cannot be parsed is left alone.
- `--force` keeps a backup, in `.agents-init-backup/`, which git ignores.
- The command asks before it writes when it runs in a terminal. Use `--no-interactive` to skip the question.
- It exits with 1 when a step failed.
- Node.js 22.20 or newer is required.
- `--catalog` is gone. It never had an effect.
- API: `agentsInit()` returns `changes` instead of `files`, `backups` and `skillsInstalled`. `resolveMcpServer` and `clearRegistryCache` are gone. `createPlan` and `applyPlan` are new.

**Fixed**

- Something is only selected when the repository uses it. A plain Express app used to get MySQL, SQLite and MongoDB servers and a blockchain developer.
- Subagents are the real definitions from VoltAgent's collection. Before, they were placeholder texts.
- AGENTS.md lists only scripts that exist in package.json, and no npm commands for projects without one.
- Technology detection with the Claude CLI works. Its answer was never parsed.
- Skills are installed in one call instead of one clone per skill, which ran into the timeout.
- The `/scaffold` command is no longer written.
- Two runtime dependencies instead of eight.
