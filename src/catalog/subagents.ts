import type { Tag } from "../tags.js";
import type { SubagentCatalogEntry } from "../types.js";

/**
 * Subagent catalog - comprehensive list of Claude Code subagents with tag mappings
 *
 * Sourced from VoltAgent's awesome-claude-code-subagents collection
 * See https://github.com/VoltAgent/awesome-claude-code-subagents
 *
 * Subagents can be installed via:
 * 1. Plugin marketplace (if available)
 * 2. Vendored into .claude/agents/<name>.md
 *
 * Selection uses tag overlap scoring - subagents with more matching tags rank higher
 */
export const SUBAGENTS_CATALOG_SEED: SubagentCatalogEntry[] = [
  // ═══════════════════════════════════════════════════════════════
  // voltagent-core-dev
  // ═══════════════════════════════════════════════════════════════
  { name: "api-designer", source: { type: "plugin", pluginName: "voltagent-core-dev" }, tags: ["api-designer", "api", "rest", "graphql", "openapi", "backend"] },
  { name: "backend-developer", source: { type: "plugin", pluginName: "voltagent-core-dev" }, tags: ["backend-developer", "backend", "api", "rest", "postgres", "security"] },
  { name: "electron-pro", source: { type: "plugin", pluginName: "voltagent-core-dev" }, tags: ["electron", "javascript", "typescript", "frontend", "ui"] },
  { name: "frontend-developer", source: { type: "plugin", pluginName: "voltagent-core-dev" }, tags: ["frontend-developer", "frontend", "ui", "ux", "react", "vue", "angular", "a11y"] },
  { name: "fullstack-developer", source: { type: "plugin", pluginName: "voltagent-core-dev" }, tags: ["fullstack-developer", "full-stack", "frontend", "backend", "api", "typescript", "node"] },
  { name: "graphql-architect", source: { type: "plugin", pluginName: "voltagent-core-dev" }, tags: ["graphql", "api", "backend", "full-stack"] },
  { name: "microservices-architect", source: { type: "plugin", pluginName: "voltagent-core-dev" }, tags: ["backend", "api", "grpc", "docker", "kubernetes", "terraform"] },
  { name: "mobile-developer", source: { type: "plugin", pluginName: "voltagent-core-dev" }, tags: ["mobile-developer", "react-native", "expo", "flutter", "android", "ios"] },
  { name: "ui-designer", source: { type: "plugin", pluginName: "voltagent-core-dev" }, tags: ["ui-designer", "ui", "ux", "design-system", "a11y", "tailwind", "storybook"] },
  { name: "websocket-engineer", source: { type: "plugin", pluginName: "voltagent-core-dev" }, tags: ["websocket", "realtime", "backend", "api", "socket-io"] },
  { name: "wordpress-master", source: { type: "plugin", pluginName: "voltagent-core-dev" }, tags: ["cms", "php", "mysql", "frontend", "seo", "performance"] },

  // ═══════════════════════════════════════════════════════════════
  // voltagent-lang
  // ═══════════════════════════════════════════════════════════════
  { name: "typescript-pro", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["typescript", "javascript", "node", "lint", "eslint"] },
  { name: "sql-pro", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["database-expert", "postgres", "mysql", "sqlite", "data-architect"] },
  { name: "swift-expert", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["swift", "ios", "swiftui", "mobile-developer"] },
  { name: "vue-expert", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["vue", "frontend", "ui", "typescript"] },
  { name: "angular-architect", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["angular", "frontend", "typescript"] },
  { name: "cpp-pro", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["performance-engineer", "performance", "security-engineer"] },
  { name: "csharp-developer", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["csharp", "dotnet", "backend", "api", "rest"] },
  { name: "django-developer", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["python", "django", "backend", "api", "rest"] },
  { name: "dotnet-core-expert", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["dotnet", "csharp", "backend", "api", "rest"] },
  { name: "dotnet-framework-4.8-expert", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["dotnet", "csharp", "backend", "api", "rest"] },
  { name: "elixir-expert", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["elixir", "phoenix", "backend", "api"] },
  { name: "flutter-expert", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["flutter", "mobile-developer", "ios", "android"] },
  { name: "golang-pro", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["go", "gin", "backend", "api", "rest"] },
  { name: "java-architect", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["java", "spring", "backend", "api"] },
  { name: "javascript-pro", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["javascript", "node", "frontend", "backend", "api"] },
  { name: "powershell-5.1-expert", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["devops-engineer", "ci", "cd", "security", "compliance"] },
  { name: "powershell-7-expert", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["devops-engineer", "ci", "cd", "security"] },
  { name: "kotlin-specialist", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["kotlin", "kmp", "android", "mobile-developer"] },
  { name: "laravel-specialist", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["php", "laravel", "backend", "api", "mysql"] },
  { name: "nextjs-developer", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["next", "react", "typescript", "full-stack", "node", "vercel"] },
  { name: "php-pro", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["php", "backend", "api", "mysql", "cms"] },
  { name: "python-pro", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["python", "backend", "api", "rest"] },
  { name: "rails-expert", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["ruby", "rails", "backend", "api"] },
  { name: "react-specialist", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["react", "frontend", "ui", "typescript", "performance"] },
  { name: "rust-engineer", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["rust", "backend", "performance", "security"] },
  { name: "spring-boot-engineer", source: { type: "plugin", pluginName: "voltagent-lang" }, tags: ["java", "spring", "backend", "api", "rest"] },

  // ═══════════════════════════════════════════════════════════════
  // voltagent-infra
  // ═══════════════════════════════════════════════════════════════
  { name: "azure-infra-engineer", source: { type: "plugin", pluginName: "voltagent-infra" }, tags: ["azure", "devops-engineer", "terraform", "ci", "cd"] },
  { name: "cloud-architect", source: { type: "plugin", pluginName: "voltagent-infra" }, tags: ["aws", "gcp", "azure", "devops-engineer", "kubernetes", "docker", "terraform"] },
  { name: "database-administrator", source: { type: "plugin", pluginName: "voltagent-infra" }, tags: ["database-expert", "postgres", "mysql", "monitoring", "security"] },
  { name: "deployment-engineer", source: { type: "plugin", pluginName: "voltagent-infra" }, tags: ["devops-engineer", "cd", "ci", "docker", "kubernetes", "serverless"] },
  { name: "devops-engineer", source: { type: "plugin", pluginName: "voltagent-infra" }, tags: ["devops-engineer", "ci", "cd", "docker", "kubernetes", "terraform", "git"] },
  { name: "devops-incident-responder", source: { type: "plugin", pluginName: "voltagent-infra" }, tags: ["devops-engineer", "monitoring", "logging", "tracing", "security"] },
  { name: "incident-responder", source: { type: "plugin", pluginName: "voltagent-infra" }, tags: ["monitoring", "logging", "security", "devops-engineer"] },
  { name: "kubernetes-specialist", source: { type: "plugin", pluginName: "voltagent-infra" }, tags: ["kubernetes", "docker", "devops-engineer"] },
  { name: "network-engineer", source: { type: "plugin", pluginName: "voltagent-infra" }, tags: ["security-engineer", "devops-engineer", "monitoring"] },
  { name: "platform-engineer", source: { type: "plugin", pluginName: "voltagent-infra" }, tags: ["devops-engineer", "kubernetes", "terraform", "aws", "gcp", "azure"] },
  { name: "security-engineer", source: { type: "plugin", pluginName: "voltagent-infra" }, tags: ["security-engineer", "security", "compliance", "devops-engineer"] },
  { name: "sre-engineer", source: { type: "plugin", pluginName: "voltagent-infra" }, tags: ["devops-engineer", "monitoring", "logging", "tracing", "prometheus", "grafana"] },
  { name: "terraform-engineer", source: { type: "plugin", pluginName: "voltagent-infra" }, tags: ["terraform", "devops-engineer", "aws", "gcp", "azure"] },
  { name: "windows-infra-admin", source: { type: "plugin", pluginName: "voltagent-infra" }, tags: ["devops-engineer", "security-engineer", "security", "compliance", "monitoring"] },

  // ═══════════════════════════════════════════════════════════════
  // voltagent-qa-sec
  // ═══════════════════════════════════════════════════════════════
  { name: "accessibility-tester", source: { type: "plugin", pluginName: "voltagent-qa-sec" }, tags: ["a11y", "frontend", "ui", "qa-engineer", "testing"] },
  { name: "ad-security-reviewer", source: { type: "plugin", pluginName: "voltagent-qa-sec" }, tags: ["security-engineer", "security", "compliance"] },
  { name: "architect-reviewer", source: { type: "plugin", pluginName: "voltagent-qa-sec" }, tags: ["full-stack", "backend", "frontend", "api", "security"] },
  { name: "chaos-engineer", source: { type: "plugin", pluginName: "voltagent-qa-sec" }, tags: ["testing", "devops-engineer", "monitoring", "kubernetes", "docker"] },
  { name: "code-reviewer", source: { type: "plugin", pluginName: "voltagent-qa-sec" }, tags: ["lint", "testing", "security", "performance"] },
  { name: "compliance-auditor", source: { type: "plugin", pluginName: "voltagent-qa-sec" }, tags: ["compliance", "security", "security-engineer"] },
  { name: "debugger", source: { type: "plugin", pluginName: "voltagent-qa-sec" }, tags: ["testing", "logging", "monitoring"] },
  { name: "error-detective", source: { type: "plugin", pluginName: "voltagent-qa-sec" }, tags: ["logging", "monitoring", "tracing"] },
  { name: "penetration-tester", source: { type: "plugin", pluginName: "voltagent-qa-sec" }, tags: ["security", "security-engineer"] },
  { name: "performance-engineer", source: { type: "plugin", pluginName: "voltagent-qa-sec" }, tags: ["performance-engineer", "performance", "backend", "frontend"] },
  { name: "powershell-security-hardening", source: { type: "plugin", pluginName: "voltagent-qa-sec" }, tags: ["security-engineer", "security", "compliance", "devops-engineer"] },
  { name: "qa-expert", source: { type: "plugin", pluginName: "voltagent-qa-sec" }, tags: ["qa-engineer", "testing", "unit-tests", "integration-tests", "e2e"] },
  { name: "security-auditor", source: { type: "plugin", pluginName: "voltagent-qa-sec" }, tags: ["security-engineer", "security", "compliance"] },
  { name: "test-automator", source: { type: "plugin", pluginName: "voltagent-qa-sec" }, tags: ["test-writer", "qa-engineer", "testing", "e2e", "playwright", "cypress"] },

  // ═══════════════════════════════════════════════════════════════
  // voltagent-data-ai
  // ═══════════════════════════════════════════════════════════════
  { name: "ai-engineer", source: { type: "plugin", pluginName: "voltagent-data-ai" }, tags: ["ai", "llm", "agents", "backend", "python"] },
  { name: "data-analyst", source: { type: "plugin", pluginName: "voltagent-data-ai" }, tags: ["data-viz", "charting", "python", "postgres", "mysql"] },
  { name: "data-engineer", source: { type: "plugin", pluginName: "voltagent-data-ai" }, tags: ["data-architect", "database-expert", "postgres", "kafka", "redis"] },
  { name: "data-scientist", source: { type: "plugin", pluginName: "voltagent-data-ai" }, tags: ["ai", "python", "data-viz", "charting", "embeddings"] },
  { name: "database-optimizer", source: { type: "plugin", pluginName: "voltagent-data-ai" }, tags: ["database-expert", "performance", "postgres", "mysql", "redis"] },
  { name: "llm-architect", source: { type: "plugin", pluginName: "voltagent-data-ai" }, tags: ["ai", "llm", "rag", "embeddings", "vector-db", "langchain", "llamaindex", "openai", "anthropic"] },
  { name: "machine-learning-engineer", source: { type: "plugin", pluginName: "voltagent-data-ai" }, tags: ["ai", "python", "embeddings", "vector-db"] },
  { name: "ml-engineer", source: { type: "plugin", pluginName: "voltagent-data-ai" }, tags: ["ai", "python"] },
  { name: "mlops-engineer", source: { type: "plugin", pluginName: "voltagent-data-ai" }, tags: ["ai", "python", "devops-engineer", "docker", "kubernetes", "ci", "cd"] },
  { name: "nlp-engineer", source: { type: "plugin", pluginName: "voltagent-data-ai" }, tags: ["ai", "python", "llm"] },
  { name: "postgres-pro", source: { type: "plugin", pluginName: "voltagent-data-ai" }, tags: ["postgres", "database-expert", "data-architect", "performance"] },
  { name: "prompt-engineer", source: { type: "plugin", pluginName: "voltagent-data-ai" }, tags: ["ai", "llm", "rag", "openai", "anthropic"] },

  // ═══════════════════════════════════════════════════════════════
  // voltagent-dev-exp
  // ═══════════════════════════════════════════════════════════════
  { name: "build-engineer", source: { type: "plugin", pluginName: "voltagent-dev-exp" }, tags: ["ci", "cd", "monorepo", "vite", "webpack", "esbuild", "swc"] },
  { name: "cli-developer", source: { type: "plugin", pluginName: "voltagent-dev-exp" }, tags: ["node", "javascript", "typescript", "python", "docs"] },
  { name: "dependency-manager", source: { type: "plugin", pluginName: "voltagent-dev-exp" }, tags: ["node", "python", "ci", "cd"] },
  { name: "documentation-engineer", source: { type: "plugin", pluginName: "voltagent-dev-exp" }, tags: ["technical-writer", "docs", "markdown", "mdx", "docusaurus", "vitepress", "communication"] },
  { name: "dx-optimizer", source: { type: "plugin", pluginName: "voltagent-dev-exp" }, tags: ["performance", "docs", "communication"] },
  { name: "git-workflow-manager", source: { type: "plugin", pluginName: "voltagent-dev-exp" }, tags: ["git", "ci", "cd", "release-manager"] },
  { name: "legacy-modernizer", source: { type: "plugin", pluginName: "voltagent-dev-exp" }, tags: ["full-stack", "backend", "frontend", "typescript", "node"] },
  { name: "mcp-developer", source: { type: "plugin", pluginName: "voltagent-dev-exp" }, tags: ["mcp", "agents", "ai", "node", "typescript"] },
  { name: "powershell-ui-architect", source: { type: "plugin", pluginName: "voltagent-dev-exp" }, tags: ["ui", "ux", "devops-engineer"] },
  { name: "powershell-module-architect", source: { type: "plugin", pluginName: "voltagent-dev-exp" }, tags: ["devops-engineer", "ci", "cd", "security"] },
  { name: "refactoring-specialist", source: { type: "plugin", pluginName: "voltagent-dev-exp" }, tags: ["full-stack", "backend", "frontend", "performance"] },
  { name: "slack-expert", source: { type: "plugin", pluginName: "voltagent-dev-exp" }, tags: ["communication", "api", "node"] },
  { name: "tooling-engineer", source: { type: "plugin", pluginName: "voltagent-dev-exp" }, tags: ["devops-engineer", "ci", "cd", "node", "typescript"] },

  // ═══════════════════════════════════════════════════════════════
  // voltagent-domains
  // ═══════════════════════════════════════════════════════════════
  { name: "api-documenter", source: { type: "plugin", pluginName: "voltagent-domains" }, tags: ["docs", "openapi", "api", "rest", "graphql", "technical-writer"] },
  { name: "blockchain-developer", source: { type: "plugin", pluginName: "voltagent-domains" }, tags: ["backend", "api", "security", "node", "typescript"] },
  { name: "embedded-systems", source: { type: "plugin", pluginName: "voltagent-domains" }, tags: ["performance-engineer", "security-engineer", "rust", "go"] },
  { name: "fintech-engineer", source: { type: "plugin", pluginName: "voltagent-domains" }, tags: ["backend", "api", "security", "compliance", "stripe"] },
  { name: "game-developer", source: { type: "plugin", pluginName: "voltagent-domains" }, tags: ["performance", "ui", "animation", "javascript"] },
  { name: "iot-engineer", source: { type: "plugin", pluginName: "voltagent-domains" }, tags: ["backend", "security", "realtime", "websocket"] },
  { name: "m365-admin", source: { type: "plugin", pluginName: "voltagent-domains" }, tags: ["devops-engineer", "security", "compliance", "communication"] },
  { name: "mobile-app-developer", source: { type: "plugin", pluginName: "voltagent-domains" }, tags: ["mobile-developer", "ios", "android", "react-native", "flutter", "expo"] },
  { name: "payment-integration", source: { type: "plugin", pluginName: "voltagent-domains" }, tags: ["stripe", "ecommerce", "backend", "api", "security"] },
  { name: "quant-analyst", source: { type: "plugin", pluginName: "voltagent-domains" }, tags: ["data-viz", "charting", "python", "data-architect"] },
  { name: "risk-manager", source: { type: "plugin", pluginName: "voltagent-domains" }, tags: ["compliance", "security", "communication"] },
  { name: "seo-specialist", source: { type: "plugin", pluginName: "voltagent-domains" }, tags: ["seo", "marketing", "frontend", "performance"] },

  // ═══════════════════════════════════════════════════════════════
  // voltagent-biz
  // ═══════════════════════════════════════════════════════════════
  { name: "business-analyst", source: { type: "plugin", pluginName: "voltagent-biz" }, tags: ["communication", "docs", "api"] },
  { name: "content-marketer", source: { type: "plugin", pluginName: "voltagent-biz" }, tags: ["marketing", "seo", "communication", "docs"] },
  { name: "customer-success-manager", source: { type: "plugin", pluginName: "voltagent-biz" }, tags: ["communication", "marketing"] },
  { name: "legal-advisor", source: { type: "plugin", pluginName: "voltagent-biz" }, tags: ["compliance", "security", "docs", "communication"] },
  { name: "product-manager", source: { type: "plugin", pluginName: "voltagent-biz" }, tags: ["communication", "docs", "api"] },
  { name: "project-manager", source: { type: "plugin", pluginName: "voltagent-biz" }, tags: ["communication", "docs"] },
  { name: "sales-engineer", source: { type: "plugin", pluginName: "voltagent-biz" }, tags: ["communication", "marketing", "api", "backend"] },
  { name: "scrum-master", source: { type: "plugin", pluginName: "voltagent-biz" }, tags: ["communication"] },
  { name: "technical-writer", source: { type: "plugin", pluginName: "voltagent-biz" }, tags: ["technical-writer", "docs", "markdown", "communication"] },
  { name: "ux-researcher", source: { type: "plugin", pluginName: "voltagent-biz" }, tags: ["ux", "ux-designer", "communication"] },

  // ═══════════════════════════════════════════════════════════════
  // voltagent-meta
  // ═══════════════════════════════════════════════════════════════
  { name: "agent-installer", source: { type: "plugin", pluginName: "voltagent-meta" }, tags: ["agents", "docs", "mcp", "communication"] },
  { name: "agent-organizer", source: { type: "plugin", pluginName: "voltagent-meta" }, tags: ["agents", "communication"] },
  { name: "context-manager", source: { type: "plugin", pluginName: "voltagent-meta" }, tags: ["agents", "docs", "communication"] },
  { name: "error-coordinator", source: { type: "plugin", pluginName: "voltagent-meta" }, tags: ["agents", "logging", "monitoring", "tracing"] },
  { name: "it-ops-orchestrator", source: { type: "plugin", pluginName: "voltagent-meta" }, tags: ["agents", "devops-engineer", "monitoring", "ci", "cd"] },
  { name: "knowledge-synthesizer", source: { type: "plugin", pluginName: "voltagent-meta" }, tags: ["docs", "communication", "agents"] },
  { name: "multi-agent-coordinator", source: { type: "plugin", pluginName: "voltagent-meta" }, tags: ["agents", "communication"] },
  { name: "performance-monitor", source: { type: "plugin", pluginName: "voltagent-meta" }, tags: ["agents", "performance", "monitoring"] },
  { name: "pied-piper", source: { type: "plugin", pluginName: "voltagent-meta" }, tags: ["agents", "ci", "cd", "communication"] },
  { name: "task-distributor", source: { type: "plugin", pluginName: "voltagent-meta" }, tags: ["agents", "communication"] },
  { name: "workflow-orchestrator", source: { type: "plugin", pluginName: "voltagent-meta" }, tags: ["agents", "ci", "cd", "devops-engineer"] },

  // ═══════════════════════════════════════════════════════════════
  // voltagent-research
  // ═══════════════════════════════════════════════════════════════
  { name: "research-analyst", source: { type: "plugin", pluginName: "voltagent-research" }, tags: ["docs", "communication", "marketing"] },
  { name: "search-specialist", source: { type: "plugin", pluginName: "voltagent-research" }, tags: ["docs", "communication", "seo"] },
  { name: "trend-analyst", source: { type: "plugin", pluginName: "voltagent-research" }, tags: ["marketing", "communication", "docs"] },
  { name: "competitive-analyst", source: { type: "plugin", pluginName: "voltagent-research" }, tags: ["marketing", "communication", "docs"] },
  { name: "market-researcher", source: { type: "plugin", pluginName: "voltagent-research" }, tags: ["marketing", "communication", "docs"] },
  { name: "data-researcher", source: { type: "plugin", pluginName: "voltagent-research" }, tags: ["data-viz", "charting", "docs", "communication", "data-architect"] },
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
 * Find subagents by plugin
 */
export function findSubagentsByPlugin(
  pluginName: string
): SubagentCatalogEntry[] {
  return SUBAGENTS_CATALOG_SEED.filter(
    (s) => s.source.type === "plugin" && s.source.pluginName === pluginName
  );
}

/**
 * Get all unique plugin names
 */
export function getPluginNames(): string[] {
  const plugins = new Set<string>();
  for (const entry of SUBAGENTS_CATALOG_SEED) {
    if (entry.source.type === "plugin" && entry.source.pluginName) {
      plugins.add(entry.source.pluginName);
    }
  }
  return Array.from(plugins);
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
