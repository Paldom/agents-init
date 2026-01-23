import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, basename, extname, relative } from "node:path";
import ignore, { type Ignore } from "ignore";
import type { RepoProfile, McpConfig } from "../types.js";
import { parseJsonSafe } from "../utils.js";

/**
 * Configuration for repo analysis
 */
export interface AnalyzerOptions {
  /** Root directory to analyze */
  root: string;
  /** Maximum depth for directory traversal */
  maxDepth?: number;
  /** Maximum number of files to list */
  maxFiles?: number;
  /** Verbose logging */
  verbose?: boolean;
}

/**
 * Package.json structure (partial)
 */
interface PackageJson {
  name?: string;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  scripts?: Record<string, string>;
  workspaces?: string[] | { packages: string[] };
}

/**
 * Analyze a repository to build a RepoProfile
 */
export async function analyzeRepo(options: AnalyzerOptions): Promise<RepoProfile> {
  const { root, maxDepth = 5, maxFiles = 500, verbose = false } = options;

  const log = verbose ? console.log.bind(console) : () => {};

  log(`Analyzing repository at: ${root}`);

  // Initialize gitignore
  const ig = loadGitignore(root);

  // Collect files respecting gitignore
  const files = collectFiles(root, ig, maxDepth, maxFiles);
  log(`Found ${files.length} files`);

  // Detect package managers
  const packageManagers = detectPackageManagers(root, files);
  log(`Package managers: ${packageManagers.join(", ") || "none"}`);

  // Parse package.json if exists
  const packageJson = readPackageJson(root);

  // Extract dependencies
  const dependencies = Object.keys(packageJson?.dependencies || {});
  const devDependencies = Object.keys(packageJson?.devDependencies || {});

  // Detect config files
  const configFiles = detectConfigFiles(files);
  log(`Config files: ${configFiles.join(", ") || "none"}`);

  // Detect frameworks
  const frameworkHints = detectFrameworks(dependencies, devDependencies, configFiles, files);
  log(`Frameworks: ${frameworkHints.join(", ") || "none"}`);

  // Detect databases/ORMs
  const databaseHints = detectDatabases(dependencies, devDependencies, configFiles, files);
  log(`Databases: ${databaseHints.join(", ") || "none"}`);

  // Detect platforms
  const platformHints = detectPlatforms(dependencies, devDependencies, configFiles, files);
  log(`Platforms: ${platformHints.join(", ") || "none"}`);

  // Detect CI/CD
  const cicdHints = detectCiCd(files);
  log(`CI/CD: ${cicdHints.join(", ") || "none"}`);

  // Detect testing
  const testingHints = detectTesting(dependencies, devDependencies, configFiles, files);
  log(`Testing: ${testingHints.join(", ") || "none"}`);

  // Detect languages
  const languages = detectLanguages(files, dependencies, devDependencies);
  log(`Languages: ${languages.join(", ") || "none"}`);

  // Analyze directory structure
  const directoryStructure = analyzeDirectoryStructure(root, files, packageJson);

  // Read existing docs
  const existingDocs = readExistingDocs(root);

  // Read existing MCP config
  const existingMcpConfig = readExistingMcpConfig(root);

  return {
    packageManagers,
    languages,
    dependencies,
    devDependencies,
    configFiles,
    frameworkHints,
    databaseHints,
    platformHints,
    cicdHints,
    testingHints,
    directoryStructure,
    files,
    existingDocs,
    existingMcpConfig,
  };
}

/**
 * Patterns for files that may contain secrets
 * These are ALWAYS excluded from analysis regardless of .gitignore
 */
