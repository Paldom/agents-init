import type { RepoProfile, TaggingResult, TagWithConfidence } from "../types.js";
import { TAGS, type Tag, isValidTag } from "../tags.js";
import { commandExists, runCommand, parseJsonSafe } from "../utils.js";

/**
 * Options for the tagger
 */
export interface TaggerOptions {
  /** Repo profile to analyze */
  profile: RepoProfile;
  /** Use Claude for tagging (false = deterministic only) */
  useClaude: boolean;
  /** Verbose logging */
  verbose?: boolean;
}

/**
 * Claude CLI output structure
 */
interface ClaudeTagOutput {
  tags: { tag: string; confidence: number }[];
  primary: string[];
  roles: string[];
}

/**
 * Tag a repository using Claude or deterministic analysis
 */
export async function tagRepo(options: TaggerOptions): Promise<TaggingResult> {
  const { profile, useClaude, verbose = false } = options;

  const log = verbose ? console.log.bind(console) : () => {};

  // First, do deterministic tagging based on profile
  const deterministicTags = getDeterministicTags(profile);
  log(`Deterministic tags: ${deterministicTags.map((t) => t.tag).join(", ")}`);

  if (!useClaude) {
    return finalizeTags(deterministicTags);
  }

  // Try to use Claude for enhanced tagging
  try {
    log("Calling Claude for enhanced tagging...");
    const claudeTags = await getClaudeTags(profile, verbose);

    if (claudeTags) {
      log(`Claude tags: ${claudeTags.tags.map((t) => t.tag).join(", ")}`);
      // Merge Claude tags with deterministic tags (Claude takes priority for conflicts)
      return mergeTagResults(claudeTags, deterministicTags);
    }
  } catch (error) {
    log(`Claude tagging failed: ${error}`);
  }

  // Fall back to deterministic tags
  return finalizeTags(deterministicTags);
}

/**
 * Get deterministic tags from repo profile
 */
