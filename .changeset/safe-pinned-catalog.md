---
"agents-init": major
---

Direct matching, skills from the vendor, and no more overwritten files

**If you used 1.x**

- Delete `.claude/agents-init.report.json`. Every run wrote your whole `.mcp.json` into it, secrets included, also with `--dry-run`. If the file was committed or shared, replace those secrets.
- Check `.mcp.json`. Of the 113 npm packages that 1.x could add, 104 do not exist and 6 are deprecated. Remove the ones you do not recognise.

**Suggestions**

- An MCP server or skill is suggested only when a dependency or a file proves that the repository uses the product, and the plan names that proof. A plain Express app used to get 26 items and now gets none.
- Skills come from the vendor of the tool, at a pinned commit: Vercel, Angular, Prisma, Stripe, Supabase, Playwright, Cloudflare, FastAPI, Flutter, Databricks and HashiCorp. At most five are installed.
- Python and Flutter dependencies are read, and npm, pnpm and uv workspaces.
- MCP servers come from a checked list of 29 vendor servers. Before, the tool searched a registry address that no longer exists and then guessed a package name.
- Packages and Docker images have an exact version.

**Breaking**

- Existing files are kept. AGENTS.md is only replaced with `--force`, CLAUDE.md only gets an `@AGENTS.md` line, `.mcp.json` is merged, and a `.mcp.json` that cannot be parsed is left alone.
- `--force` keeps a backup in `.agents-init-backup/`, which git ignores.
- The command asks before it writes. Without a terminal it writes nothing, unless you add `--no-interactive`.
- It exits with 1 when a step fails, also in a dry run.
- Subagents are gone, and so are the `/agents-init` and `/scaffold` commands it wrote into `.claude/commands/`. Files that are already installed stay. Old copies of `/agents-init` call the latest version with options that no longer exist, so delete them.
- Claude is only called with the new option `--claude`, to write AGENTS.md. `--no-claude`, `--no-subagents`, `--verbose` and `--catalog` are gone.
- Node.js 22.20 or newer is required.
- API: `createPlan` and `applyPlan` replace `agentsInit` and `analyzeRepository`. The catalogs are `MCP_CATALOG` and `SKILLS_CATALOG`. There is no default export. Removed functions: `analyzeRepo`, `tagRepo`, `isClaudeAvailable`, `selectItems`, `explainSelection`, `filterExisting`, `isValidTag`, `filterValidTags`, `getCombinedCatalog`, `getSkillsCatalog`, `getMcpCatalog`, `getSubagentsCatalog`, `generateDocs`, `generateMcpConfig`, `generateSubagents`, `generateScaffoldCommand`, `generateEnvExample`, `getConfiguredMcpServers`, `getExistingAgents`, `resolveMcpServer` and `clearRegistryCache`. Removed constants: `TAGS` and `TAG_CATEGORIES`. Removed types: `AgentsInitResult`, `CliOptions`, `RepoProfile`, `TaggingResult`, `SelectedItems`, `Report`, `Catalog` and `Tag`.

**Fixed**

- `--dry-run` writes nothing.
- AGENTS.md lists only commands that exist.
- A file that cannot be read is reported, and no longer treated as missing.
- The telemetry opt-out of the skills CLI works again.
- Skills are installed in one call per repository instead of one clone per skill, which ran into the timeout.