const SECRET_FILE_PATTERNS = [
  // Environment files
  ".env",
  ".env.*",
  ".envrc",
  "*.env",

  // Private keys and certificates
  "*.pem",
  "*.key",
  "*.p12",
  "*.pfx",
  "*.cer",
  "*.crt",
  "*.der",
  "*.jks",
  "*.keystore",
  "id_rsa",
  "id_rsa.*",
  "id_dsa",
  "id_dsa.*",
  "id_ecdsa",
  "id_ecdsa.*",
  "id_ed25519",
  "id_ed25519.*",
  "*.ppk",

  // Cloud credentials
  "credentials.json",
  "service-account*.json",
  "gcloud-*.json",
  ".aws/credentials",
  ".aws/config",
  "*.credential",
  "*.credentials",

  // API keys and tokens
  "*.secret",
  "*.secrets",
  ".npmrc",
  ".yarnrc",
  ".netrc",
  ".docker/config.json",
  "*.token",

  // Database files
  "*.sqlite",
  "*.sqlite3",
  "*.db",

  // Password and auth files
  ".htpasswd",
  ".htaccess",
  "shadow",
  "passwd",

  // Application secrets
  "secrets.yaml",
  "secrets.yml",
  "secrets.json",
  "*.secret.yaml",
  "*.secret.yml",
  "*.secret.json",
  "vault.yaml",
  "vault.yml",

  // Terraform state (may contain secrets)
  "*.tfstate",
  "*.tfstate.*",
  "*.tfvars",

  // Docker secrets
  "docker-compose.override.yml",
  "docker-compose.override.yaml",
];

/**
 * Load and parse .gitignore
 */
function loadGitignore(root: string): Ignore {
  const ig = ignore();

  // Always ignore build artifacts and common non-source directories
  ig.add([
    ".git",
    "node_modules",
    ".next",
    "dist",
    "build",
    ".cache",
    "coverage",
    "*.log",
    "__pycache__",
    "*.pyc",
    ".venv",
    "venv",
    ".tox",
  ]);

  // CRITICAL: Always exclude files that may contain secrets
  // These are excluded regardless of .gitignore settings
  ig.add(SECRET_FILE_PATTERNS);

  const gitignorePath = join(root, ".gitignore");
  if (existsSync(gitignorePath)) {
    try {
      const content = readFileSync(gitignorePath, "utf-8");
      ig.add(content);
    } catch {
      // Ignore read errors
    }
  }

  return ig;
}

/**
 * Check if a file path matches any secret file pattern
 * This is used for additional safety checks beyond gitignore
 */
export function isSecretFile(filePath: string): boolean {
  const name = basename(filePath);
  const lowerName = name.toLowerCase();

  // Direct pattern matches
  const secretPatterns = [
    /^\.env/i,
    /\.env$/i,
    /\.pem$/i,
    /\.key$/i,
    /^id_rsa/i,
    /^id_dsa/i,
    /^id_ecdsa/i,
    /^id_ed25519/i,
    /credentials/i,
    /secret/i,
    /\.token$/i,
    /\.tfstate/i,
    /\.tfvars$/i,
    /\.ppk$/i,
    /\.p12$/i,
    /\.pfx$/i,
    /\.keystore$/i,
    /\.jks$/i,
  ];

  return secretPatterns.some((pattern) => pattern.test(lowerName));
}

/**
 * Collect files respecting gitignore
 */
function collectFiles(
  root: string,
  ig: Ignore,
  maxDepth: number,
  maxFiles: number
): string[] {
  const files: string[] = [];

  function walk(dir: string, depth: number) {
    if (depth > maxDepth || files.length >= maxFiles) return;

    let entries: string[];
    try {
      entries = readdirSync(dir);
    } catch {
      return;
    }

    for (const entry of entries) {
      if (files.length >= maxFiles) break;

      const fullPath = join(dir, entry);
      const relativePath = relative(root, fullPath);

      // Check gitignore
      if (ig.ignores(relativePath)) continue;

      try {
        const stat = statSync(fullPath);
        if (stat.isDirectory()) {
          walk(fullPath, depth + 1);
        } else if (stat.isFile()) {
          files.push(relativePath);
        }
      } catch {
        // Skip files we can't stat
      }
    }
  }

  walk(root, 0);
  return files;
}