function getDeterministicTags(profile: RepoProfile): TagWithConfidence[] {
  const tagMap = new Map<Tag, number>();

  const addTag = (tag: string, confidence: number) => {
    if (isValidTag(tag)) {
      const existing = tagMap.get(tag) ?? 0;
      tagMap.set(tag, Math.max(existing, confidence));
    }
  };

  // Languages
  for (const lang of profile.languages) {
    addTag(lang, 0.95);
  }

  // Package managers (indirect language detection)
  if (profile.packageManagers.includes("bun")) addTag("bun", 0.95);

  // Frameworks from hints
  for (const hint of profile.frameworkHints) {
    addTag(hint, 0.9);
  }

  // Databases from hints
  for (const hint of profile.databaseHints) {
    addTag(hint, 0.9);
  }

  // Platforms from hints
  for (const hint of profile.platformHints) {
    addTag(hint, 0.85);
  }

  // CI/CD from hints
  for (const hint of profile.cicdHints) {
    addTag(hint, 0.9);
    addTag("ci", 0.8);
    addTag("cd", 0.8);
  }

  // Testing from hints
  for (const hint of profile.testingHints) {
    addTag(hint, 0.85);
    if (hint !== "testing") addTag("testing", 0.75);
  }

  // Directory structure hints
  if (profile.directoryStructure.hasMonorepo) {
    addTag("monorepo", 0.9);
    // Check for specific monorepo tools
    if (profile.configFiles.some((f) => f.includes("turbo"))) {
      addTag("turborepo", 0.9);
    }
    if (profile.devDependencies.includes("nx")) {
      addTag("nx", 0.9);
    }
  }

  // Infer full-stack, frontend, backend
  const hasReact = tagMap.has("react");
  const hasVue = tagMap.has("vue");
  const hasSvelte = tagMap.has("svelte");
  const hasNext = tagMap.has("next");
  const hasNuxt = tagMap.has("nuxt");
  const hasExpress = tagMap.has("express");
  const hasFastify = tagMap.has("fastify");
  const hasNestjs = tagMap.has("nestjs");
  const hasDatabase = profile.databaseHints.length > 0;

  if (hasReact || hasVue || hasSvelte || hasNext || hasNuxt) {
    addTag("frontend", 0.85);
  }

  if (hasExpress || hasFastify || hasNestjs || hasDatabase) {
    addTag("backend", 0.85);
  }

  if (tagMap.has("frontend") && tagMap.has("backend")) {
    addTag("full-stack", 0.8);
  }

  // Dependencies-based detection
  const allDeps = [...profile.dependencies, ...profile.devDependencies];

  // Linting
  if (allDeps.includes("eslint")) addTag("eslint", 0.9);
  if (allDeps.includes("prettier")) addTag("prettier", 0.9);
  if (allDeps.includes("@biomejs/biome")) addTag("biome", 0.9);
  if (allDeps.some((d) => d.includes("eslint") || d.includes("prettier"))) {
    addTag("lint", 0.75);
  }

  // Auth
  if (allDeps.includes("next-auth") || allDeps.includes("@auth/core")) {
    addTag("nextauth", 0.9);
    addTag("auth", 0.85);
  }
  if (allDeps.includes("@clerk/nextjs") || allDeps.includes("@clerk/clerk-sdk-node")) {
    addTag("clerk", 0.9);
    addTag("auth", 0.85);
  }
  if (allDeps.includes("better-auth")) {
    addTag("better-auth", 0.9);
    addTag("auth", 0.85);
  }
  if (allDeps.includes("passport")) {
    addTag("passport", 0.9);
    addTag("auth", 0.85);
  }

  // Observability
  if (allDeps.includes("@sentry/node") || allDeps.includes("@sentry/nextjs")) {
    addTag("sentry", 0.9);
    addTag("observability", 0.75);
  }
  if (allDeps.includes("@opentelemetry/api")) {
    addTag("opentelemetry", 0.9);
    addTag("observability", 0.75);
  }

  // AI
  if (allDeps.includes("openai")) {
    addTag("openai", 0.9);
    addTag("ai", 0.8);
    addTag("llm", 0.75);
  }
  if (allDeps.includes("@anthropic-ai/sdk")) {
    addTag("anthropic", 0.9);
    addTag("ai", 0.8);
    addTag("llm", 0.75);
  }
  if (allDeps.includes("langchain")) {
    addTag("langchain", 0.9);
    addTag("ai", 0.8);
  }

  // Charting
  if (allDeps.includes("recharts")) addTag("recharts", 0.9);
  if (allDeps.includes("d3")) addTag("d3", 0.9);
  if (allDeps.includes("chart.js")) addTag("chart-js", 0.9);
  if (allDeps.includes("plotly.js") || allDeps.includes("react-plotly.js")) addTag("plotly", 0.9);
  if (allDeps.some((d) => d.includes("chart") || d.includes("recharts") || d.includes("d3"))) {
    addTag("charting", 0.75);
    addTag("data-viz", 0.7);
  }

  // Animation
  if (allDeps.includes("framer-motion")) addTag("framer-motion", 0.9);

  // CMS
  if (allDeps.includes("next-sanity") || allDeps.includes("@sanity/client")) addTag("sanity", 0.9);
  if (allDeps.includes("contentful")) addTag("contentful", 0.9);
  if (allDeps.includes("@payloadcms/payload")) addTag("payload", 0.9);

  // Stripe
  if (allDeps.includes("stripe")) {
    addTag("stripe", 0.9);
    addTag("ecommerce", 0.7);
  }

  // Real-time
  if (allDeps.includes("socket.io") || allDeps.includes("socket.io-client")) {
    addTag("socket-io", 0.9);
    addTag("realtime", 0.8);
    addTag("websocket", 0.75);
  }
  if (allDeps.includes("pusher-js") || allDeps.includes("pusher")) {
    addTag("pusher", 0.9);
    addTag("realtime", 0.8);
  }

  return Array.from(tagMap.entries()).map(([tag, confidence]) => ({
    tag,
    confidence,
  }));
}

/**
 * Call Claude CLI for enhanced tagging
 *
 * SECURITY: Arguments are passed as an array to avoid shell injection.
 * The prompt is passed as a single argument, not interpolated into a shell command.
 */
async function getClaudeTags(
  profile: RepoProfile,
  verbose: boolean
): Promise<TaggingResult | null> {
  const prompt = buildTaggerPrompt(profile);

  try {
    // Use shell: false (default) to avoid shell injection
    // Pass prompt as argument, not through shell
    const { stdout, stderr, exitCode } = await runCommand(
      "claude",
      // No tools: the prompt holds everything, and package names are untrusted text
      ["-p", "--tools", "", "--output-format", "json", prompt],
      {
        timeout: 90000, // 90 second timeout for Claude
        shell: false,   // SECURITY: Don't use shell to prevent injection
      }
    );

    if (exitCode !== 0) {
      if (verbose) {
        console.error("Claude CLI error (exit code", exitCode + "):", stderr);
      }
      return null;
    }

    // The CLI wraps the answer: {"type": "result", "result": "<text>", ...}
    const answer = parseJsonSafe<{ result?: string }>(stdout)?.result ?? "";
    const output = parseJsonSafe<ClaudeTagOutput>(answer.replace(/^[^{]*|[^}]*$/g, ""));
    if (!Array.isArray(output?.tags)) {
      if (verbose) {
        console.error("Failed to parse Claude output:", stdout.slice(0, 500));
      }
      return null;
    }

    // Validate and convert tags
    const tags: TagWithConfidence[] = [];
    for (const t of output.tags) {
      if (isValidTag(t.tag)) {
        tags.push({ tag: t.tag, confidence: Math.min(1, Math.max(0, t.confidence)) });
      }
    }

    const primary = (output.primary ?? []).filter(isValidTag) as Tag[];
    const roles = (output.roles ?? []).filter(isValidTag) as Tag[];

    return { tags, primary, roles };
  } catch (error) {
    if (verbose) {
      console.error("Claude CLI invocation failed:", error);
    }
    return null;
  }
}

