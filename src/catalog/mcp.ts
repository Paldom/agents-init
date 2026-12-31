import type { McpCatalogEntry, McpServerConfig } from "../types.js";

/**
 * MCP server catalog.
 *
 * Every entry is written to .mcp.json exactly as it stands here. There is no
 * registry search and no guessed package name: anyone can publish a server
 * called "stripe", so a name is only good once a person has checked it.
 *
 * To add an entry you need:
 *   - the vendor's own page for the server (`docs`)
 *   - a hosted URL, or a package with an exact version
 *   - rules in `when` that prove the repository uses the product. A server that
 *     would fit any repository, such as the one of GitHub, does not belong here
 *
 * `npm run catalog:live` checks every entry against npm, PyPI, Docker Hub and
 * the hosted endpoints. Where the vendor documents a read-only mode, use it.
 */
const http = (url: string, headers?: Record<string, string>): McpServerConfig => ({
  type: "http",
  url,
  ...(headers && { headers }),
});

const npx = (pkg: string, args: string[] = [], env?: Record<string, string>): McpServerConfig => ({
  command: "npx",
  args: ["-y", pkg, ...args],
  ...(env && { env }),
});

export const MCP_CATALOG: McpCatalogEntry[] = [
  // CI
  {
    key: "circleci",
    server: http("https://mcp.circleci.com/v1/mcp"),
    docs: "https://circleci.com/docs/guides/toolkit/circleci-mcp-overview/",
    when: ["file:.circleci/config.yml"],
    notes: "Pipelines, build failures and flaky tests",
  },

  // Databases and backends
  {
    key: "supabase",
    server: http("https://mcp.supabase.com/mcp?read_only=true"),
    docs: "https://supabase.com/docs/guides/ai-tools/mcp",
    when: ["npm:@supabase/*", "py:supabase", "file:supabase/config.toml"],
    notes: "Supabase projects, read-only. Add &project_ref=<id> to limit it to one project",
  },
  {
    key: "neon",
    server: http("https://mcp.neon.tech/mcp?readonly=true"),
    docs: "https://neon.com/docs/ai/neon-mcp-server",
    when: ["npm:@neondatabase/serverless"],
    notes: "Neon Postgres projects and queries, read-only",
  },
  {
    key: "planetscale",
    server: http("https://mcp.pscale.dev/mcp/planetscale"),
    docs: "https://planetscale.com/docs/mcp-server",
    when: ["npm:@planetscale/database"],
    notes: "PlanetScale databases, schemas and query insights",
  },
  {
    key: "mongodb",
    server: npx("mongodb-mcp-server@3.6.0", ["--readOnly"], {
      MDB_MCP_CONNECTION_STRING: "${MDB_MCP_CONNECTION_STRING}",
    }),
    docs: "https://github.com/mongodb-js/mongodb-mcp-server",
    when: ["npm:mongodb", "npm:mongoose", "py:pymongo", "py:motor"],
    notes: "MongoDB collections, schemas and queries, read-only",
  },
  {
    key: "firebase",
    server: npx("firebase-tools@16.0.1", ["mcp"]),
    docs: "https://firebase.google.com/docs/ai-assistance/mcp-server",
    when: ["npm:firebase", "npm:firebase-admin", "py:firebase-admin", "file:firebase.json"],
    notes: "Firebase projects, through your Firebase CLI login",
  },
  {
    key: "convex",
    server: npx("convex@1.52.0", ["mcp", "start"]),
    docs: "https://docs.convex.dev/ai/convex-mcp-server",
    when: ["npm:convex"],
    notes: "Convex tables, functions and logs. Production stays off unless you enable it",
  },
  {
    key: "appwrite",
    server: http("https://mcp.appwrite.io/"),
    docs: "https://appwrite.io/docs/tooling/ai/mcp-servers",
    when: ["npm:appwrite", "npm:node-appwrite", "py:appwrite"],
    notes: "Appwrite projects",
  },
  {
    key: "pinecone",
    server: npx("@pinecone-database/mcp@0.4.0", [], {
      PINECONE_API_KEY: "${PINECONE_API_KEY}",
    }),
    docs: "https://docs.pinecone.io/guides/agents/mcp-server",
    when: ["npm:@pinecone-database/pinecone", "py:pinecone"],
    notes: "Pinecone indexes and documentation",
  },

  // Hosting and infrastructure
  {
    key: "vercel",
    server: http("https://mcp.vercel.com"),
    docs: "https://vercel.com/docs/agent-resources/vercel-mcp",
    when: ["file:vercel.json", "npm:@vercel/analytics", "npm:@vercel/speed-insights", "npm:@vercel/functions"],
    notes: "Vercel projects, deployments and logs",
  },
  {
    key: "netlify",
    server: http("https://mcp.netlify.com/mcp"),
    docs: "https://docs.netlify.com/build/build-with-ai/agent-setup-guides/agent-setup-overview/",
    when: ["file:netlify.toml"],
    notes: "Netlify sites and deploys",
  },
  {
    key: "cloudflare",
    server: http("https://mcp.cloudflare.com/mcp"),
    docs: "https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/",
    when: ["npm:wrangler", "file:wrangler.{toml,json,jsonc}"],
    notes: "Cloudflare API. You choose the permissions when you sign in",
  },
  {
    key: "aws-knowledge",
    server: http("https://knowledge-mcp.global.api.aws"),
    docs: "https://github.com/awslabs/mcp/tree/main/src/aws-knowledge-mcp-server",
    when: ["npm:aws-cdk-lib", "py:aws-cdk-lib", "file:samconfig.toml", "file:serverless.{yml,ts}"],
    notes: "AWS documentation search. No account access, no login",
  },
  {
    key: "azure",
    server: npx("@azure/mcp@3.0.3", ["server", "start"]),
    docs: "https://github.com/microsoft/mcp/tree/main/servers/Azure.Mcp.Server",
    when: ["file:azure.yaml", "file:{.,infra}/*.bicep"],
    notes: "Azure resources, through your Azure CLI login",
  },
  {
    key: "digitalocean",
    server: http("https://mcp.digitalocean.com/mcp"),
    docs: "https://docs.digitalocean.com/reference/mcp/configure-mcp/",
    when: ["file:.do/app.yaml"],
    notes: "DigitalOcean apps, databases and droplets",
  },
  {
    key: "render",
    server: http("https://mcp.render.com/mcp", {
      Authorization: "Bearer ${RENDER_API_KEY}",
    }),
    docs: "https://render.com/docs/mcp-server",
    when: ["file:render.yaml"],
    notes: "Render services, logs and metrics",
  },
  {
    key: "railway",
    server: http("https://mcp.railway.com"),
    docs: "https://docs.railway.com/ai/mcp-server",
    when: ["file:railway.{json,toml}"],
    notes: "Railway projects, variables and deploys",
  },
  {
    key: "terraform",
    server: {
      command: "docker",
      args: ["run", "-i", "--rm", "hashicorp/terraform-mcp-server:1.4.1"],
    },
    docs: "https://github.com/hashicorp/terraform-mcp-server",
    when: ["file:*.tf", "file:{terraform,infra,infrastructure}/**/*.tf"],
    notes: "Terraform Registry providers and modules (needs Docker)",
  },
  {
    key: "pulumi",
    server: http("https://mcp.ai.pulumi.com/mcp"),
    docs: "https://www.pulumi.com/docs/ai/guides/set-up-mcp-server/",
    when: ["file:Pulumi.yaml"],
    notes: "Pulumi stacks and registry",
  },

  // Monitoring
  {
    key: "sentry",
    server: http("https://mcp.sentry.dev/mcp"),
    docs: "https://mcp.sentry.dev/",
    when: ["npm:@sentry/*", "py:sentry-sdk"],
    notes: "Sentry issues, events and traces",
  },
  {
    key: "newrelic",
    server: http("https://mcp.newrelic.com/mcp/"),
    docs: "https://docs.newrelic.com/docs/agentic-ai/mcp/setup/",
    when: ["npm:newrelic", "py:newrelic"],
    notes: "New Relic telemetry (US region)",
  },

  // Auth, content and commerce
  {
    key: "clerk",
    server: http("https://mcp.clerk.com/mcp"),
    docs: "https://clerk.com/docs/guides/ai/mcp/clerk-mcp-server",
    when: ["npm:@clerk/*"],
    notes: "Clerk SDK snippets and application settings",
  },
  {
    key: "sanity",
    server: http("https://mcp.sanity.io"),
    docs: "https://www.sanity.io/docs/ai/mcp-server",
    when: ["npm:sanity", "npm:next-sanity", "npm:@sanity/client"],
    notes: "Sanity content, schemas and GROQ queries",
  },
  {
    key: "contentful",
    server: npx("@contentful/mcp-server@1.24.15", [], {
      CONTENTFUL_MANAGEMENT_ACCESS_TOKEN: "${CONTENTFUL_MANAGEMENT_ACCESS_TOKEN}",
      SPACE_ID: "${CONTENTFUL_SPACE_ID}",
      ENVIRONMENT_ID: "${CONTENTFUL_ENVIRONMENT_ID:-master}",
    }),
    docs: "https://github.com/contentful/contentful-mcp-server",
    when: ["npm:contentful", "npm:contentful-management", "py:contentful"],
    notes: "Contentful entries and content types. The management token can also write",
  },
  {
    key: "stripe",
    server: http("https://mcp.stripe.com"),
    docs: "https://docs.stripe.com/mcp",
    when: ["npm:stripe", "npm:@stripe/*", "py:stripe"],
    notes: "Stripe API and documentation. Sign in to a sandbox, not to live mode",
  },
  {
    key: "shopify",
    // The server reports usage to Shopify unless this is set
    server: npx("@shopify/dev-mcp@1.19.8", [], { OPT_OUT_INSTRUMENTATION: "true" }),
    docs: "https://shopify.dev/docs/api/ai-toolkit",
    when: ["file:shopify.app.toml", "npm:@shopify/shopify-api", "npm:@shopify/hydrogen"],
    notes: "Shopify developer documentation and API schemas. No login",
  },
  {
    key: "medusa",
    server: http("https://docs.medusajs.com/mcp"),
    docs: "https://docs.medusajs.com/cloud/ai-toolkit",
    when: ["npm:@medusajs/medusa"],
    notes: "Medusa documentation. No login",
  },

  // AI libraries
  {
    key: "openai-docs",
    server: http("https://developers.openai.com/mcp"),
    docs: "https://developers.openai.com/learn/docs-mcp",
    when: ["npm:openai", "npm:@openai/agents", "py:openai", "py:openai-agents"],
    notes: "OpenAI developer documentation, read-only. No login",
  },
  {
    key: "langchain-docs",
    server: http("https://docs.langchain.com/mcp"),
    docs: "https://docs.langchain.com/use-these-docs",
    when: ["npm:langchain", "npm:@langchain/*", "py:langchain", "py:langgraph"],
    notes: "LangChain, LangGraph and LangSmith documentation. No login",
  },
];