/**
 * Detect package managers
 */
function detectPackageManagers(
  root: string,
  files: string[]
): ("npm" | "yarn" | "pnpm" | "bun")[] {
  const managers: ("npm" | "yarn" | "pnpm" | "bun")[] = [];

  if (files.includes("package-lock.json")) managers.push("npm");
  if (files.includes("yarn.lock")) managers.push("yarn");
  if (files.includes("pnpm-lock.yaml")) managers.push("pnpm");
  if (files.includes("bun.lockb") || files.includes("bun.lock")) managers.push("bun");

  // If package.json exists but no lockfile, default to npm
  if (managers.length === 0 && existsSync(join(root, "package.json"))) {
    managers.push("npm");
  }

  return managers;
}

/**
 * Read package.json
 */
function readPackageJson(root: string): PackageJson | null {
  const path = join(root, "package.json");
  if (!existsSync(path)) return null;

  try {
    const content = readFileSync(path, "utf-8");
    return parseJsonSafe<PackageJson>(content);
  } catch {
    return null;
  }
}

/**
 * Detect configuration files
 */
function detectConfigFiles(files: string[]): string[] {
  const configPatterns = [
    // TypeScript
    "tsconfig.json",
    "tsconfig.*.json",
    // JavaScript/Node
    "package.json",
    ".nvmrc",
    ".node-version",
    // Linting/Formatting
    ".eslintrc",
    ".eslintrc.*",
    "eslint.config.*",
    ".prettierrc",
    ".prettierrc.*",
    "prettier.config.*",
    "biome.json",
    // Build tools
    "vite.config.*",
    "webpack.config.*",
    "rollup.config.*",
    "esbuild.config.*",
    "tsup.config.*",
    "turbo.json",
    // Frameworks
    "next.config.*",
    "nuxt.config.*",
    "svelte.config.*",
    "astro.config.*",
    "remix.config.*",
    "angular.json",
    // Testing
    "jest.config.*",
    "vitest.config.*",
    "playwright.config.*",
    "cypress.config.*",
    // Database
    "prisma/schema.prisma",
    "drizzle.config.*",
    // Styling
    "tailwind.config.*",
    "postcss.config.*",
    // Docker
    "Dockerfile",
    "docker-compose.yml",
    "docker-compose.yaml",
    // CI/CD
    ".github/workflows/*",
    ".gitlab-ci.yml",
    // Python
    "pyproject.toml",
    "setup.py",
    "requirements.txt",
    "Pipfile",
    // Go
    "go.mod",
    "go.sum",
    // Rust
    "Cargo.toml",
    // Ruby
    "Gemfile",
    // Other
    ".env.example",
    ".env.local.example",
    "vercel.json",
    "netlify.toml",
    "fly.toml",
    "railway.json",
    "wrangler.toml",
    ".mcp.json",
    "CLAUDE.md",
    "AGENTS.md",
  ];

  return files.filter((f) => {
    const name = basename(f);
    return configPatterns.some((pattern) => {
      if (pattern.includes("*")) {
        const regex = new RegExp(
          "^" + pattern.replace(/\./g, "\\.").replace(/\*/g, ".*") + "$"
        );
        return regex.test(name) || regex.test(f);
      }
      return name === pattern || f === pattern;
    });
  });
}

/**
 * Detect frameworks from dependencies and config files
 */
