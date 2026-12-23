# agents-init

**One command sets up your repository for AI coding agents: an AGENTS.md, plus the MCP servers, subagents and skills that fit your stack. You see every change before it is made.**

[Quick start](#quick-start) · [Your files](#what-happens-to-your-files) · [Catalog](#what-it-can-install) · [Options](#options) · [Security](#security-and-privacy) · [Limits](#limits)

[![npm version](https://img.shields.io/npm/v/agents-init.svg)](https://www.npmjs.com/package/agents-init)
[![CI](https://github.com/Paldom/agents-init/actions/workflows/ci.yml/badge.svg)](https://github.com/Paldom/agents-init/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

📂 **your repository** → 🔎 **detects the stack** → 📋 **shows a plan** → ✅ **AGENTS.md · .mcp.json · subagents · skills**

For developers who use Claude Code and do not want to look up, vet and wire each piece by hand for every project. AGENTS.md is an open format, so [other agents](https://agents.md) read it too.

## What you get

- 🧭 **Agents that know your project.** AGENTS.md holds your stack, structure and the commands that really exist. CLAUDE.md imports it.
- 🔌 **MCP servers for what you use.** Stripe in `package.json` means the Stripe server. No Stripe, no Stripe server.
- 📌 **Nothing floating.** Packages have exact versions, skills and subagents a fixed commit. No registry search, no guessed names.
- 🛟 **Your files stay yours.** Existing files are kept or extended, never replaced without `--force` and a backup.
- 🔑 **No secrets in git.** Configuration gets names such as `${GITHUB_PERSONAL_ACCESS_TOKEN}`, never values.

## Quick start

You need Node.js 22.20 or newer. In your repository:

```bash
npx agents-init@latest --dry-run   # look first, writes nothing
npx agents-init@latest             # shows the plan, then asks
```

This is what a Next.js shop with Prisma, Stripe and Playwright gets (lists shortened):

```text
Detected: javascript, typescript, next, react, tailwind

MCP servers:
  github          https://api.githubcopilot.com/mcp/
  stripe          https://mcp.stripe.com
  playwright      npx -y @playwright/mcp@0.0.88

Changes:
  create  AGENTS.md
  update  CLAUDE.md  adds @AGENTS.md at the top, keeps the rest
  create  .mcp.json  github, stripe, playwright
  create  .env.example.mcp  GITHUB_PERSONAL_ACCESS_TOKEN
  create  .claude/agents/nextjs-developer.md
  create  .claude/agents/payment-integration.md
  install .claude/skills/nextjs-best-practices
  install .claude/skills/prisma-expert
  ...
```

Then:

1. Read the diff and commit what you like.
2. Export the variables listed in `.env.example.mcp` in the shell that starts Claude Code. It does not read `.env`.
3. Start `claude`, approve the MCP servers you want, and sign in to them with `/mcp`.

### As a Claude Code plugin

```text
/plugin marketplace add Paldom/agents-init
/plugin install agents-init@agents-init
```

| Command | What it does |
|---------|--------------|
| `/agents-init:analyze` | Preview, writes nothing |
| `/agents-init:run` | Preview, ask, then apply |
| `/agents-init:help` | Overview |

## What happens to your files

| File | It is missing | It exists | With `--force` |
|------|---------------|-----------|----------------|
| `AGENTS.md` | created | kept | backed up, replaced |
| `CLAUDE.md` | created, imports AGENTS.md | gets an `@AGENTS.md` line if it has none | same |
| `.mcp.json` | created | new servers added, the rest kept | servers of the same name replaced, after a backup |
| `.env.example.mcp` | created if a server needs a variable | missing names added | same |
| `.claude/agents/*.md` | created | kept | backed up, replaced |
| `.claude/skills/*` | installed | kept | kept |
| `.claude/commands/agents-init.md` | created | kept | backed up, replaced |

A backup goes to an `.agents-init-backup/` folder next to the file, which git ignores. A `.mcp.json` that is not valid JSON is reported and left alone. The skills CLI also writes `skills-lock.json`.

## What it can install

An entry is only picked when your repository shows that it needs it: a dependency, a config file, a language, a CI workflow. At most 8 MCP servers, 10 subagents and 8 skills are added.

### MCP servers

| Area | Servers |
|------|---------|
| Code hosting and CI | `github`, `gitlab`, `circleci` |
| Databases and backends | `supabase`, `neon`, `planetscale`, `mongodb`, `firebase`, `convex`, `appwrite`, `pinecone` |
| Hosting and infrastructure | `vercel`, `netlify`, `cloudflare`, `aws-knowledge`, `azure`, `digitalocean`, `render`, `railway`, `terraform`, `pulumi` |
| Monitoring | `sentry`, `grafana`, `newrelic` |
| Testing | `playwright` |
| Auth, content and commerce | `clerk`, `sanity`, `contentful`, `stripe`, `shopify`, `medusa` |
| AI libraries | `openai-docs`, `langchain-docs`, `context7` |

All of them are run or published by the vendor. Supabase, Neon and MongoDB are set to read-only. The [catalog](src/catalog/mcp.ts) links the vendor page of each one.

Tools that a repository cannot show, such as Linear, Notion or Figma, are not in the list. Add them yourself:

```bash
claude mcp add --transport http linear https://mcp.linear.app/mcp
```

### Subagents

Definitions for languages, frameworks, infrastructure, quality, data and AI from [VoltAgent's collection](https://github.com/VoltAgent/awesome-claude-code-subagents) (MIT), downloaded from one pinned commit. [Full list](src/catalog/subagents.ts).

### Skills

Skills for the same areas from [agentic-awesome-skills](https://github.com/sickn33/agentic-awesome-skills), a community collection, installed from one pinned commit with the [skills CLI](https://skills.sh). [Full list](src/catalog/skills.ts).

## Options

```bash
npx agents-init@latest [folder] [options]
```

| Flag | Effect |
|------|--------|
| `--dry-run` | Show what would change, write nothing |
| `--no-interactive` | Apply without asking, for CI |
| `--no-claude` | Do not call the Claude CLI, use templates only |
| `--no-agents-md` | Leave out AGENTS.md and CLAUDE.md |
| `--no-mcp` | Leave out `.mcp.json` |
| `--no-subagents` | Leave out subagents |
| `--no-skills` | Leave out skills |
| `--force` | Back up and replace files that already exist |
| `--telemetry` | Allow telemetry of the skills CLI, which is off by default |
| `-v, --verbose` | Show what is detected and why a step fell back |

The question is only asked in a terminal. In a script or CI job the changes are applied directly. The exit code is 1 when a step failed.

**With or without Claude.** If the `claude` CLI is installed, it helps to detect technologies and writes AGENTS.md after reading your repository. That uses your own login and plan. Without it, or with `--no-claude`, AGENTS.md comes from a template: correct, but shorter.

## Security and privacy

- **Reads** file names, `package.json`, `.gitignore` and the files it extends. Files such as `.env`, private keys, credentials and Terraform state are left out. With the Claude CLI, Claude also reads your repository, with read-only tools.
- **Runs** no code from your repository.
- **Checks its catalog.** `npm run catalog:live` looks up every package, file and endpoint each week and before each release.
- **A pin is not an audit.** Skills and subagents are instructions that your agent follows with your permissions. Read them before you commit them.

Details and how to report a problem: [SECURITY.md](SECURITY.md).

## Limits

- Detection is best for JavaScript and TypeScript. For Python, Go, Rust and others it sees the language and a few frameworks; the Claude CLI finds more.
- MCP servers, subagents and skills are written for Claude Code. Other agents only use AGENTS.md.
- Tested on Linux and macOS. Windows is not tested; use WSL.
- If all you want is a CLAUDE.md, `/init` in Claude Code is enough.

## Use it from code

```typescript
import { agentsInit, createPlan, applyPlan } from "agents-init";

const preview = await agentsInit({ root: "/path/to/repo", dryRun: true });
console.log(preview.changes); // [{ action: "create", target: "AGENTS.md" }, ...]

// Or look at the plan and decide
const plan = await createPlan({ root: "/path/to/repo", noSkills: true, maxMcp: 3 });
if (plan.selections.mcp.length > 0) await applyPlan(plan);
```

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) explains the setup and what a new catalog entry needs. Releases go to npm from GitHub Actions with trusted publishing and [provenance](https://docs.npmjs.com/generating-provenance-statements).

## License

[MIT](LICENSE)
