---
description: "Show agents-init usage and examples"
---

# agents-init help

Show the user this overview.

agents-init looks at a repository and sets up what fits it:

- **AGENTS.md**, and a CLAUDE.md that imports it
- **.mcp.json** with MCP servers for products the repository uses
- **Skills** in `.claude/skills/`, published by the vendor of a tool the repository uses

Files that already exist are kept.

| Command | Effect |
|---------|--------|
| `/agents-init:analyze` | Preview, writes nothing |
| `/agents-init:run` | Preview, ask, then apply |
| `/agents-init:run --no-skills` | The same, without skills |

The same from a terminal:

```bash
npx agents-init@2 --dry-run   # preview
npx agents-init@2             # asks before it writes
```

More: https://github.com/Paldom/agents-init
