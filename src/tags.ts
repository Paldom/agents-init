/**
 * Comprehensive tag taxonomy for agents-init
 * Tags are organized by category but stored as a flat allowlist
 * All tag-based selections (skills, MCP, subagents) use this same taxonomy
 */

export const TAGS = [
  // ═══════════════════════════════════════════════════════════════
  // Languages / Runtimes
  // ═══════════════════════════════════════════════════════════════
  "javascript",
  "typescript",
  "node",
  "bun",
  "deno",
  "python",
  "go",
  "rust",
  "java",
  "kotlin",
  "kmp",
  "swift",
  "csharp",
  "dotnet",
  "php",
  "ruby",
  "elixir",

  // ═══════════════════════════════════════════════════════════════
  // Frontend Frameworks
  // ═══════════════════════════════════════════════════════════════
  "react",
  "next",
  "remix",
  "astro",
  "vue",
  "nuxt",
  "svelte",
  "sveltekit",
  "angular",
  "solid",
  "qwik",
  "htmx",
  "alpine",

  // ═══════════════════════════════════════════════════════════════
  // Mobile / Desktop
  // ═══════════════════════════════════════════════════════════════
  "mobile",
  "desktop",
  "react-native",
  "expo",
  "flutter",
  "android",
  "ios",
  "swiftui",
  "electron",
  "tauri",

  // ═══════════════════════════════════════════════════════════════
  // Backend Frameworks
  // ═══════════════════════════════════════════════════════════════
  "express",
  "fastify",
  "nestjs",
  "koa",
  "hono",
  "elysia",
  "django",
  "flask",
  "fastapi",
  "rails",
  "laravel",
  "spring",
  "gin",
  "fiber",
  "actix",
  "axum",
  "phoenix",

  // ═══════════════════════════════════════════════════════════════
  // Styling / UI / UX
  // ═══════════════════════════════════════════════════════════════
  "ui",
  "ux",
  "ui-designer",
  "ux-designer",
  "design-system",
  "tailwind",
  "shadcn",
  "mui",
  "chakra",
  "radix",
  "storybook",
  "a11y",
  "i18n",
  "seo",
  "performance",
  "animation",
  "framer-motion",
  "css",
  "game-dev",
  "automation",
  "css",
  "sass",
  "styled-components",

  // ═══════════════════════════════════════════════════════════════
  // Charting / Data Visualization
  // ═══════════════════════════════════════════════════════════════
  "charting",
  "data-viz",
  "d3",
  "plotly",
  "recharts",
  "chart-js",
  "visx",
  "nivo",
  "echarts",

  // ═══════════════════════════════════════════════════════════════
  // API Styles / Architecture
  // ═══════════════════════════════════════════════════════════════
  "frontend",
  "backend",
  "full-stack",
  "rest",
  "graphql",
  "trpc",
  "grpc",
  "openapi",
  "websocket",
  "sse",
  "api",

  // ═══════════════════════════════════════════════════════════════
  // Data / Database / ORM
  // ═══════════════════════════════════════════════════════════════
  "postgres",
  "mysql",
  "sqlite",
  "mongodb",
  "redis",
  "dynamodb",
  "cassandra",
  "elasticsearch",
  "prisma",
  "drizzle",
  "sequelize",
  "typeorm",
  "sqlalchemy",
  "knex",
  "kysely",

  // ═══════════════════════════════════════════════════════════════
  // Database Platforms / BaaS
  // ═══════════════════════════════════════════════════════════════
  "neon",
  "supabase",
  "firebase",
  "planetscale",
  "turso",
  "xata",
  "convex",
  "appwrite",

  // ═══════════════════════════════════════════════════════════════
  // Platforms / Hosting
  // ═══════════════════════════════════════════════════════════════
  "vercel",
  "netlify",
  "cloudflare",
  "aws",
  "gcp",
  "azure",
  "fly",
  "render",
  "heroku",
  "railway",
  "digitalocean",
  "serverless",
  "edge",
  "lambda",

  // ═══════════════════════════════════════════════════════════════
  // DevOps / Tooling
  // ═══════════════════════════════════════════════════════════════
  "docker",
  "kubernetes",
  "terraform",
  "pulumi",
  "ansible",
  "github-actions",
  "gitlab-ci",
  "circleci",
  "ci",
  "cd",
  "git",

  // ═══════════════════════════════════════════════════════════════
  // Monorepo
  // ═══════════════════════════════════════════════════════════════
  "monorepo",
  "turborepo",
  "nx",
  "bazel",
  "lerna",
  "pnpm-workspace",

  // ═══════════════════════════════════════════════════════════════
  // Testing / Quality
  // ═══════════════════════════════════════════════════════════════
  "testing",
  "unit-tests",
  "integration-tests",
  "e2e",
  "jest",
  "vitest",
  "pytest",
  "playwright",
  "cypress",
  "puppeteer",
  "selenium",
  "testing-library",
  "msw",

  // ═══════════════════════════════════════════════════════════════
  // Linting / Formatting
  // ═══════════════════════════════════════════════════════════════
  "lint",
  "eslint",
  "prettier",
  "biome",
  "ruff",
  "stylelint",
  "commitlint",
  "husky",

  // ═══════════════════════════════════════════════════════════════
  // Security / Auth / Compliance
  // ═══════════════════════════════════════════════════════════════
  "auth",
  "oauth",
  "jwt",
  "security",
  "compliance",
  "clerk",
  "auth0",
  "nextauth",
  "passport",
  "lucia",
  "better-auth",

  // ═══════════════════════════════════════════════════════════════
  // Observability
  // ═══════════════════════════════════════════════════════════════
  "observability",
  "sentry",
  "opentelemetry",
  "datadog",
  "prometheus",
  "grafana",
  "newrelic",
  "logging",
  "monitoring",
  "tracing",

  // ═══════════════════════════════════════════════════════════════
  // AI / Agents / LLM
  // ═══════════════════════════════════════════════════════════════
  "ai",
  "llm",
  "agents",
  "mcp",
  "rag",
  "langchain",
  "llamaindex",
  "openai",
  "anthropic",
  "embeddings",
  "vector-db",
  "pinecone",
  "weaviate",
  "chromadb",

  // ═══════════════════════════════════════════════════════════════
  // Roles (align with VoltAgent subagent names)
  // ═══════════════════════════════════════════════════════════════
  "api-designer",
  "backend-developer",
  "frontend-developer",
  "fullstack-developer",
  "devops-engineer",
  "database-expert",
  "data-architect",
  "qa-engineer",
  "test-writer",
  "release-manager",
  "technical-writer",
  "developer-advocate",
  "security-engineer",
  "performance-engineer",
  "mobile-developer",

  // ═══════════════════════════════════════════════════════════════
  // Docs / Content
  // ═══════════════════════════════════════════════════════════════
  "docs",
  "markdown",
  "mdx",
  "diagrams",
  "communication",
  "marketing",
  "docusaurus",
  "nextra",
  "vitepress",

  // ═══════════════════════════════════════════════════════════════
  // State Management
  // ═══════════════════════════════════════════════════════════════
  "redux",
  "zustand",
  "jotai",
  "recoil",
  "mobx",
  "tanstack-query",
  "swr",

  // ═══════════════════════════════════════════════════════════════
  // Build Tools / Bundlers
  // ═══════════════════════════════════════════════════════════════
  "vite",
  "webpack",
  "esbuild",
  "rollup",
  "parcel",
  "swc",

  // ═══════════════════════════════════════════════════════════════
  // CMS / Content
  // ═══════════════════════════════════════════════════════════════
  "cms",
  "sanity",
  "contentful",
  "strapi",
  "payload",
  "keystonejs",

  // ═══════════════════════════════════════════════════════════════
  // E-commerce
  // ═══════════════════════════════════════════════════════════════
  "ecommerce",
  "shopify",
  "stripe",
  "medusa",

  // ═══════════════════════════════════════════════════════════════
  // Search
  // ═══════════════════════════════════════════════════════════════
  "search",
  "algolia",
  "meilisearch",

  // ═══════════════════════════════════════════════════════════════
  // Real-time / Messaging
  // ═══════════════════════════════════════════════════════════════
  "realtime",
  "pusher",
  "socket-io",
  "kafka",
  "rabbitmq",
  "nats",
] as const;

