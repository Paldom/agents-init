import type { McpCatalogEntry } from "../types.js";

/**
 * MCP server catalog - comprehensive list of MCP servers with tag mappings
 *
 * Servers are resolved via the official MCP registry at runtime
 * See https://registry.modelcontextprotocol.io for the full registry
 *
 * Selection uses tag overlap scoring - servers with more matching tags rank higher
 */
export const MCP_CATALOG_SEED: McpCatalogEntry[] = [
  // ═══════════════════════════════════════════════════════════════
  // Version Control / CI/CD
  // ═══════════════════════════════════════════════════════════════
  {
    key: "github",
    registrySearch: "github",
    tags: ["git", "ci", "cd", "github-actions", "devops-engineer"],
    requiredEnv: ["GITHUB_TOKEN"],
    notes: "GitHub API integration for repos, issues, PRs",
  },
  {
    key: "gitlab",
    registrySearch: "gitlab",
    tags: ["git", "ci", "cd", "gitlab-ci", "devops-engineer"],
    requiredEnv: ["GITLAB_TOKEN"],
    notes: "GitLab API integration",
  },

  // ═══════════════════════════════════════════════════════════════
  // Databases
  // ═══════════════════════════════════════════════════════════════
  {
    key: "postgres",
    registrySearch: "postgres",
    tags: ["postgres", "backend", "database-expert", "data-architect"],
    requiredEnv: ["DATABASE_URL"],
    notes: "PostgreSQL database access",
  },
  {
    key: "mysql",
    registrySearch: "mysql",
    tags: ["mysql", "backend", "database-expert"],
    requiredEnv: ["DATABASE_URL"],
    notes: "MySQL database access",
  },
  {
    key: "sqlite",
    registrySearch: "sqlite",
    tags: ["sqlite", "backend", "database-expert"],
    notes: "SQLite database access",
  },
  {
    key: "mongodb",
    registrySearch: "mongodb",
    tags: ["mongodb", "backend", "database-expert"],
    requiredEnv: ["MONGODB_URI"],
    notes: "MongoDB database access",
  },
  {
    key: "redis",
    registrySearch: "redis",
    tags: ["redis", "backend", "performance"],
    requiredEnv: ["REDIS_URL"],
    notes: "Redis cache and data store access",
  },

  // ═══════════════════════════════════════════════════════════════
  // Database Platforms / BaaS
  // ═══════════════════════════════════════════════════════════════
  {
    key: "supabase",
    registrySearch: "supabase",
    tags: ["supabase", "postgres", "full-stack", "auth", "realtime"],
    requiredEnv: ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"],
    notes: "Supabase backend access",
  },
  {
    key: "neon",
    registrySearch: "neon",
    tags: ["neon", "postgres", "backend", "serverless"],
    requiredEnv: ["DATABASE_URL"],
    notes: "Neon serverless Postgres",
  },
  {
    key: "firebase",
    registrySearch: "firebase",
    tags: ["firebase", "backend", "auth", "realtime"],
    requiredEnv: ["GOOGLE_APPLICATION_CREDENTIALS"],
    notes: "Firebase services access",
  },
  {
    key: "planetscale",
    registrySearch: "planetscale",
    tags: ["planetscale", "mysql", "backend", "serverless"],
    requiredEnv: ["DATABASE_URL"],
    notes: "PlanetScale serverless MySQL",
  },
  {
    key: "turso",
    registrySearch: "turso",
    tags: ["turso", "sqlite", "backend", "edge"],
    requiredEnv: ["TURSO_DATABASE_URL", "TURSO_AUTH_TOKEN"],
    notes: "Turso edge SQLite",
  },

  // ═══════════════════════════════════════════════════════════════
  // Observability
  // ═══════════════════════════════════════════════════════════════
  {
    key: "sentry",
    registrySearch: "sentry",
    tags: ["sentry", "observability", "monitoring", "backend", "devops-engineer"],
    requiredEnv: ["SENTRY_AUTH_TOKEN"],
    notes: "Sentry error tracking",
  },
  {
    key: "datadog",
    registrySearch: "datadog",
    tags: ["datadog", "observability", "monitoring", "devops-engineer"],
    requiredEnv: ["DD_API_KEY"],
    notes: "Datadog monitoring",
  },

  // ═══════════════════════════════════════════════════════════════
  // Testing
  // ═══════════════════════════════════════════════════════════════
  {
    key: "playwright",
    registrySearch: "playwright",
    tags: ["playwright", "testing", "e2e", "frontend", "qa-engineer"],
    notes: "Playwright browser automation",
  },
  {
    key: "puppeteer",
    registrySearch: "puppeteer",
    tags: ["puppeteer", "testing", "e2e", "frontend"],
    notes: "Puppeteer browser automation",
  },

  // ═══════════════════════════════════════════════════════════════
  // Cloud Platforms
  // ═══════════════════════════════════════════════════════════════
  {
    key: "aws",
    registrySearch: "aws",
    tags: ["aws", "devops-engineer", "lambda", "serverless"],
    requiredEnv: ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY"],
    notes: "AWS services access",
  },
  {
    key: "gcp",
    registrySearch: "gcp",
    tags: ["gcp", "devops-engineer", "serverless"],
    requiredEnv: ["GOOGLE_APPLICATION_CREDENTIALS"],
    notes: "Google Cloud Platform access",
  },
  {
    key: "cloudflare",
    registrySearch: "cloudflare",
    tags: ["cloudflare", "edge", "serverless", "devops-engineer"],
    requiredEnv: ["CLOUDFLARE_API_TOKEN"],
    notes: "Cloudflare Workers and Pages",
  },
  {
    key: "vercel",
    registrySearch: "vercel",
    tags: ["vercel", "frontend", "next", "devops-engineer"],
    requiredEnv: ["VERCEL_TOKEN"],
    notes: "Vercel deployment and hosting",
  },

  // ═══════════════════════════════════════════════════════════════
  // Documentation / Knowledge
  // ═══════════════════════════════════════════════════════════════
  {
    key: "notion",
    registrySearch: "notion",
    tags: ["docs", "technical-writer", "communication"],
    requiredEnv: ["NOTION_API_KEY"],
    notes: "Notion workspace access",
  },
  {
    key: "confluence",
    registrySearch: "confluence",
    tags: ["docs", "technical-writer", "communication"],
    requiredEnv: ["CONFLUENCE_API_TOKEN"],
    notes: "Confluence documentation",
  },

  // ═══════════════════════════════════════════════════════════════
  // Communication
  // ═══════════════════════════════════════════════════════════════
  {
    key: "slack",
    registrySearch: "slack",
    tags: ["communication", "devops-engineer"],
    requiredEnv: ["SLACK_BOT_TOKEN"],
    notes: "Slack messaging integration",
  },
  {
    key: "discord",
    registrySearch: "discord",
    tags: ["communication", "developer-advocate"],
    requiredEnv: ["DISCORD_BOT_TOKEN"],
    notes: "Discord bot integration",
  },

  // ═══════════════════════════════════════════════════════════════
  // AI / LLM Services
  // ═══════════════════════════════════════════════════════════════
  {
    key: "openai",
    registrySearch: "openai",
    tags: ["ai", "llm", "openai"],
    requiredEnv: ["OPENAI_API_KEY"],
    notes: "OpenAI API access",
  },
  {
    key: "pinecone",
    registrySearch: "pinecone",
    tags: ["vector-db", "ai", "rag", "pinecone", "embeddings"],
    requiredEnv: ["PINECONE_API_KEY"],
    notes: "Pinecone vector database",
  },
  {
    key: "weaviate",
    registrySearch: "weaviate",
    tags: ["vector-db", "ai", "rag", "weaviate", "embeddings"],
    requiredEnv: ["WEAVIATE_API_KEY"],
    notes: "Weaviate vector database",
  },

  // ═══════════════════════════════════════════════════════════════
  // File System / Storage
  // ═══════════════════════════════════════════════════════════════
  {
    key: "filesystem",
    registrySearch: "filesystem",
    tags: ["backend", "devops-engineer"],
    notes: "Local filesystem access",
  },
  {
    key: "s3",
    registrySearch: "s3",
    tags: ["aws", "backend", "devops-engineer"],
    requiredEnv: ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY"],
    notes: "AWS S3 storage access",
  },

  // ═══════════════════════════════════════════════════════════════
  // Search
  // ═══════════════════════════════════════════════════════════════
  {
    key: "elasticsearch",
    registrySearch: "elasticsearch",
    tags: ["elasticsearch", "backend", "search"],
    requiredEnv: ["ELASTICSEARCH_URL"],
    notes: "Elasticsearch search engine",
  },
  {
    key: "algolia",
    registrySearch: "algolia",
    tags: ["frontend", "search", "full-stack"],
    requiredEnv: ["ALGOLIA_API_KEY", "ALGOLIA_APP_ID"],
    notes: "Algolia search service",
  },

  // ═══════════════════════════════════════════════════════════════
  // Payments
  // ═══════════════════════════════════════════════════════════════
  {
    key: "stripe",
    registrySearch: "stripe",
    tags: ["stripe", "ecommerce", "backend"],
    requiredEnv: ["STRIPE_SECRET_KEY"],
    notes: "Stripe payment processing",
  },

  // ═══════════════════════════════════════════════════════════════
  // Email
  // ═══════════════════════════════════════════════════════════════
  {
    key: "sendgrid",
    registrySearch: "sendgrid",
    tags: ["backend", "communication", "marketing"],
    requiredEnv: ["SENDGRID_API_KEY"],
    notes: "SendGrid email service",
  },
  {
    key: "resend",
    registrySearch: "resend",
    tags: ["backend", "communication"],
    requiredEnv: ["RESEND_API_KEY"],
    notes: "Resend email service",
  },

  // ═══════════════════════════════════════════════════════════════
  // Authentication Providers
  // ═══════════════════════════════════════════════════════════════
  {
    key: "auth0",
    registrySearch: "auth0",
    tags: ["auth", "auth0", "security", "backend"],
    requiredEnv: ["AUTH0_DOMAIN", "AUTH0_CLIENT_ID", "AUTH0_CLIENT_SECRET"],
    notes: "Auth0 identity management",
  },
  {
    key: "clerk",
    registrySearch: "clerk",
    tags: ["auth", "clerk", "security", "full-stack"],
    requiredEnv: ["CLERK_SECRET_KEY"],
    notes: "Clerk authentication",
  },

  // ═══════════════════════════════════════════════════════════════
  // CMS
  // ═══════════════════════════════════════════════════════════════
  {
    key: "sanity",
    registrySearch: "sanity",
    tags: ["sanity", "cms", "full-stack"],
    requiredEnv: ["SANITY_PROJECT_ID", "SANITY_API_TOKEN"],
    notes: "Sanity CMS access",
  },
  {
    key: "contentful",
    registrySearch: "contentful",
    tags: ["contentful", "cms", "full-stack"],
    requiredEnv: ["CONTENTFUL_SPACE_ID", "CONTENTFUL_ACCESS_TOKEN"],
    notes: "Contentful CMS access",
  },

  // ═══════════════════════════════════════════════════════════════
  // DevOps Tools
  // ═══════════════════════════════════════════════════════════════
  {
    key: "docker",
    registrySearch: "docker",
    tags: ["docker", "devops-engineer", "kubernetes"],
    notes: "Docker container management",
  },
  {
    key: "kubernetes",
    registrySearch: "kubernetes",
    tags: ["kubernetes", "devops-engineer", "docker"],
    notes: "Kubernetes cluster management",
  },
  {
    key: "terraform",
    registrySearch: "terraform",
    tags: ["terraform", "devops-engineer", "aws", "gcp", "azure"],
    notes: "Terraform infrastructure as code",
  },

  // ═══════════════════════════════════════════════════════════════
  // Browser Automation
  // ═══════════════════════════════════════════════════════════════
  {
    key: "browserbase",
    registrySearch: "browserbase",
    tags: ["testing", "e2e", "frontend", "qa-engineer"],
    requiredEnv: ["BROWSERBASE_API_KEY"],
    notes: "Browserbase cloud browser automation",
  },

  // ═══════════════════════════════════════════════════════════════
  // Time / Scheduling
  // ═══════════════════════════════════════════════════════════════
  {
    key: "linear",
    registrySearch: "linear",
    tags: ["communication", "devops-engineer", "release-manager"],
    requiredEnv: ["LINEAR_API_KEY"],
    notes: "Linear project management",
  },

  // ═══════════════════════════════════════════════════════════════
  // Additional Cloud Platforms
  // ═══════════════════════════════════════════════════════════════
  {
    key: "azure",
    registrySearch: "azure",
    tags: ["azure", "devops-engineer", "serverless"],
    requiredEnv: ["AZURE_SUBSCRIPTION_ID"],
    notes: "Microsoft Azure services access",
  },
  {
    key: "digitalocean",
    registrySearch: "digitalocean",
    tags: ["digitalocean", "devops-engineer"],
    requiredEnv: ["DIGITALOCEAN_TOKEN"],
    notes: "DigitalOcean cloud platform",
  },
  {
    key: "fly",
    registrySearch: "fly",
    tags: ["fly", "devops-engineer", "edge"],
    requiredEnv: ["FLY_API_TOKEN"],
    notes: "Fly.io edge deployment",
  },
  {
    key: "render",
    registrySearch: "render",
    tags: ["render", "devops-engineer"],
    requiredEnv: ["RENDER_API_KEY"],
    notes: "Render cloud platform",
  },
  {
    key: "railway",
    registrySearch: "railway",
    tags: ["railway", "devops-engineer"],
    requiredEnv: ["RAILWAY_TOKEN"],
    notes: "Railway deployment platform",
  },
  {
    key: "heroku",
    registrySearch: "heroku",
    tags: ["heroku", "devops-engineer"],
    requiredEnv: ["HEROKU_API_KEY"],
    notes: "Heroku platform",
  },
  {
    key: "netlify",
    registrySearch: "netlify",
    tags: ["netlify", "frontend", "devops-engineer"],
    requiredEnv: ["NETLIFY_AUTH_TOKEN"],
    notes: "Netlify hosting and deployment",
  },

  // ═══════════════════════════════════════════════════════════════
  // Web / Search / Fetch
  // ═══════════════════════════════════════════════════════════════
  {
    key: "brave-search",
    registrySearch: "brave search",
    tags: ["search", "backend"],
    requiredEnv: ["BRAVE_API_KEY"],
    notes: "Brave Search API integration",
  },
  {
    key: "fetch",
    registrySearch: "fetch",
    tags: ["rest", "backend"],
    notes: "Outbound HTTP fetch; constrain domains/egress where possible",
  },
  {
    key: "firecrawl",
    registrySearch: "firecrawl",
    tags: ["backend"],
    requiredEnv: ["FIRECRAWL_API_KEY"],
    notes: "Web crawling and scraping",
  },

  // ═══════════════════════════════════════════════════════════════
  // Design / UI Tools
  // ═══════════════════════════════════════════════════════════════
  {
    key: "figma",
    registrySearch: "figma",
    tags: ["ui", "frontend"],
    requiredEnv: ["FIGMA_ACCESS_TOKEN"],
    notes: "Figma design platform integration",
  },

  // ═══════════════════════════════════════════════════════════════
  // Communication / Calendar
  // ═══════════════════════════════════════════════════════════════
  {
    key: "gmail",
    registrySearch: "gmail",
    tags: ["communication"],
    requiredEnv: ["GOOGLE_APPLICATION_CREDENTIALS"],
    notes: "Gmail email integration",
  },
  {
    key: "google-calendar",
    registrySearch: "google calendar",
    tags: ["communication"],
    requiredEnv: ["GOOGLE_APPLICATION_CREDENTIALS"],
    notes: "Google Calendar integration",
  },
  {
    key: "jira",
    registrySearch: "jira",
    tags: ["communication", "devops-engineer"],
    requiredEnv: ["JIRA_API_TOKEN", "JIRA_EMAIL", "JIRA_HOST"],
    notes: "Jira project management",
  },

  // ═══════════════════════════════════════════════════════════════
  // Version Control
  // ═══════════════════════════════════════════════════════════════
  {
    key: "git",
    registrySearch: "git",
    tags: ["git", "devops-engineer"],
    notes: "Git repository access; avoid on untrusted repos",
  },

  // ═══════════════════════════════════════════════════════════════
  // Observability (Additional)
  // ═══════════════════════════════════════════════════════════════
  {
    key: "grafana",
    registrySearch: "grafana",
    tags: ["grafana", "monitoring", "observability"],
    requiredEnv: ["GRAFANA_API_KEY"],
    notes: "Grafana dashboards and monitoring",
  },
  {
    key: "prometheus",
    registrySearch: "prometheus",
    tags: ["prometheus", "monitoring", "observability"],
    requiredEnv: ["PROMETHEUS_URL"],
    notes: "Prometheus metrics",
  },
  {
    key: "opentelemetry",
    registrySearch: "opentelemetry",
    tags: ["opentelemetry", "monitoring", "tracing", "observability"],
    notes: "OpenTelemetry observability",
  },
  {
    key: "newrelic",
    registrySearch: "newrelic",
    tags: ["newrelic", "monitoring", "observability"],
    requiredEnv: ["NEW_RELIC_API_KEY"],
    notes: "New Relic monitoring",
  },

  // ═══════════════════════════════════════════════════════════════
  // Documentation / Content
  // ═══════════════════════════════════════════════════════════════
  {
    key: "context7",
    registrySearch: "context7",
    tags: ["ai", "llm"],
    notes: "Documentation retrieval for accurate code usage",
  },
  {
    key: "markitdown",
    registrySearch: "markitdown",
    tags: ["markdown"],
    notes: "File conversion to Markdown; sandbox untrusted documents",
  },

  // ═══════════════════════════════════════════════════════════════
  // DevOps / IaC (Additional)
  // ═══════════════════════════════════════════════════════════════
  {
    key: "ansible",
    registrySearch: "ansible",
    tags: ["ansible", "devops-engineer"],
    notes: "Ansible automation",
  },
  {
    key: "pulumi",
    registrySearch: "pulumi",
    tags: ["pulumi", "devops-engineer"],
    requiredEnv: ["PULUMI_ACCESS_TOKEN"],
    notes: "Pulumi infrastructure as code",
  },
  {
    key: "circleci",
    registrySearch: "circleci",
    tags: ["circleci", "ci", "cd", "devops-engineer"],
    requiredEnv: ["CIRCLECI_TOKEN"],
    notes: "CircleCI CI/CD",
  },
  {
    key: "github-actions",
    registrySearch: "github actions",
    tags: ["github-actions", "ci", "cd", "devops-engineer"],
    requiredEnv: ["GITHUB_TOKEN"],
    notes: "GitHub Actions CI/CD",
  },
  {
    key: "gitlab-ci",
    registrySearch: "gitlab ci",
    tags: ["gitlab-ci", "ci", "cd", "devops-engineer"],
    requiredEnv: ["GITLAB_TOKEN"],
    notes: "GitLab CI/CD",
  },

  // ═══════════════════════════════════════════════════════════════
  // AI / LLM (Additional)
  // ═══════════════════════════════════════════════════════════════
  {
    key: "anthropic",
    registrySearch: "anthropic",
    tags: ["anthropic", "ai", "llm"],
    requiredEnv: ["ANTHROPIC_API_KEY"],
    notes: "Anthropic Claude API",
  },
  {
    key: "langchain",
    registrySearch: "langchain",
    tags: ["langchain", "ai", "llm", "rag"],
    notes: "LangChain AI framework",
  },
  {
    key: "llamaindex",
    registrySearch: "llamaindex",
    tags: ["llamaindex", "ai", "llm", "rag"],
    notes: "LlamaIndex data framework",
  },
  {
    key: "chromadb",
    registrySearch: "chromadb",
    tags: ["chromadb", "vector-db", "ai", "rag", "embeddings"],
    notes: "ChromaDB vector database",
  },

  // ═══════════════════════════════════════════════════════════════
  // Databases (Additional)
  // ═══════════════════════════════════════════════════════════════
  {
    key: "dynamodb",
    registrySearch: "dynamodb",
    tags: ["dynamodb", "aws", "backend", "database-expert"],
    requiredEnv: ["AWS_ACCESS_KEY_ID", "AWS_SECRET_ACCESS_KEY"],
    notes: "AWS DynamoDB access",
  },
  {
    key: "cassandra",
    registrySearch: "cassandra",
    tags: ["cassandra", "backend", "database-expert"],
    requiredEnv: ["CASSANDRA_HOST"],
    notes: "Cassandra database access",
  },
  {
    key: "convex",
    registrySearch: "convex",
    tags: ["convex", "backend", "database-expert"],
    requiredEnv: ["CONVEX_DEPLOYMENT"],
    notes: "Convex backend platform",
  },
  {
    key: "appwrite",
    registrySearch: "appwrite",
    tags: ["appwrite", "backend", "database-expert"],
    requiredEnv: ["APPWRITE_ENDPOINT", "APPWRITE_PROJECT_ID", "APPWRITE_API_KEY"],
    notes: "Appwrite backend as a service",
  },
  {
    key: "xata",
    registrySearch: "xata",
    tags: ["xata", "backend", "database-expert"],
    requiredEnv: ["XATA_API_KEY"],
    notes: "Xata serverless database",
  },

  // ═══════════════════════════════════════════════════════════════
  // ORMs / Query Builders
  // ═══════════════════════════════════════════════════════════════
  {
    key: "prisma",
    registrySearch: "prisma",
    tags: ["prisma", "backend", "database-expert"],
    requiredEnv: ["DATABASE_URL"],
    notes: "Prisma ORM",
  },
  {
    key: "drizzle",
    registrySearch: "drizzle",
    tags: ["drizzle", "backend", "database-expert"],
    requiredEnv: ["DATABASE_URL"],
    notes: "Drizzle ORM",
  },
  {
    key: "sequelize",
    registrySearch: "sequelize",
    tags: ["sequelize", "backend", "database-expert"],
    requiredEnv: ["DATABASE_URL"],
    notes: "Sequelize ORM",
  },
  {
    key: "typeorm",
    registrySearch: "typeorm",
    tags: ["typeorm", "backend", "database-expert"],
    requiredEnv: ["DATABASE_URL"],
    notes: "TypeORM",
  },
  {
    key: "knex",
    registrySearch: "knex",
    tags: ["knex", "backend", "database-expert"],
    requiredEnv: ["DATABASE_URL"],
    notes: "Knex.js query builder",
  },
  {
    key: "kysely",
    registrySearch: "kysely",
    tags: ["kysely", "backend", "database-expert"],
    requiredEnv: ["DATABASE_URL"],
    notes: "Kysely type-safe SQL query builder",
  },
  {
    key: "sqlalchemy",
    registrySearch: "sqlalchemy",
    tags: ["sqlalchemy", "backend", "database-expert", "python"],
    requiredEnv: ["DATABASE_URL"],
    notes: "SQLAlchemy ORM for Python",
  },

  // ═══════════════════════════════════════════════════════════════
  // Testing (Additional)
  // ═══════════════════════════════════════════════════════════════
  {
    key: "cypress",
    registrySearch: "cypress",
    tags: ["cypress", "testing", "e2e", "qa-engineer"],
    notes: "Cypress end-to-end testing",
  },
  {
    key: "jest",
    registrySearch: "jest",
    tags: ["jest", "testing", "qa-engineer"],
    notes: "Jest testing framework",
  },
  {
    key: "vitest",
    registrySearch: "vitest",
    tags: ["vitest", "testing", "qa-engineer"],
    notes: "Vitest testing framework",
  },
  {
    key: "pytest",
    registrySearch: "pytest",
    tags: ["pytest", "testing", "qa-engineer", "python"],
    notes: "pytest testing framework for Python",
  },
  {
    key: "selenium",
    registrySearch: "selenium",
    tags: ["selenium", "testing", "e2e", "qa-engineer"],
    notes: "Selenium browser automation",
  },
  {
    key: "testing-library",
    registrySearch: "testing library",
    tags: ["testing-library", "testing", "qa-engineer"],
    notes: "Testing Library utilities",
  },
  {
    key: "msw",
    registrySearch: "msw",
    tags: ["msw", "testing", "qa-engineer"],
    notes: "Mock Service Worker for API mocking",
  },

  // ═══════════════════════════════════════════════════════════════
  // Authentication (Additional)
  // ═══════════════════════════════════════════════════════════════
  {
    key: "nextauth",
    registrySearch: "nextauth",
    tags: ["nextauth", "auth", "security", "next", "react"],
    notes: "NextAuth.js authentication",
  },
  {
    key: "lucia",
    registrySearch: "lucia",
    tags: ["lucia", "auth", "security"],
    notes: "Lucia authentication library",
  },
  {
    key: "better-auth",
    registrySearch: "better auth",
    tags: ["better-auth", "auth", "security"],
    notes: "Better Auth authentication library",
  },
  {
    key: "passport",
    registrySearch: "passport",
    tags: ["passport", "auth", "security"],
    notes: "Passport.js authentication middleware",
  },

  // ═══════════════════════════════════════════════════════════════
  // CMS (Additional)
  // ═══════════════════════════════════════════════════════════════
  {
    key: "strapi",
    registrySearch: "strapi",
    tags: ["strapi", "cms", "full-stack"],
    requiredEnv: ["STRAPI_API_TOKEN"],
    notes: "Strapi headless CMS",
  },
  {
    key: "payload",
    registrySearch: "payload",
    tags: ["payload", "cms", "full-stack"],
    notes: "Payload CMS",
  },
  {
    key: "keystonejs",
    registrySearch: "keystonejs",
    tags: ["keystonejs", "cms", "full-stack"],
    notes: "Keystone.js CMS",
  },

  // ═══════════════════════════════════════════════════════════════
  // E-commerce (Additional)
  // ═══════════════════════════════════════════════════════════════
  {
    key: "shopify",
    registrySearch: "shopify",
    tags: ["shopify", "ecommerce", "full-stack"],
    requiredEnv: ["SHOPIFY_ACCESS_TOKEN", "SHOPIFY_STORE_DOMAIN"],
    notes: "Shopify e-commerce integration",
  },
  {
    key: "medusa",
    registrySearch: "medusa",
    tags: ["medusa", "ecommerce", "full-stack"],
    notes: "Medusa e-commerce platform",
  },

  // ═══════════════════════════════════════════════════════════════
  // Real-time / Messaging
  // ═══════════════════════════════════════════════════════════════
  {
    key: "kafka",
    registrySearch: "kafka",
    tags: ["kafka", "realtime", "backend"],
    requiredEnv: ["KAFKA_BROKERS"],
    notes: "Apache Kafka messaging",
  },
  {
    key: "rabbitmq",
    registrySearch: "rabbitmq",
    tags: ["rabbitmq", "realtime", "backend"],
    requiredEnv: ["RABBITMQ_URL"],
    notes: "RabbitMQ message broker",
  },
  {
    key: "nats",
    registrySearch: "nats",
    tags: ["nats", "realtime", "backend"],
    requiredEnv: ["NATS_URL"],
    notes: "NATS messaging system",
  },
  {
    key: "pusher",
    registrySearch: "pusher",
    tags: ["pusher", "realtime", "backend"],
    requiredEnv: ["PUSHER_APP_ID", "PUSHER_KEY", "PUSHER_SECRET"],
    notes: "Pusher real-time messaging",
  },
  {
    key: "socket-io",
    registrySearch: "socket io",
    tags: ["socket-io", "realtime", "backend"],
    notes: "Socket.IO real-time communication",
  },

  // ═══════════════════════════════════════════════════════════════
  // API Protocols
  // ═══════════════════════════════════════════════════════════════
  {
    key: "graphql",
    registrySearch: "graphql",
    tags: ["graphql", "backend", "api"],
    notes: "GraphQL API integration",
  },
  {
    key: "grpc",
    registrySearch: "grpc",
    tags: ["grpc", "backend", "api"],
    notes: "gRPC protocol integration",
  },
  {
    key: "trpc",
    registrySearch: "trpc",
    tags: ["trpc", "full-stack", "api"],
    notes: "tRPC type-safe APIs",
  },
  {
    key: "openapi",
    registrySearch: "openapi",
    tags: ["openapi", "rest", "api"],
    notes: "OpenAPI specification integration",
  },

  // ═══════════════════════════════════════════════════════════════
  // Documentation Tools
  // ═══════════════════════════════════════════════════════════════
  {
    key: "docusaurus",
    registrySearch: "docusaurus",
    tags: ["docusaurus", "markdown", "technical-writer"],
    notes: "Docusaurus documentation framework",
  },
  {
    key: "nextra",
    registrySearch: "nextra",
    tags: ["nextra", "next", "markdown", "technical-writer"],
    notes: "Nextra documentation framework",
  },
  {
    key: "vitepress",
    registrySearch: "vitepress",
    tags: ["vitepress", "vue", "markdown", "technical-writer"],
    notes: "VitePress documentation framework",
  },
];

/**
 * Get all MCP servers from the catalog
 */
export function getMcpCatalog(): McpCatalogEntry[] {
  return MCP_CATALOG_SEED;
}

/**
 * Find an MCP server by key
 */
export function findMcpByKey(key: string): McpCatalogEntry | undefined {
  return MCP_CATALOG_SEED.find((m) => m.key === key);
}

/**
 * Find MCP servers by tag
 */
export function findMcpByTag(tag: string): McpCatalogEntry[] {
  return MCP_CATALOG_SEED.filter((m) => m.tags.includes(tag as never));
}