function detectFrameworks(
  deps: string[],
  devDeps: string[],
  configFiles: string[],
  files: string[]
): string[] {
  const all = [...deps, ...devDeps];
  const hints: string[] = [];

  // Frontend frameworks
  if (all.includes("next")) hints.push("next");
  if (all.includes("react")) hints.push("react");
  if (all.includes("vue")) hints.push("vue");
  if (all.includes("nuxt")) hints.push("nuxt");
  if (all.includes("svelte")) hints.push("svelte");
  if (all.includes("@sveltejs/kit")) hints.push("sveltekit");
  if (all.includes("astro")) hints.push("astro");
  if (all.includes("remix") || all.includes("@remix-run/react")) hints.push("remix");
  if (all.includes("@angular/core")) hints.push("angular");
  if (all.includes("solid-js")) hints.push("solid");
  if (all.includes("@builder.io/qwik")) hints.push("qwik");
  if (all.includes("htmx.org")) hints.push("htmx");

  // Mobile
  if (all.includes("react-native")) hints.push("react-native");
  if (all.includes("expo")) hints.push("expo");

  // Desktop
  if (all.includes("electron")) hints.push("electron");
  if (all.includes("tauri") || all.includes("@tauri-apps/api")) hints.push("tauri");

  // Backend frameworks (Node)
  if (all.includes("express")) hints.push("express");
  if (all.includes("fastify")) hints.push("fastify");
  if (all.includes("@nestjs/core")) hints.push("nestjs");
  if (all.includes("koa")) hints.push("koa");
  if (all.includes("hono")) hints.push("hono");
  if (all.includes("elysia")) hints.push("elysia");

  // API
  if (all.includes("@trpc/server")) hints.push("trpc");
  if (all.includes("graphql")) hints.push("graphql");
  if (all.includes("@apollo/server") || all.includes("apollo-server")) hints.push("graphql");

  // Python (check files)
  if (files.some((f) => f.endsWith(".py"))) {
    if (files.some((f) => f.includes("django"))) hints.push("django");
    if (files.some((f) => f.includes("flask"))) hints.push("flask");
    if (
      files.some(
        (f) => f.includes("fastapi") || f.includes("main.py") || f.includes("app.py")
      )
    ) {
      // Check requirements.txt or pyproject.toml for FastAPI
      hints.push("python");
    }
  }

  // UI frameworks
  if (all.includes("tailwindcss")) hints.push("tailwind");
  if (all.includes("@shadcn/ui") || configFiles.some((f) => f.includes("components.json")))
    hints.push("shadcn");
  if (all.includes("@chakra-ui/react")) hints.push("chakra");
  if (all.includes("@mui/material")) hints.push("mui");
  if (all.includes("@radix-ui/react-dialog") || all.some((d) => d.startsWith("@radix-ui/")))
    hints.push("radix");

  // State management
  if (all.includes("@tanstack/react-query")) hints.push("tanstack-query");
  if (all.includes("zustand")) hints.push("zustand");
  if (all.includes("jotai")) hints.push("jotai");
  if (all.includes("recoil")) hints.push("recoil");
  if (all.includes("@reduxjs/toolkit") || all.includes("redux")) hints.push("redux");
  if (all.includes("mobx")) hints.push("mobx");

  // Build tools
  if (all.includes("vite")) hints.push("vite");
  if (configFiles.some((f) => f.includes("webpack"))) hints.push("webpack");
  if (all.includes("esbuild")) hints.push("esbuild");
  if (all.includes("tsup")) hints.push("tsup");

  return [...new Set(hints)];
}

/**
 * Detect databases and ORMs
 */
