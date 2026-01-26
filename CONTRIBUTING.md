# Contributing to agents-init

Thank you for your interest in contributing to agents-init! This document provides guidelines and information for contributors.

## Getting Started

### Prerequisites

- Node.js 18 or higher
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
```

## Project Structure

```
src/
├── analyzer/       # Repository analysis (file scanning, dependency detection)
├── catalog/        # Seed catalogs for skills, MCP servers, subagents
├── generators/     # File generation (AGENTS.md, .mcp.json, etc.)
├── registry/       # MCP registry integration
├── selector/       # Tag-based selection algorithm
├── tagger/         # Tag detection (deterministic + Claude)
├── cli.ts          # CLI entry point
├── index.ts        # Programmatic API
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

### Seed Catalogs

The project includes curated seed catalogs for:

- **Skills** (`src/catalog/skills.ts`) - Claude Code skills packages
- **MCP Servers** (`src/catalog/mcp.ts`) - Model Context Protocol servers
- **Subagents** (`src/catalog/subagents.ts`) - Specialized AI assistants

### Adding Catalog Entries

Each entry must include:

- Unique identifier (id/key/name)
- Tags from the canonical vocabulary
- Source information (repo, registry search, etc.)

Example skill entry:

```typescript
{
  id: "my-skill",
  repo: "owner/repo-skills",
  tags: ["typescript", "react", "frontend"],
  notes: "Description of the skill",
}
```

### Validating Catalogs

Always run `npm run catalog:lint` after modifying catalogs. It validates:

- All tags exist in the vocabulary
- No duplicate identifiers
- Required fields are present

## Code Guidelines

### TypeScript

- Use strict mode (enabled in tsconfig)
- Prefer explicit types over `any`
- Use interfaces for object shapes
- Export types separately from implementations

### Error Handling

- Use clear, actionable error messages
- Don't expose sensitive information in errors
- Use appropriate exit codes (0=success, 1=failure, 2=prerequisites, 3=claude)

### File Operations

- Use `safeWriteFile` for atomic writes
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
