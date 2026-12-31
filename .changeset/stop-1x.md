---
"agents-init": patch
---

Switch 1.x off. The command and `agentsInit()` only print what to clean up: delete `.claude/agents-init.report.json`, which holds a copy of your `.mcp.json` with its secrets, and remove MCP servers whose npm package does not exist. Version 2 replaces it.