function detectDatabases(
  deps: string[],
  devDeps: string[],
  configFiles: string[],
  files: string[]
): string[] {
  const all = [...deps, ...devDeps];
  const hints: string[] = [];

  // ORMs
  if (all.includes("prisma") || all.includes("@prisma/client")) hints.push("prisma");
  if (all.includes("drizzle-orm")) hints.push("drizzle");
  if (all.includes("sequelize")) hints.push("sequelize");
  if (all.includes("typeorm")) hints.push("typeorm");
  if (all.includes("knex")) hints.push("knex");
  if (all.includes("kysely")) hints.push("kysely");

  // Database clients
  if (all.includes("pg") || all.includes("postgres")) hints.push("postgres");
  if (all.includes("mysql2") || all.includes("mysql")) hints.push("mysql");
  if (all.includes("better-sqlite3") || all.includes("sqlite3")) hints.push("sqlite");
  if (all.includes("mongodb") || all.includes("mongoose")) hints.push("mongodb");
  if (all.includes("redis") || all.includes("ioredis")) hints.push("redis");

  // BaaS
  if (all.includes("@supabase/supabase-js")) hints.push("supabase");
  if (all.includes("firebase") || all.includes("firebase-admin")) hints.push("firebase");
  if (all.includes("@neondatabase/serverless")) hints.push("neon");
  if (all.includes("@planetscale/database")) hints.push("planetscale");
  if (all.includes("@libsql/client") || all.includes("@turso/client")) hints.push("turso");
  if (all.includes("convex")) hints.push("convex");

  // Check for schema files
  if (configFiles.some((f) => f.includes("prisma"))) hints.push("prisma");
  if (configFiles.some((f) => f.includes("drizzle"))) hints.push("drizzle");

  return [...new Set(hints)];
}

/**
 * Detect platforms and hosting
 */
function detectPlatforms(
  deps: string[],
  devDeps: string[],
  configFiles: string[],
  files: string[]
): string[] {
  const all = [...deps, ...devDeps];
  const hints: string[] = [];

  // Vercel
  if (
    configFiles.some((f) => f.includes("vercel.json")) ||
    all.includes("@vercel/analytics") ||
    all.includes("@vercel/kv")
  ) {
    hints.push("vercel");
  }

  // Netlify
  if (configFiles.some((f) => f.includes("netlify"))) hints.push("netlify");

  // Cloudflare
  if (
    configFiles.some((f) => f.includes("wrangler")) ||
    all.includes("@cloudflare/workers-types")
  ) {
    hints.push("cloudflare");
  }

  // AWS
  if (
    all.includes("@aws-sdk/client-s3") ||
    all.includes("aws-sdk") ||
    files.some((f) => f.includes("serverless.yml"))
  ) {
    hints.push("aws");
  }

  // Fly.io
  if (configFiles.some((f) => f.includes("fly.toml"))) hints.push("fly");

  // Railway
  if (configFiles.some((f) => f.includes("railway"))) hints.push("railway");

  // Render
  if (configFiles.some((f) => f.includes("render.yaml"))) hints.push("render");

  // Docker/Kubernetes
  if (configFiles.some((f) => f.includes("Dockerfile"))) hints.push("docker");
  if (
    files.some(
      (f) =>
        f.includes("k8s") || f.includes("kubernetes") || f.endsWith(".yaml") && f.includes("deploy")
    )
  ) {
    hints.push("kubernetes");
  }

  return [...new Set(hints)];
}

/**
 * Detect CI/CD configuration
 */
function detectCiCd(files: string[]): string[] {
  const hints: string[] = [];

  if (files.some((f) => f.startsWith(".github/workflows/"))) hints.push("github-actions");
  if (files.some((f) => f.includes(".gitlab-ci"))) hints.push("gitlab-ci");
  if (files.some((f) => f.includes("circle"))) hints.push("circleci");
  if (files.some((f) => f.includes("Jenkinsfile"))) hints.push("jenkins");

  return hints;
}

/**
 * Detect testing frameworks
 */
function detectTesting(
  deps: string[],
  devDeps: string[],
  configFiles: string[],
  files: string[]
): string[] {
  const all = [...deps, ...devDeps];
  const hints: string[] = [];

  if (all.includes("jest")) hints.push("jest");
  if (all.includes("vitest")) hints.push("vitest");
  if (all.includes("mocha")) hints.push("mocha");
  if (all.includes("playwright") || all.includes("@playwright/test")) hints.push("playwright");
  if (all.includes("cypress")) hints.push("cypress");
  if (all.includes("puppeteer")) hints.push("puppeteer");
  if (all.includes("@testing-library/react") || all.includes("@testing-library/vue"))
    hints.push("testing-library");
  if (all.includes("msw")) hints.push("msw");

  // Check for test files
  if (
    files.some(
      (f) =>
        f.includes(".test.") ||
        f.includes(".spec.") ||
        f.includes("__tests__") ||
        f.includes("tests/")
    )
  ) {
    hints.push("testing");
  }

  return [...new Set(hints)];
}