/**
 * Build the prompt for Claude tagging
 */
function buildTaggerPrompt(profile: RepoProfile): string {
  const profileSummary = {
    languages: profile.languages,
    packageManagers: profile.packageManagers,
    dependencies: profile.dependencies.slice(0, 50), // Limit for prompt size
    devDependencies: profile.devDependencies.slice(0, 30),
    configFiles: profile.configFiles,
    frameworkHints: profile.frameworkHints,
    databaseHints: profile.databaseHints,
    platformHints: profile.platformHints,
    cicdHints: profile.cicdHints,
    testingHints: profile.testingHints,
    directoryStructure: profile.directoryStructure,
  };

  return `Return ONLY valid JSON. No markdown, no explanation, no code blocks.

ALLOWED_TAGS: ${JSON.stringify(TAGS)}

REPO_PROFILE: ${JSON.stringify(profileSummary, null, 2)}

TASK:
1. Select applicable tags from ALLOWED_TAGS only (no other tags allowed)
2. Assign confidence 0.0 to 1.0 for each tag
3. Choose 3-6 primary tags (most important for this repo)
4. Choose 1-3 role tags (e.g., fullstack-developer, backend-developer, qa-engineer) if appropriate

Return this exact structure:
{"tags":[{"tag":"typescript","confidence":0.95}],"primary":["typescript","next","react"],"roles":["fullstack-developer"]}`;
}

/**
 * Merge Claude tags with deterministic tags
 */
function mergeTagResults(
  claudeTags: TaggingResult,
  deterministicTags: TagWithConfidence[]
): TaggingResult {
  const tagMap = new Map<Tag, number>();

  // Add deterministic tags first
  for (const t of deterministicTags) {
    tagMap.set(t.tag, t.confidence);
  }

  // Override/add Claude tags (higher confidence wins)
  for (const t of claudeTags.tags) {
    const existing = tagMap.get(t.tag);
    if (!existing || t.confidence > existing) {
      tagMap.set(t.tag, t.confidence);
    }
  }

  const tags = Array.from(tagMap.entries())
    .map(([tag, confidence]) => ({ tag, confidence }))
    .sort((a, b) => b.confidence - a.confidence);

  return {
    tags,
    primary: claudeTags.primary,
    roles: claudeTags.roles,
  };
}

/**
 * Finalize deterministic tags into a TaggingResult
 */
function finalizeTags(tags: TagWithConfidence[]): TaggingResult {
  // Sort by confidence
  const sorted = [...tags].sort((a, b) => b.confidence - a.confidence);

  // Pick primary tags (top 5 non-role tags)
  const roleTags = new Set([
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
  ]);

  const primary: Tag[] = sorted
    .filter((t) => !roleTags.has(t.tag) && t.confidence >= 0.8)
    .slice(0, 5)
    .map((t) => t.tag);

  // Infer role tags based on detected tags
  const roles: Tag[] = [];
  const tagSet = new Set(tags.map((t) => t.tag));

  if (tagSet.has("full-stack") || (tagSet.has("frontend") && tagSet.has("backend"))) {
    roles.push("fullstack-developer");
  } else if (tagSet.has("frontend") && !tagSet.has("backend")) {
    roles.push("frontend-developer");
  } else if (tagSet.has("backend") && !tagSet.has("frontend")) {
    roles.push("backend-developer");
  }

  if (tagSet.has("testing") || tagSet.has("playwright") || tagSet.has("cypress") || tagSet.has("jest") || tagSet.has("vitest")) {
    roles.push("qa-engineer");
  }

  if (tagSet.has("postgres") || tagSet.has("mysql") || tagSet.has("mongodb") || tagSet.has("prisma") || tagSet.has("drizzle")) {
    roles.push("database-expert");
  }

  if (tagSet.has("docker") || tagSet.has("kubernetes") || tagSet.has("terraform") || tagSet.has("github-actions")) {
    roles.push("devops-engineer");
  }

  if (tagSet.has("react-native") || tagSet.has("expo") || tagSet.has("flutter")) {
    roles.push("mobile-developer");
  }

  return { tags: sorted, primary, roles: roles.slice(0, 3) };
}

/**
 * Check if Claude CLI is available
 * Cross-platform: works on Windows, macOS, and Linux
 */
export async function isClaudeAvailable(): Promise<boolean> {
  return commandExists("claude");
}
