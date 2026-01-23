import type { McpCatalogEntry, McpServerConfig, McpRegistryServer } from "../types.js";

/**
 * MCP Registry API base URL
 */
const REGISTRY_API_URL = "https://registry.modelcontextprotocol.io/api";

/**
 * Cache for registry lookups
 */
const registryCache = new Map<string, McpRegistryServer | null>();

/**
 * Resolve an MCP server from the registry
 */
export async function resolveMcpServer(
  entry: McpCatalogEntry,
  verbose = false
): Promise<McpServerConfig | null> {
  const log = verbose ? console.log.bind(console) : () => {};

  // Check cache first
  const cacheKey = entry.registrySearch;
  if (registryCache.has(cacheKey)) {
    const cached = registryCache.get(cacheKey);
    if (cached) {
      return buildServerConfig(cached, entry);
    }
    return null;
  }

  try {
    log(`Querying registry for: ${entry.registrySearch}`);

    // Try to fetch from registry
    const server = await searchRegistry(entry.registrySearch, verbose);

    if (server) {
      registryCache.set(cacheKey, server);
      return buildServerConfig(server, entry);
    }

    // Cache the miss
    registryCache.set(cacheKey, null);
    return null;
  } catch (error) {
    log(`Registry lookup failed: ${error}`);
    registryCache.set(cacheKey, null);
    return null;
  }
}

/**
 * Search the MCP registry for a server
 */
async function searchRegistry(
  searchTerm: string,
  verbose = false
): Promise<McpRegistryServer | null> {
  const log = verbose ? console.log.bind(console) : () => {};

  try {
    // Try direct lookup first
    const directUrl = `${REGISTRY_API_URL}/servers/${searchTerm}`;
    log(`Trying direct lookup: ${directUrl}`);

    const directResponse = await fetch(directUrl, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(5000),
    });

    if (directResponse.ok) {
      const data = await directResponse.json();
      if (isValidServer(data)) {
        return data as McpRegistryServer;
      }
    }

    // Try search endpoint
    const searchUrl = `${REGISTRY_API_URL}/search?q=${encodeURIComponent(searchTerm)}`;
    log(`Trying search: ${searchUrl}`);

    const searchResponse = await fetch(searchUrl, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(5000),
    });

    if (searchResponse.ok) {
      const data = await searchResponse.json();
      if (Array.isArray(data) && data.length > 0) {
        // Return first matching result
        const best = data.find((s: unknown) => isValidServer(s));
        if (best) {
          return best as McpRegistryServer;
        }
      }
    }

    return null;
  } catch (error) {
    log(`Registry search error: ${error}`);
    return null;
  }
}

/**
 * Check if an object is a valid server response
 */
function isValidServer(obj: unknown): boolean {
  if (!obj || typeof obj !== "object") return false;
  const server = obj as Record<string, unknown>;
  return typeof server.name === "string";
}

/**
 * Build a server config from registry data
 */
function buildServerConfig(
  server: McpRegistryServer,
  entry: McpCatalogEntry
): McpServerConfig {
  // Build env object with placeholders for required vars
  const env: Record<string, string> = {};
  for (const envVar of entry.requiredEnv || []) {
    env[envVar] = `\${${envVar}}`;
  }

  // Also add env vars from registry if available
  if (server.env) {
    for (const envVar of server.env) {
      if (!env[envVar]) {
        env[envVar] = `\${${envVar}}`;
      }
    }
  }

  // Use registry command if available, otherwise use npx pattern
  const command = server.command || "npx";
  const args = server.args || ["-y", guessPackageName(entry.key)];

  return {
    command,
    args,
    ...(Object.keys(env).length > 0 && { env }),
  };
}

/**
 * Guess the npm package name for an MCP server
 */
function guessPackageName(key: string): string {
  // Known package mappings
  const knownPackages: Record<string, string> = {
    github: "@modelcontextprotocol/server-github",
    postgres: "@modelcontextprotocol/server-postgres",
    sqlite: "@modelcontextprotocol/server-sqlite",
    filesystem: "@modelcontextprotocol/server-filesystem",
    memory: "@modelcontextprotocol/server-memory",
    slack: "@modelcontextprotocol/server-slack",
    puppeteer: "@anthropic/mcp-server-puppeteer",
    playwright: "@playwright/mcp",
  };

  return knownPackages[key] || `@modelcontextprotocol/server-${key}`;
}

/**
 * Batch resolve multiple MCP servers
 */
export async function resolveMultipleServers(
  entries: McpCatalogEntry[],
  verbose = false
): Promise<Map<string, McpServerConfig | null>> {
  const results = new Map<string, McpServerConfig | null>();

  // Process in parallel with a concurrency limit
  const concurrency = 3;
  const chunks: McpCatalogEntry[][] = [];

  for (let i = 0; i < entries.length; i += concurrency) {
    chunks.push(entries.slice(i, i + concurrency));
  }

  for (const chunk of chunks) {
    const promises = chunk.map(async (entry) => {
      const config = await resolveMcpServer(entry, verbose);
      results.set(entry.key, config);
    });

    await Promise.all(promises);
  }

  return results;
}

/**
 * Clear the registry cache
 */
export function clearRegistryCache(): void {
  registryCache.clear();
}

/**
 * Get registry server info for display
 */
export async function getServerInfo(
  searchTerm: string,
  verbose = false
): Promise<McpRegistryServer | null> {
  const cacheKey = `info:${searchTerm}`;

  if (registryCache.has(cacheKey)) {
    return registryCache.get(cacheKey) || null;
  }

  const server = await searchRegistry(searchTerm, verbose);
  registryCache.set(cacheKey, server);
  return server;
}