/**
 * Detect programming languages
 */
function detectLanguages(
  files: string[],
  deps: string[],
  devDeps: string[]
): string[] {
  const all = [...deps, ...devDeps];
  const languages: string[] = [];

  const extensionMap: Record<string, string> = {
    ".ts": "typescript",
    ".tsx": "typescript",
    ".js": "javascript",
    ".jsx": "javascript",
    ".mjs": "javascript",
    ".cjs": "javascript",
    ".py": "python",
    ".go": "go",
    ".rs": "rust",
    ".java": "java",
    ".kt": "kotlin",
    ".swift": "swift",
    ".cs": "csharp",
    ".php": "php",
    ".rb": "ruby",
    ".ex": "elixir",
    ".exs": "elixir",
  };

  for (const file of files) {
    const ext = extname(file);
    const lang = extensionMap[ext];
    if (lang && !languages.includes(lang)) {
      languages.push(lang);
    }
  }

  // Node.js detection
  if (
    (languages.includes("javascript") || languages.includes("typescript")) &&
    (all.includes("express") ||
      all.includes("fastify") ||
      all.includes("@nestjs/core") ||
      files.some((f) => f.includes("server")) ||
      files.some((f) => f.includes("api/")))
  ) {
    if (!languages.includes("node")) languages.push("node");
  }

  // Bun detection
  if (files.includes("bun.lockb") || files.includes("bun.lock")) {
    if (!languages.includes("bun")) languages.push("bun");
  }

  // Deno detection
  if (files.some((f) => f.includes("deno.json") || f.includes("deno.jsonc"))) {
    if (!languages.includes("deno")) languages.push("deno");
  }

  return languages;
}

/**
 * Analyze directory structure
 */
function analyzeDirectoryStructure(
  root: string,
  files: string[],
  packageJson: PackageJson | null
): RepoProfile["directoryStructure"] {
  const hasMonorepo =
    packageJson?.workspaces !== undefined ||
    files.some((f) => f.includes("turbo.json") || f.includes("lerna.json") || f.includes("pnpm-workspace.yaml"));

  const hasSrc = files.some((f) => f.startsWith("src/"));
  const hasApps = files.some((f) => f.startsWith("apps/"));
  const hasPackages = files.some((f) => f.startsWith("packages/"));

  return {
    hasMonorepo,
    hasSrc,
    hasApps,
    hasPackages,
  };
}

/**
 * Read existing CLAUDE.md or AGENTS.md
 */
function readExistingDocs(root: string): string | undefined {
  const claudeMdPath = join(root, "CLAUDE.md");
  const agentsMdPath = join(root, "AGENTS.md");

  if (existsSync(agentsMdPath)) {
    try {
      return readFileSync(agentsMdPath, "utf-8");
    } catch {
      // Ignore
    }
  }

  if (existsSync(claudeMdPath)) {
    try {
      return readFileSync(claudeMdPath, "utf-8");
    } catch {
      // Ignore
    }
  }

  return undefined;
}

/**
 * Read existing .mcp.json
 */
function readExistingMcpConfig(root: string): McpConfig | undefined {
  const mcpPath = join(root, ".mcp.json");
  if (!existsSync(mcpPath)) return undefined;

  try {
    const content = readFileSync(mcpPath, "utf-8");
    return parseJsonSafe<McpConfig>(content) ?? undefined;
  } catch {
    return undefined;
  }
}
