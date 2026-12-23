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
npm run catalog:lint # Validate catalog entries
npm run catalog:live # Check catalog entries against npm, Docker Hub, GitHub and the MCP endpoints
```

## Project Structure

```
src/
├── analyzer/       # Repository analysis (file scanning, dependency detection)
├── catalog/        # Seed catalogs for skills, MCP servers, subagents
├── generators/     # File generation (AGENTS.md, .mcp.json, etc.)
├── selector/       # Tag-based selection algorithm
├── tagger/         # Tag detection (deterministic + Claude)
├── cli.ts          # CLI entry point
├── index.ts        # Programmatic API
├── plan.ts         # Works out the changes and applies them (dry runs share this code)
├── tags.ts         # Tag vocabulary
├── types.ts        # TypeScript interfaces
└── utils.ts        # Utility functions
```

## Tag System

The project uses a **tag-first approach** where everything is selected based on tags from a canonical vocabulary.

### Tag Vocabulary

All valid tags are defined in `src/tags.ts`. The vocabulary includes:

- Languages (typescript, python, go, etc.)
- Frameworks (next, react, django, etc.)
- Databases (postgres, mongodb, redis, etc.)
- Platforms (vercel, cloudflare, aws, etc.)
- Roles (frontend-developer, backend-developer, etc.)

### Adding New Tags

1. Add the tag to the `TAGS` array in `src/tags.ts`
2. Add it to the appropriate category in `TAG_CATEGORIES`
3. Run `npm run catalog:lint` to validate

## Catalogs

The catalogs decide what gets installed into other people's repositories, so an entry needs evidence:

- **MCP servers** (`src/catalog/mcp.ts`): the vendor's own documentation page, and a hosted `https://` endpoint or a package with an exact version. Use the read-only mode if the vendor documents one. Never write a secret, only `${NAME}`.
- **Skills** (`src/catalog/skills.ts`): the skill exists at the pinned commit and you have read it.
- **Subagents** (`src/catalog/subagents.ts`): the same.

### Tags

The first tag of an entry must prove that a repository needs it. An entry is only selected when that tag was detected. The other tags rank it.

```typescript
{
  key: "sentry",
  server: http("https://mcp.sentry.dev/mcp"),
  docs: "https://mcp.sentry.dev/",
  tags: ["sentry", "observability", "monitoring"],
  notes: "Sentry issues, events and traces",
}
```

If nothing in a repository can show that an entry is needed, leave it out.

### Moving a Pin

`SKILLS_REF`, `SUBAGENTS_REF` and `SKILLS_CLI` are full commits or exact versions. Read the upstream diff of the listed files before you move one.

### Validating Catalogs

Run both after modifying a catalog:

- `npm run catalog:lint` checks tags, duplicates, required fields and that everything is pinned
- `npm run catalog:live` checks that packages, files, repositories and endpoints still exist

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
- Exclude secret files from analysis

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

- Place tests in `src/__tests__/` or alongside source files as `*.test.ts`
- Use descriptive test names
- Mock external dependencies (filesystem, network, Claude CLI)

## Pull Requests

### Before Submitting

1. Run all checks: `npm run build && npm test && npm run lint && npm run catalog:lint`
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
