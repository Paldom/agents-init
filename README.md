# agents-init

**One command sets up your repository for AI coding agents: an AGENTS.md, plus the MCP servers and vendor skills that your dependencies ask for. You see every change, and the reason for it, before it is made.**

[Quick start](#quick-start) · [Your files](#what-happens-to-your-files) · [Catalog](#what-it-can-install) · [Options](#options) · [Security](#security-and-privacy) · [Limits](#limits)

[![npm version](https://img.shields.io/npm/v/agents-init.svg)](https://www.npmjs.com/package/agents-init)
[![CI](https://github.com/Paldom/agents-init/actions/workflows/ci.yml/badge.svg)](https://github.com/Paldom/agents-init/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

📂 **your repository** → 🔎 **reads its manifests** → 📋 **shows a plan** → ✅ **AGENTS.md · .mcp.json · skills**

For developers who use Claude Code and do not want to look up, vet and wire each piece by hand for every project. AGENTS.md is an open format, so [other agents](https://agents.md) read it too.

## What you get

- 🎯 **A reason for each suggestion.** Stripe in `package.json` means the Stripe server and Stripe's own skill. No Stripe, no Stripe. An Express app with nothing special gets no suggestions at all.
- 🏷️ **Skills from the vendor.** FastAPI's skill comes from the FastAPI repository, Angular's from the Angular repository.
- 📌 **Nothing floating.** Packages have exact versions, skills a fixed commit. No registry search, no guessed names.
- 🛟 **Your files stay yours.** Existing files are kept or extended, never replaced without `--force` and a backup.
- 🔑 **No secrets in git.** Configuration gets names such as `${RENDER_API_KEY}`, never values.

## Quick start

You need Node.js 22.20 or newer. In your repository:

```bash
npx agents-init@latest --dry-run   # look first, writes nothing
npx agents-init@latest             # shows the plan, then asks
```

This is what a Next.js shop with Prisma, Stripe and Playwright gets:

```text
MCP   stripe, because of stripe in package.json
      https://mcp.stripe.com
skill vercel-react-best-practices, because of next in package.json
      https://github.com/vercel-labs/agent-skills/tree/18e8440f8e/skills/react-best-practices
skill prisma-client-api, because of @prisma/client in package.json
      https://github.com/prisma/skills/tree/f55a9ed43b/prisma-client-api
skill stripe-best-practices, because of stripe in package.json
      https://github.com/stripe/ai/tree/335fe82ee8/skills/stripe-best-practices
skill playwright-cli, because of @playwright/test in package.json
      https://github.com/microsoft/playwright-cli/tree/030f1f2d2e/skills/playwright-cli

Changes:
  create  AGENTS.md
  create  CLAUDE.md  imports @AGENTS.md
  create  .mcp.json  stripe
  install .claude/skills/vercel-react-best-practices
  install .claude/skills/prisma-client-api
  install .claude/skills/stripe-best-practices
  install .claude/skills/playwright-cli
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
| `.claude/skills/*` | installed | kept | kept |

A backup goes to an `.agents-init-backup/` folder next to the file, which git ignores. A `.mcp.json` that is not valid JSON is reported and left alone. The skills CLI also writes `skills-lock.json`.

## What it can install

An entry is only suggested when a dependency or a file proves that your repository uses the product. At most 5 skills are installed, and the plan names the ones it leaves out.

It reads `package.json`, `pyproject.toml`, `requirements*.txt` and `pubspec.yaml`, also in npm, pnpm and uv workspaces, and looks for files such as `wrangler.toml` or `databricks.yml`. Folders with examples are ignored.

### Skills

| Your repository uses | Skill | From |
|----------------------|-------|------|
| Next.js | `vercel-react-best-practices` | Vercel |
| Angular | `angular-developer` | Angular |
| FastAPI | `fastapi` | FastAPI |
| Flutter | `flutter-apply-architecture-best-practices` | Flutter |
| Databricks | `databricks-core` | Databricks |
| Databricks Apps with AppKit | `databricks-apps` | Databricks |
| Databricks Apps in Python | `databricks-apps-python` | Databricks |
| Prisma Client | `prisma-client-api` | Prisma |
| Supabase | `supabase` | Supabase |
| Stripe | `stripe-best-practices` | Stripe |
| Cloudflare Workers | `wrangler` | Cloudflare |
| Playwright Test | `playwright-cli` | Microsoft |
| Terraform | `terraform-style-guide` | HashiCorp |

The [catalog](src/catalog/skills.ts) has the repository and commit of each one. The [skills CLI](https://skills.sh) installs them.

### MCP servers

| Area | Servers |
|------|---------|
| Databases and backends | `supabase`, `neon`, `planetscale`, `mongodb`, `firebase`, `convex`, `appwrite`, `pinecone` |
| Hosting and infrastructure | `vercel`, `netlify`, `cloudflare`, `aws-knowledge`, `azure`, `digitalocean`, `render`, `railway`, `terraform`, `pulumi` |
| CI and monitoring | `circleci`, `sentry`, `newrelic` |
| Auth, content and commerce | `clerk`, `sanity`, `contentful`, `stripe`, `shopify`, `medusa` |
| AI libraries | `openai-docs`, `langchain-docs` |

All of them are run or published by the vendor. Supabase, Neon and MongoDB are set to read-only. The [catalog](src/catalog/mcp.ts) links the vendor page of each one.

A server that would fit any repository is not in the list, and neither are tools that a repository cannot show, such as Linear or Figma. Add them yourself:

```bash
claude mcp add --transport http linear https://mcp.linear.app/mcp
```

## Options

```bash
npx agents-init@latest [folder] [options]
```

| Flag | Effect |
|------|--------|
| `--dry-run` | Show what would change, write nothing |
| `--no-interactive` | Apply without asking, for CI |
| `--claude` | Let the Claude CLI write AGENTS.md after reading your repository. Uses your login and plan |
| `--no-agents-md` | Leave out AGENTS.md and CLAUDE.md |
| `--no-mcp` | Leave out `.mcp.json` |
| `--no-skills` | Leave out skills |
| `--force` | Back up and replace files that already exist |
| `--telemetry` | Allow telemetry of the skills CLI, which is off by default |

Without a terminal, for example in a CI job, nothing is written unless you add `--no-interactive`. The exit code is 1 when a step fails, also in a dry run.

Without `--claude`, AGENTS.md comes from a template: correct, but short. It has the description and the commands that your manifests prove.

## Security and privacy

- **Reads** the manifests named above, file names, and the files it extends. With `--claude`, Claude also reads your repository, with read-only tools and without the repository's own Claude settings and hooks, and without MCP servers.
- **Runs** no code from your repository.
- **Checks its catalog.** `npm run catalog:live` looks up every package, file and endpoint each week.
- **A pin is not an audit.** Skills are instructions that your agent follows with your permissions. The plan links each one, so read them first.

Details and how to report a problem: [SECURITY.md](SECURITY.md).

## Limits

- Go, Rust, Java, PHP and Ruby projects get an AGENTS.md, but rarely a skill or server: the catalog has no vendor skill for them yet.
- In a repository with several apps and no workspace, run it once per folder: `npx agents-init@latest backend`.
- MCP servers go into `.mcp.json` and skills into `.claude/skills/`. Agents that do not read these only use AGENTS.md.
- Tested on Linux and macOS. Windows is not tested; use WSL.
- If all you want is a CLAUDE.md, `/init` in Claude Code is enough.

## Coming from 1.x

- Delete `.claude/agents-init.report.json`. Even a dry run wrote your whole `.mcp.json` into it. If you committed or shared that file, replace the secrets in it.
- Check `.mcp.json`. 2.0 keeps the servers that are there and says when their settings differ from the vendor's; `--force` replaces those, after a backup. Most npm packages that 1.x added do not exist. Remove the ones you do not recognise, above all under `@modelcontextprotocol/server-*` and `@anthropic/*`.
- 2.0 no longer installs subagents or the `/agents-init` command. It leaves the old ones alone, so delete them from `.claude/agents/` and `.claude/commands/` if you do not use them.

## Use it from code

```typescript
import { applyPlan, createPlan } from "agents-init";

const plan = await createPlan({ root: "/path/to/repo" }); // writes nothing
console.log(plan.changes); // [{ action: "create", target: "AGENTS.md" }, ...]
await applyPlan(plan); // writes
```

## Contributing

[CONTRIBUTING.md](CONTRIBUTING.md) explains the setup and what a new catalog entry needs. Releases go to npm from GitHub Actions with trusted publishing and [provenance](https://docs.npmjs.com/generating-provenance-statements).

## License

[MIT](LICENSE)
