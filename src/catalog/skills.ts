import type { Tag } from "../tags.js";
import type { SkillCatalogEntry } from "../types.js";

/**
 * Skills catalog.
 *
 * Skills run with the agent's permissions, so every install is pinned to one
 * commit. When you move SKILLS_REF, read the diff of the listed skills first,
 * then run `npm run catalog:live`.
 *
 * The first tag must prove that the repository needs the skill.
 */
export const SKILLS_REPO = "sickn33/agentic-awesome-skills";
export const SKILLS_REF = "6cf6489aed742ba0a0e42d15b2ebdc35a0af5cc7"; // 2026-12-23

const skill = (name: string, tags: Tag[]): SkillCatalogEntry => ({
  id: `${SKILLS_REPO}/${name}`,
  repo: SKILLS_REPO,
  ref: SKILLS_REF,
  skill: name,
  tags,
});

export const SKILLS_CATALOG_SEED: SkillCatalogEntry[] = [
  // Languages and runtimes
  skill("typescript-expert", ["typescript", "javascript", "node"]),
  skill("javascript-mastery", ["javascript"]),
  skill("nodejs-best-practices", ["node", "backend", "api", "javascript"]),
  skill("bun-development", ["bun", "javascript", "typescript"]),
  skill("python-patterns", ["python", "backend", "api"]),

  // Frontend
  skill("frontend-design", ["frontend", "ui", "ux", "frontend-developer"]),
  skill("frontend-dev-guidelines", ["frontend", "ui", "frontend-developer"]),
  skill("web-design-guidelines", ["frontend", "a11y", "ui", "ux"]),
  skill("react-best-practices", ["react", "next", "performance", "frontend"]),
  skill("react-patterns", ["react", "frontend", "ui"]),
  skill("react-ui-patterns", ["react", "frontend", "ui"]),
  skill("nextjs-best-practices", ["next", "react", "frontend"]),
  skill("tailwind-patterns", ["tailwind", "css", "frontend", "ui"]),
  skill("ui-ux-pro-max", ["design-system", "ui", "ux"]),
  skill("core-components", ["design-system", "frontend", "ui"]),
  skill("mobile-design", ["mobile-developer", "android", "ios", "ui"]),
  skill("i18n-localization", ["i18n", "frontend"]),

  // Backend and APIs
  skill("nestjs-expert", ["nestjs", "node", "typescript", "backend"]),
  skill("backend-dev-guidelines", ["express", "backend", "node", "typescript"]),
  skill("api-patterns", ["api", "backend", "api-designer"]),
  skill("api-documentation-generator", ["openapi", "api", "docs"]),
  skill("graphql", ["graphql", "api", "backend"]),

  // Databases, backends as a service, auth
  skill("database-design", ["database-expert", "postgres", "data-architect"]),
  skill("prisma-expert", ["prisma", "database-expert", "typescript"]),
  skill("neon-postgres", ["neon", "postgres"]),
  skill("nextjs-supabase-auth", ["supabase", "next", "auth"]),
  skill("firebase", ["firebase", "auth", "backend"]),
  skill("clerk-auth", ["clerk", "auth"]),

  // Testing and code quality
  skill("testing-patterns", ["jest", "testing", "unit-tests"]),
  skill("test-driven-development", ["testing", "unit-tests", "qa-engineer"]),
  skill("test-fixing", ["testing", "qa-engineer"]),
  skill("systematic-debugging", ["testing", "qa-engineer"]),
  skill("verification-before-completion", ["testing", "qa-engineer"]),
  skill("playwright-skill", ["playwright", "e2e", "testing"]),
  skill("webapp-testing", ["playwright", "e2e", "testing", "python"]),
  skill("browser-automation", ["e2e", "testing"]),
  skill("clean-code", ["lint", "full-stack"]),
  skill("code-review-checklist", ["git", "docs"]),

  // Delivery and infrastructure
  skill("github-workflow-automation", ["github-actions", "ci", "cd"]),
  skill("docker-expert", ["docker", "devops-engineer"]),
  skill("deployment-procedures", ["cd", "devops-engineer"]),
  skill("vercel-deployment", ["vercel", "next", "cd"]),
  skill("aws-serverless", ["aws", "serverless", "lambda"]),
  skill("azure-functions", ["azure", "serverless"]),
  skill("gcp-cloud-run", ["gcp", "serverless", "docker"]),
  skill("git-pushing", ["git"]),
  skill("using-git-worktrees", ["git"]),
  skill("finishing-a-development-branch", ["git"]),

  // Security and performance
  skill("vulnerability-scanner", ["security", "compliance"]),
  skill("api-security-best-practices", ["security", "api", "auth"]),
  skill("performance-profiling", ["performance"]),
  skill("web-performance-optimization", ["performance", "frontend"]),

  // AI and agents
  skill("llm-app-patterns", ["llm", "ai"]),
  skill("prompt-engineering", ["llm", "ai"]),
  skill("prompt-caching", ["llm", "ai"]),
  skill("rag-engineer", ["rag", "vector-db", "ai", "llm"]),
  skill("rag-implementation", ["rag", "vector-db", "ai", "llm"]),
  skill("langgraph", ["langchain", "agents", "ai"]),
  skill("agent-tool-builder", ["agents", "ai", "llm"]),
  skill("agent-evaluation", ["agents", "ai", "llm"]),
  skill("mcp-builder", ["mcp", "agents", "ai"]),

  // Products and content
  skill("stripe-integration", ["stripe", "ecommerce", "backend"]),
  skill("shopify-development", ["shopify", "ecommerce"]),
  skill("algolia-search", ["algolia", "search"]),
  skill("documentation-templates", ["docs", "markdown", "technical-writer"]),
  skill("seo-fundamentals", ["seo", "marketing"]),
  skill("seo-audit", ["seo", "marketing"]),
  skill("schema-markup", ["seo"]),
  skill("game-development", ["game-dev"]),
];

/**
 * Get all skills from the catalog
 */
export function getSkillsCatalog(): SkillCatalogEntry[] {
  return SKILLS_CATALOG_SEED;
}

/**
 * Find a skill by ID
 */
export function findSkillById(id: string): SkillCatalogEntry | undefined {
  return SKILLS_CATALOG_SEED.find((s) => s.id === id);
}

/**
 * Find skills by tag
 */
export function findSkillsByTag(tag: Tag): SkillCatalogEntry[] {
  return SKILLS_CATALOG_SEED.filter((s) => s.tags.includes(tag));
}

/**
 * Find skills by repo
 */
export function findSkillsByRepo(repo: string): SkillCatalogEntry[] {
  return SKILLS_CATALOG_SEED.filter((s) => s.repo === repo);
}
