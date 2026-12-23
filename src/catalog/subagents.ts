import type { Tag } from "../tags.js";
import type { SubagentCatalogEntry } from "../types.js";

/**
 * Subagent catalog.
 *
 * Agent definitions are downloaded from VoltAgent's MIT-licensed collection at
 * one pinned commit. When you move SUBAGENTS_REF, read the diff of the listed
 * files first, then run `npm run catalog:live`.
 *
 * The first tag must prove that the repository needs the agent.
 */
export const SUBAGENTS_REPO = "VoltAgent/awesome-claude-code-subagents";
export const SUBAGENTS_REF = "bb1ae62123a2025aa66124393cca74157f5e15ac"; // 2026-12-21

const agent = (file: string, tags: Tag[]): SubagentCatalogEntry => ({
  name: file.slice(file.indexOf("/") + 1),
  source: {
    type: "github",
    repo: SUBAGENTS_REPO,
    ref: SUBAGENTS_REF,
    path: `categories/${file}.md`,
  },
  tags,
});

export const SUBAGENTS_CATALOG_SEED: SubagentCatalogEntry[] = [
  // Core development
  agent("01-core-development/api-designer", ["openapi", "api", "rest", "graphql", "api-designer"]),
  agent("01-core-development/backend-developer", ["backend-developer", "backend", "api", "rest"]),
  agent("01-core-development/electron-pro", ["electron", "javascript", "typescript"]),
  agent("01-core-development/frontend-developer", ["frontend-developer", "frontend", "ui", "react", "vue", "angular"]),
  agent("01-core-development/fullstack-developer", ["fullstack-developer", "full-stack", "frontend", "backend", "api"]),
  agent("01-core-development/graphql-architect", ["graphql", "api", "backend"]),
  agent("01-core-development/microservices-architect", ["kubernetes", "grpc", "backend", "docker"]),
  agent("01-core-development/mobile-developer", ["mobile-developer", "react-native", "expo", "flutter", "android", "ios"]),
  agent("01-core-development/ui-designer", ["design-system", "ui", "ux", "a11y", "storybook"]),
  agent("01-core-development/websocket-engineer", ["websocket", "realtime", "socket-io", "backend"]),

  // Languages and frameworks
  agent("02-language-specialists/typescript-pro", ["typescript", "javascript", "node"]),
  agent("02-language-specialists/javascript-pro", ["javascript", "node"]),
  agent("02-language-specialists/python-pro", ["python", "backend", "api"]),
  agent("02-language-specialists/golang-pro", ["go", "backend", "api"]),
  agent("02-language-specialists/rust-engineer", ["rust", "performance"]),
  agent("02-language-specialists/php-pro", ["php", "backend"]),
  agent("02-language-specialists/csharp-developer", ["csharp", "dotnet", "backend"]),
  agent("02-language-specialists/dotnet-core-expert", ["dotnet", "csharp", "backend"]),
  agent("02-language-specialists/java-architect", ["java", "spring", "backend"]),
  agent("02-language-specialists/spring-boot-engineer", ["spring", "java", "backend"]),
  agent("02-language-specialists/kotlin-specialist", ["kotlin", "kmp", "android"]),
  agent("02-language-specialists/swift-expert", ["swift", "ios", "swiftui"]),
  agent("02-language-specialists/elixir-expert", ["elixir", "phoenix", "backend"]),
  agent("02-language-specialists/flutter-expert", ["flutter", "mobile-developer"]),
  agent("02-language-specialists/react-specialist", ["react", "frontend", "ui", "typescript"]),
  agent("02-language-specialists/nextjs-developer", ["next", "react", "typescript", "vercel"]),
  agent("02-language-specialists/vue-expert", ["vue", "frontend", "ui"]),
  agent("02-language-specialists/angular-architect", ["angular", "frontend", "typescript"]),
  agent("02-language-specialists/django-developer", ["django", "python", "backend"]),
  agent("02-language-specialists/laravel-specialist", ["laravel", "php", "backend"]),
  agent("02-language-specialists/rails-expert", ["rails", "ruby", "backend"]),
  agent("02-language-specialists/sql-pro", ["database-expert", "postgres", "mysql", "sqlite"]),

  // Infrastructure
  agent("03-infrastructure/cloud-architect", ["aws", "gcp", "azure", "terraform"]),
  agent("03-infrastructure/azure-infra-engineer", ["azure", "terraform"]),
  agent("03-infrastructure/terraform-engineer", ["terraform", "devops-engineer"]),
  agent("03-infrastructure/kubernetes-specialist", ["kubernetes", "docker"]),
  agent("03-infrastructure/platform-engineer", ["kubernetes", "terraform", "devops-engineer"]),
  agent("03-infrastructure/devops-engineer", ["devops-engineer", "ci", "cd", "docker", "kubernetes"]),
  agent("03-infrastructure/deployment-engineer", ["devops-engineer", "cd", "ci", "docker"]),
  agent("03-infrastructure/sre-engineer", ["monitoring", "observability", "tracing", "logging"]),
  agent("03-infrastructure/database-administrator", ["database-expert", "postgres", "mysql"]),
  agent("03-infrastructure/security-engineer", ["security-engineer", "security"]),

  // Quality and security
  agent("04-quality-security/code-reviewer", ["lint", "testing", "security"]),
  agent("04-quality-security/debugger", ["testing", "logging"]),
  agent("04-quality-security/qa-expert", ["qa-engineer", "testing", "e2e"]),
  agent("04-quality-security/test-automator", ["e2e", "playwright", "cypress", "testing"]),
  agent("04-quality-security/performance-engineer", ["performance", "performance-engineer"]),
  agent("04-quality-security/accessibility-tester", ["a11y", "frontend", "ui"]),
  agent("04-quality-security/error-detective", ["logging", "monitoring", "tracing"]),
  agent("04-quality-security/security-auditor", ["security", "security-engineer"]),
  agent("04-quality-security/compliance-auditor", ["compliance", "security"]),

  // Data and AI
  agent("05-data-ai/postgres-pro", ["postgres", "database-expert"]),
  agent("05-data-ai/database-optimizer", ["database-expert", "postgres", "mysql", "performance"]),
  agent("05-data-ai/data-engineer", ["kafka", "data-architect"]),
  agent("05-data-ai/ai-engineer", ["ai", "llm", "agents"]),
  agent("05-data-ai/llm-architect", ["llm", "ai", "rag", "vector-db"]),
  agent("05-data-ai/prompt-engineer", ["llm", "ai"]),

  // Developer experience
  agent("06-developer-experience/build-engineer", ["monorepo", "ci", "webpack", "vite", "esbuild"]),
  agent("06-developer-experience/dependency-manager", ["monorepo", "node"]),
  agent("06-developer-experience/documentation-engineer", ["docs", "markdown", "technical-writer"]),
  agent("06-developer-experience/mcp-developer", ["mcp", "agents", "ai"]),

  // Domains
  agent("07-specialized-domains/api-documenter", ["openapi", "docs", "api"]),
  agent("07-specialized-domains/game-developer", ["game-dev"]),
  agent("07-specialized-domains/payment-integration", ["stripe", "ecommerce"]),
  agent("07-specialized-domains/seo-specialist", ["seo", "marketing"]),
];

/**
 * Get all subagents from the catalog
 */
export function getSubagentsCatalog(): SubagentCatalogEntry[] {
  return SUBAGENTS_CATALOG_SEED;
}

/**
 * Find a subagent by name
 */
export function findSubagentByName(
  name: string
): SubagentCatalogEntry | undefined {
  return SUBAGENTS_CATALOG_SEED.find((s) => s.name === name);
}

/**
 * Find subagents by tag
 */
export function findSubagentsByTag(tag: Tag): SubagentCatalogEntry[] {
  return SUBAGENTS_CATALOG_SEED.filter((s) => s.tags.includes(tag));
}

/**
 * Get role-specific subagents (developer, designer, engineer roles)
 */
export function getRoleSubagents(): SubagentCatalogEntry[] {
  const roleNames = [
    "api-designer",
    "frontend-developer",
    "backend-developer",
    "fullstack-developer",
    "mobile-developer",
    "ui-designer",
    "devops-engineer",
    "security-engineer",
    "performance-engineer",
    "technical-writer",
    "qa-expert",
    "data-engineer",
    "ai-engineer",
    "cloud-architect",
  ];
  return SUBAGENTS_CATALOG_SEED.filter((s) => roleNames.includes(s.name));
}
