# Contributing to agents-init

Thank you for your interest in contributing to agents-init! This document provides guidelines and information for contributors.

## Getting Started

### Prerequisites

- Node.js 22.20 or higher
- npm (comes with Node.js)
- Git

### Setup

```bash
# Clone the repository
git clone https://github.com/Paldom/agents-init.git
cd agents-init

# Install dependencies
npm install

# Build the project
npm run build

# Run tests
npm test
```

### Development Commands

```bash
npm run build       # Build the TypeScript code
npm run dev         # Build in watch mode
npm run typecheck   # Check TypeScript types
npm run lint        # Run ESLint
npm run lint:fix    # Fix ESLint issues
npm run test        # Run tests
npm run test:watch  # Run tests in watch mode
npm run catalog:live # Check catalog entries against npm, Docker Hub, GitHub and the MCP endpoints
```

## Project Structure

```
src/
├── catalog/        # MCP servers and skills, each with the rules that suggest it
├── generators/     # AGENTS.md, .mcp.json, .env.example.mcp, skills
├── repo.ts         # Reads the manifests and matches them with the catalog
├── plan.ts         # Works out the changes and applies them (dry runs share this code)
├── cli.ts          # CLI entry point
├── index.ts        # Programmatic API
├── types.ts        # TypeScript interfaces
└── utils.ts        # File and process helpers
```

## Catalogs

The catalogs decide what gets installed into other people's repositories, so an entry needs evidence:

- **MCP servers** (`src/catalog/mcp.ts`): the vendor's own documentation page, and a hosted `https://` endpoint or a package with an exact version. Use the read-only mode if the vendor documents one. Never write a secret, only `${NAME}`.
- **Skills** (`src/catalog/skills.ts`): published by the vendor of the tool, pinned to a commit, and read by you at that commit.

### Rules

```typescript
{
  key: "sentry",
  server: http("https://mcp.sentry.dev/mcp"),
  docs: "https://mcp.sentry.dev/",
  when: ["npm:@sentry/*", "py:sentry-sdk"],
  notes: "Sentry issues, events and traces",
}
```

One matching rule is enough. `npm:`, `py:` and `dart:` look for a dependency, `file:` for a file, and `a + b` asks for both. A rule has to prove that the repository uses the product. If a rule would match most repositories, or a project that only happens to have a package of that company, leave the entry out.

Add a sample to `test/match.test.ts` for every entry. A sample lists everything the tool suggests for it, so a rule that is too broad fails another sample.

### Moving a Pin

Read the upstream diff of the skill before you move `ref`, and try `SKILLS_CLI` with a real install before you raise it. Then run `npm run catalog:live`, which checks that packages, files, repositories and endpoints still exist.

## Code Guidelines

### TypeScript

- Use strict mode (enabled in tsconfig)
- Prefer explicit types over `any`
- Use interfaces for object shapes
- Export types separately from implementations

### Error Handling

- Use clear, actionable error messages
- Don't expose sensitive information in errors
- Exit with 0 on success and 1 when any step failed

### File Operations

- Use `writeOwned` for files this tool owns: it never replaces an existing file without `force`
- Merge into files the user owns (`.mcp.json`, `CLAUDE.md`)
- Always use LF line endings (handled automatically)

### Security

- Never use `shell: true` with untrusted input
- Validate all external input
- Don't log sensitive data

## Testing

### Running Tests

```bash
npm test              # Run all tests
npm run test:watch    # Watch mode
npm run test:coverage # With coverage
```

### Writing Tests

- Place tests in `test/` as `*.test.ts`
- Use descriptive test names
- Mock external dependencies (filesystem, network, Claude CLI)

## Pull Requests

### Before Submitting

1. Run all checks: `npm run build && npm test && npm run lint`
2. Update documentation if needed
3. Add tests for new functionality
4. Follow commit message conventions

### Commit Messages

Use conventional commits:

```
feat: add new feature
fix: fix a bug
docs: update documentation
chore: maintenance tasks
refactor: code refactoring
test: add or update tests
```

### PR Process

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a PR against `main`
5. Wait for CI checks to pass
6. Address review feedback

## Release Process

This project uses [Changesets](https://github.com/changesets/changesets) for versioning.

### Creating a Changeset

When making a change that should be released:

```bash
npm run changeset
```

Follow the prompts to describe your change. This creates a changeset file that will be included in the next release.

### Release Workflow

1. Changesets accumulate on `main`
2. A "Release" PR is automatically created
3. Merging the PR triggers:
   - Version bump
   - Changelog update
   - npm publish (with provenance)
   - GitHub release

## Getting Help

- Open an issue for bugs or feature requests
- Use discussions for questions
- Check existing issues before creating new ones

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
