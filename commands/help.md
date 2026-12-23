---
description: "Show agents-init usage and examples"
---

# agents-init help

Show the user this overview.

agents-init looks at a repository and sets up what fits it:

- **AGENTS.md**, and a CLAUDE.md that imports it
- **.mcp.json** with MCP servers for products the repository uses
- **Subagents** in `.claude/agents/`
- **Skills** in `.claude/skills/`

Files that already exist are kept.

| Command | Effect |
|---------|--------|
| `/agents-init:analyze` | Preview, writes nothing |
| `/agents-init:run` | Preview, ask, then apply |
| `/agents-init:run --no-skills` | The same, without skills |

The same from a terminal:

```bash
npx agents-init@latest --dry-run   # preview
npx agents-init@latest             # asks before it writes
```

More: https://github.com/Paldom/agents-init
