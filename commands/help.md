---
description: "Show agents-init usage and examples"
---

# agents-init Help

**agents-init** bootstraps your repository for AI-assisted development by analyzing your codebase and configuring:

- **AGENTS.md** - Vendor-neutral AI guidance
- **CLAUDE.md** - Claude Code configuration
- **.mcp.json** - MCP server configuration
- **Subagents** - Specialized AI assistants
- **Skills** - Claude Code skills for your stack

## Plugin Commands

| Command | Description |
|---------|-------------|
| `/agents-init:analyze` | Preview changes without applying (dry-run) |
| `/agents-init:run` | Apply changes to your repository |
| `/agents-init:help` | Show this help |

## Examples

```bash
# Preview what would be generated
/agents-init:analyze

# Apply all changes
/agents-init:run

# Apply with verbose output
/agents-init:run --verbose

# Skip skills installation
/agents-init:run --no-skills
```

## CLI Equivalent

You can also run agents-init directly:

```bash
npx -y agents-init@latest --dry-run  # Preview
npx -y agents-init@latest            # Apply
```

## More Information

- [GitHub Repository](https://github.com/Paldom/agents-init)
- Marketplace: `/plugin marketplace add Paldom/agents-init`
- [AGENTS.md Standard](https://agents.md)
- [Claude Code Documentation](https://code.claude.com/docs)
