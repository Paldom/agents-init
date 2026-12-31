# Security Policy

## Supported Versions

Only the latest version on npm gets security fixes.

## Reporting a Vulnerability

If you discover a security vulnerability, please report it responsibly:

1. **Do NOT** open a public GitHub issue for security vulnerabilities
2. Use GitHub's private vulnerability reporting feature (preferred):
   - Go to the [Security tab](https://github.com/Paldom/agents-init/security)
   - Click "Report a vulnerability"
   - Provide details about the vulnerability

### What to Include

- Description of the vulnerability
- Steps to reproduce
- Potential impact
- Suggested fix (if any)

### Response Timeline

- We aim to acknowledge reports within 48 hours
- We'll provide an estimated timeline for a fix within 7 days
- We'll notify you when the vulnerability is fixed

## What the tool does to limit risk

### What it installs

- MCP servers and skills come from a catalog in this repository. The tool does not search a registry at run time.
- npm packages and Docker images carry an exact version. Skills are pinned to a full commit SHA.
- The skills CLI runs at a fixed version, with telemetry off.
- `npm run catalog:live` checks every entry against its live source, each week.
- A pin protects you from later changes. It is not an audit: read a skill before you use it. The plan links each one.

### What it writes

- Files that exist are kept or extended. `--force` backs them up first, in a folder that git ignores.
- `.mcp.json` and `.env.example.mcp` get variable names such as `${RENDER_API_KEY}`, never values.
- `--dry-run` writes nothing.

### What it reads and runs

- It reads `package.json`, `pnpm-workspace.yaml`, `pyproject.toml`, `requirements*.txt`, `pubspec.yaml` and the files it extends. For everything else it only looks at whether a file exists.
- No code from the analyzed repository is executed.
- The `claude` CLI is only called with `--claude`, to write AGENTS.md. It gets read-only tools and does not load the settings and hooks of the repository, or any MCP server.
- Commands are started without a shell and with a timeout.

### How it is published

- npm trusted publishing (OIDC) with provenance, from a protected environment.
- GitHub Actions are pinned to full commit SHAs.

## Scope

This security policy applies to:

- The `agents-init` npm package
- The CLI tool (`npx agents-init`)
- All code in this repository

## Acknowledgments

We appreciate responsible disclosure and will acknowledge security researchers who report valid vulnerabilities (with their permission).
