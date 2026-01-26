# agents-init

## 1.0.2

### Patch Changes

- 6b21bae: Fix marketplace owner to match GitHub repository

  - Change marketplace owner from `dpal` to `Paldom` to match the GitHub repo URL
  - Update installation instructions to use `/plugin marketplace add Paldom/agents-init`

## 1.0.1

### Patch Changes

- 16f7b06: Add Claude Code plugin marketplace capability

  - Add `.claude-plugin/plugin.json` and `marketplace.json` manifests
  - Add plugin commands: `/agents-init:analyze`, `/agents-init:run`, `/agents-init:help`
  - Rename generated command from `/scaffold` to `/agents-init`
  - Add deprecated `scaffold.md` shim for backwards compatibility
  - Update all repository URLs to github.com/Paldom/agents-init

## 1.0.0

### Major Changes

- First stable release

  - One-shot CLI: `npx agents-init` analyzes repo and applies configuration directly
  - Automatic AGENTS.md and CLAUDE.md generation with technology-specific guidance
  - Smart MCP server selection from curated catalog (113 servers)
  - Subagent installation for specialized workflows (129 agents)
  - Skills installation via add-skill CLI (224 skills)
  - Automatic .env.example.mcp generation for MCP server configuration
  - Dry-run mode with `--dry-run` flag for previewing changes
  - Programmatic API for integration with other tools