export type Tag = (typeof TAGS)[number];

/**
 * Tag categories for documentation and UI organization
 */
export const TAG_CATEGORIES: Record<string, readonly Tag[]> = {
  "Languages & Runtimes": [
    "javascript",
    "typescript",
    "node",
    "bun",
    "deno",
    "python",
    "go",
    "rust",
    "java",
    "kotlin",
    "kmp",
    "swift",
    "csharp",
    "dotnet",
    "php",
    "ruby",
    "elixir",
  ],
  "Frontend Frameworks": [
    "react",
    "next",
    "remix",
    "astro",
    "vue",
    "nuxt",
    "svelte",
    "sveltekit",
    "angular",
    "solid",
    "qwik",
    "htmx",
    "alpine",
  ],
  "Mobile & Desktop": [
    "react-native",
    "expo",
    "flutter",
    "android",
    "ios",
    "swiftui",
    "electron",
    "tauri",
  ],
  "Backend Frameworks": [
    "express",
    "fastify",
    "nestjs",
    "koa",
    "hono",
    "elysia",
    "django",
    "flask",
    "fastapi",
    "rails",
    "laravel",
    "spring",
    "gin",
    "fiber",
    "actix",
    "axum",
    "phoenix",
  ],
  "Databases & BaaS": [
    "postgres",
    "mysql",
    "sqlite",
    "mongodb",
    "redis",
    "dynamodb",
    "cassandra",
    "elasticsearch",
    "prisma",
    "drizzle",
    "sequelize",
    "typeorm",
    "sqlalchemy",
    "knex",
    "kysely",
    "neon",
    "supabase",
    "firebase",
    "planetscale",
    "turso",
    "xata",
    "convex",
    "appwrite",
  ],
  "Styling & UI": [
    "ui",
    "ux",
    "design-system",
    "tailwind",
    "shadcn",
    "mui",
    "chakra",
    "radix",
    "storybook",
    "a11y",
    "animation",
    "css",
    "game-dev",
    "automation",
  ],
  "Testing & Quality": [
    "testing",
    "unit-tests",
    "integration-tests",
    "e2e",
    "jest",
    "vitest",
    "pytest",
    "playwright",
    "cypress",
    "puppeteer",
    "selenium",
    "testing-library",
    "msw",
    "lint",
    "eslint",
    "prettier",
    "biome",
    "ruff",
  ],
  "DevOps & Platforms": [
    "docker",
    "kubernetes",
    "terraform",
    "pulumi",
    "ansible",
    "github-actions",
    "gitlab-ci",
    "circleci",
    "ci",
    "cd",
    "vercel",
    "netlify",
    "cloudflare",
    "aws",
    "gcp",
    "azure",
    "fly",
    "render",
    "railway",
  ],
  "AI & Agents": [
    "ai",
    "llm",
    "agents",
    "mcp",
    "rag",
    "langchain",
    "llamaindex",
    "openai",
    "anthropic",
    "embeddings",
    "vector-db",
    "pinecone",
    "weaviate",
    "chromadb",
  ],
  Roles: [
    "api-designer",
    "backend-developer",
    "frontend-developer",
    "fullstack-developer",
    "devops-engineer",
    "database-expert",
    "data-architect",
    "qa-engineer",
    "test-writer",
    "release-manager",
    "technical-writer",
    "developer-advocate",
    "security-engineer",
    "performance-engineer",
    "mobile-developer",
  ],
};

/**
 * Validate if a string is a valid tag
 */
export function isValidTag(tag: string): tag is Tag {
  return TAGS.includes(tag as Tag);
}

/**
 * Filter an array of strings to only valid tags
 */
export function filterValidTags(tags: string[]): Tag[] {
  return tags.filter(isValidTag);
}
