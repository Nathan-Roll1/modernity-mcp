import type { ApiClient } from "./api-client.js";

export interface ToolDef {
  name: string;
  description: string;
  inputSchema: {
    type: "object";
    properties: Record<string, unknown>;
    required?: string[];
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// Tool Definitions
// ═══════════════════════════════════════════════════════════════════════════════

export function getToolDefinitions(): ToolDef[] {
  return [
    // ── Live Data Tools (use for information questions) ─────────────────────
    {
      name: "get_recent_data",
      description:
        "Fetch recent messages from Modernity's live stream buffer (20k ring buffer, newest-first). " +
        "Returns messages with source, category, timestamp, title, and message text. " +
        "Use source/category filters to narrow results. Good for getting a snapshot of what's happening now.",
      inputSchema: {
        type: "object",
        properties: {
          limit: {
            type: "number",
            description: "Number of messages to return (default 20, max 500)",
          },
          source: {
            type: "string",
            description:
              "Filter by source: bluesky, mastodon, coingecko, kalshi, hackernews, github, " +
              "usgs, gdelt, wikimedia, mempool, opensky, arxiv, sec, sports, weather, etc.",
          },
          category: {
            type: "string",
            description:
              "Filter by category: social, crypto, finance, news, tech, geo, aviation, space, security, research, sports",
          },
        },
      },
    },
    {
      name: "query_topic",
      description:
        "Semantic search across all Modernity data sources. Returns ranked results with relevance scores, " +
        "source, age, title, and summary. Best for finding information about a specific topic. " +
        "Use a longer timeframe (1h, 24h) if the default 60s returns no results.",
      inputSchema: {
        type: "object",
        properties: {
          topic: {
            type: "string",
            description: "Natural language topic or query to search for",
          },
          timeframe: {
            type: "string",
            description:
              "How far back to search: 60s, 5m, 10m, 20m, 1h, 24h (default 60s). Use 1h or 24h for broader results.",
          },
          limit: {
            type: "number",
            description: "Max results to return (default 10, max 100)",
          },
          format: {
            type: "string",
            description: "Output format: json or markdown (default json)",
          },
        },
        required: ["topic"],
      },
    },
    {
      name: "multi_schema_query",
      description:
        "Query across multiple data types simultaneously. Returns results grouped by type. " +
        "Good for broad searches that span documents, financial tickers, news articles, and geographic alerts.",
      inputSchema: {
        type: "object",
        properties: {
          query: {
            type: "string",
            description: "Natural language query",
          },
          schemas: {
            type: "array",
            items: { type: "string" },
            description:
              "Data types to search: doc (general documents/posts), ticker (financial/crypto tickers), " +
              "news (news articles), geo_alert (earthquakes/weather alerts). Default: all",
          },
          timeframe: {
            type: "string",
            description:
              "How far back to search: 60s, 5m, 10m, 20m, 1h, 24h (default 10m)",
          },
          limit: {
            type: "number",
            description: "Max results per type (default 10, max 100)",
          },
        },
        required: ["query"],
      },
    },
    {
      name: "analyze_topic",
      description:
        "Use AI to analyze a topic before querying. Returns recommended data types, search terms, " +
        "relevant data sources, and reasoning. Call this first when unsure how to query a topic.",
      inputSchema: {
        type: "object",
        properties: {
          topic: {
            type: "string",
            description: "Topic to analyze",
          },
        },
        required: ["topic"],
      },
    },
    {
      name: "get_sources",
      description:
        "List all 23 live data sources with their IDs, categories, latency, and descriptions. " +
        "Sources include: bluesky, mastodon, coingecko, kalshi, hackernews, github, usgs, gdelt, " +
        "arxiv, sec, sports, weather, and more.",
      inputSchema: {
        type: "object",
        properties: {},
      },
    },
    {
      name: "get_stream_stats",
      description:
        "Get live stream health: online status, active subscriber count, total messages processed, " +
        "per-source message counts and throughput rates.",
      inputSchema: {
        type: "object",
        properties: {},
      },
    },
    {
      name: "get_key_info",
      description:
        "Check your API key: email, tier, rate limits (per minute/hour/day), remaining quota, " +
        "and subscription status.",
      inputSchema: {
        type: "object",
        properties: {},
      },
    },
    {
      name: "check_health",
      description:
        "Quick health check — returns API status, service name, and server timestamp.",
      inputSchema: {
        type: "object",
        properties: {},
      },
    },
    {
      name: "get_pricing",
      description:
        "Get all pricing tiers with display names, monthly prices, rate limits, " +
        "SSE access, and feature lists.",
      inputSchema: {
        type: "object",
        properties: {},
      },
    },

    // ── Developer / Builder Tools (use when building apps with Modernity) ──
    {
      name: "get_api_docs",
      description:
        "Get complete API endpoint documentation for building with the Modernity API. " +
        "Returns endpoint URLs, HTTP methods, parameters, request/response schemas, authentication, " +
        "error codes, and rate limit details. Use this when a user wants to integrate Modernity " +
        "into their app, needs to know how an endpoint works, or is writing code that calls the API. " +
        "You can request docs for a specific endpoint group or get the full reference.",
      inputSchema: {
        type: "object",
        properties: {
          endpoint: {
            type: "string",
            description:
              "Filter docs to a specific endpoint group: " +
              "'recent' (GET /v1/recent), 'query' (POST /v1/query), 'multi' (POST /v1/query/multi), " +
              "'live' (GET /v1/live SSE stream), 'sources' (GET /v1/sources), 'snapshot' (GET /v1/snapshot), " +
              "'counts' (GET /v1/counts), 'analyze' (POST /v1/analyze), 'keys' (POST /v1/keys), " +
              "'auth' (authentication flow), 'all' (complete reference). Default: 'all'",
          },
        },
      },
    },
    {
      name: "generate_integration",
      description:
        "Generate ready-to-use code for integrating the Modernity API into an application. " +
        "Produces working code with authentication, error handling, rate-limit retry logic, " +
        "and best practices. Use this when a user wants code to call the API from their app, " +
        "needs a quick start snippet, or is building a feature that uses live data.",
      inputSchema: {
        type: "object",
        properties: {
          language: {
            type: "string",
            description:
              "Target language/framework: 'python', 'javascript', 'typescript', 'curl', 'nextjs', 'react', 'node'. Default: 'python'",
          },
          endpoint: {
            type: "string",
            description:
              "Which endpoint to generate code for: 'recent', 'query', 'multi', 'live_sse', " +
              "'sources', 'snapshot', 'counts', 'analyze', 'full_client'. Default: 'recent'",
          },
          use_case: {
            type: "string",
            description:
              "Optional: describe what you're building (e.g. 'crypto price dashboard', " +
              "'news monitoring bot', 'earthquake alert system') for tailored code",
          },
        },
      },
    },
    {
      name: "get_quickstart",
      description:
        "Get a step-by-step quickstart guide for integrating Modernity into a specific " +
        "framework or platform. Includes project setup, dependency installation, environment " +
        "configuration, and a working example. Use this when starting a new project with Modernity " +
        "or adding Modernity to an existing app.",
      inputSchema: {
        type: "object",
        properties: {
          framework: {
            type: "string",
            description:
              "Target framework/platform: 'python', 'flask', 'fastapi', 'django', " +
              "'nextjs', 'express', 'react', 'vue', 'svelte', 'node', 'deno', 'vercel', " +
              "'cloudflare-workers'. Default: 'python'",
          },
          use_case: {
            type: "string",
            description:
              "Optional: what you're building (e.g. 'live dashboard', 'alerting bot', " +
              "'data pipeline', 'research tool') for tailored guidance",
          },
        },
      },
    },
  ];
}

// ═══════════════════════════════════════════════════════════════════════════════
// Response Formatters — Live Data
// ═══════════════════════════════════════════════════════════════════════════════

interface AnyData {
  [key: string]: unknown;
}

function formatSources(data: AnyData): string {
  const sources = data.sources as Array<AnyData> | undefined;
  const categories = data.categories as string[] | undefined;
  if (!sources) return JSON.stringify(data, null, 2);

  const lines = [
    `${sources.length} data sources across ${categories?.length ?? "?"} categories:\n`,
  ];
  for (const s of sources) {
    lines.push(
      `  ${String(s.id).padEnd(16)} [${s.category}] ${s.description || ""}${s.latency ? ` (${s.latency})` : ""}`
    );
  }
  if (categories) lines.push(`\nCategories: ${categories.join(", ")}`);
  return lines.join("\n");
}

function formatPricing(data: AnyData): string {
  const tiers = data.tiers as Array<AnyData> | undefined;
  if (!tiers) return JSON.stringify(data, null, 2);

  const lines = ["Modernity Pricing Tiers:\n"];
  for (const t of tiers) {
    const price = t.price_monthly ? `$${t.price_monthly}/mo` : "Free";
    const rpm = t.requests_per_minute ?? "?";
    const monthly = t.monthly_calls ?? "?";
    const sse = t.has_sse ? "Yes" : "No";
    lines.push(
      `  ${String(t.display_name || t.name).padEnd(12)} ${price.padEnd(10)} ${rpm}/min  ${monthly} calls/mo  SSE: ${sse}`
    );
    const features = t.features as string[] | undefined;
    if (features?.length)
      lines.push(`${"".padEnd(25)} features: ${features.join(", ")}`);
    lines.push("");
  }
  return lines.join("\n");
}

function formatKeyInfo(data: AnyData): string {
  const lines = [
    `API Key Info:`,
    `  Email:        ${data.email}`,
    `  Tier:         ${data.tier} (effective: ${data.effective_tier})`,
    `  Subscription: ${data.subscription_status || "none"}`,
    `  Rate limits:  ${data.requests_per_minute}/min, ${data.requests_per_hour}/hr, ${data.requests_per_day}/day`,
    `  Remaining:    ${data.minute_remaining}/min, ${data.hour_remaining}/hr, ${data.day_remaining}/day`,
    `  Created:      ${data.created_at}`,
  ];
  return lines.join("\n");
}

function formatStreamStats(data: AnyData): string {
  const lines = [
    `Stream Status: ${data.status}`,
    `  Subscribers:  ${data.subscribers}`,
    `  Total msgs:   ${Number(data.total_messages).toLocaleString()}`,
    `  Broadcast:    ${Number(data.broadcast_messages).toLocaleString()}`,
  ];
  const health = data.source_health as Record<string, AnyData> | undefined;
  if (health) {
    const sorted = Object.entries(health)
      .sort((a, b) => (Number(b[1].total) || 0) - (Number(a[1].total) || 0))
      .slice(0, 10);
    lines.push(`  Top sources:`);
    for (const [name, h] of sorted) {
      lines.push(
        `    ${name.padEnd(16)} ${Number(h.total).toLocaleString()} total, ${h.recent_60s} in last 60s (${Number(h.rate_per_sec).toFixed(1)}/s)`
      );
    }
  }
  return lines.join("\n");
}

function formatRecent(data: AnyData): string {
  const messages = data.messages as Array<AnyData> | undefined;
  const lines = [
    `Buffer: ${data.total} total | Returned: ${data.count} | Offset: ${data.offset} | More: ${data.has_more}\n`,
  ];
  if (messages) {
    for (const m of messages) {
      const age = Math.round(Date.now() / 1000 - Number(m.timestamp));
      const ageStr =
        age < 60
          ? `${age}s`
          : age < 3600
            ? `${Math.round(age / 60)}m`
            : `${Math.round(age / 3600)}h`;
      const text = String(m.title || m.message || "").substring(0, 120);
      lines.push(`  [${m.source}] ${ageStr} ago — ${text}`);
    }
  }
  return lines.join("\n");
}

function formatQuery(data: AnyData): string {
  const results = data.results as Array<AnyData> | undefined;
  const lines = [
    `Query ${data.id} — ${data.latency_ms}ms, ${data.sources_queried} sources, freshness: ${data.freshness_seconds}s`,
    `Results: ${results?.length ?? 0}\n`,
  ];
  if (results) {
    for (const r of results) {
      lines.push(
        `  [${r.source}] relevance=${Number(r.relevance).toFixed(3)} age=${r.age_seconds}s`
      );
      if (r.title) lines.push(`    ${String(r.title).substring(0, 100)}`);
      if (r.summary) lines.push(`    ${String(r.summary).substring(0, 150)}`);
      lines.push("");
    }
  }
  if (!results?.length)
    lines.push("  No results. Try a longer timeframe (e.g. 1h or 24h).");
  return lines.join("\n");
}

function formatMultiQuery(data: AnyData): string {
  const results = data.results as Record<string, Array<AnyData>> | undefined;
  const lines = [
    `Multi-schema query ${data.id} — ${data.latency_ms}ms, schemas: ${data.schemas_queried}`,
    `Total results: ${data.total_results}\n`,
  ];
  if (results) {
    for (const [schema, items] of Object.entries(results)) {
      lines.push(`  [${schema}] ${items.length} results:`);
      for (const r of items.slice(0, 5)) {
        lines.push(
          `    relevance=${Number(r.relevance).toFixed(3)} — ${String(r.title || r.summary || "").substring(0, 100)}`
        );
      }
      lines.push("");
    }
  }
  if (!data.total_results)
    lines.push("  No results. Try a longer timeframe (e.g. 1h or 24h).");
  return lines.join("\n");
}

function formatAnalyze(data: AnyData): string {
  const lines = [
    `Topic Analysis: "${data.topic}"\n`,
    `  Recommended schemas: ${(data.schemas as string[] || []).join(", ")}`,
    `  Relevant sources:    ${(data.relevant_sources as string[] || []).join(", ")}`,
  ];
  const terms = data.search_terms;
  if (terms && typeof terms === "object") {
    lines.push(`  Search terms:`);
    for (const [schema, t] of Object.entries(
      terms as Record<string, string[]>
    )) {
      lines.push(`    ${schema}: ${(t || []).join(", ")}`);
    }
  }
  if (data.reasoning) lines.push(`\n  Reasoning: ${data.reasoning}`);
  return lines.join("\n");
}

// ═══════════════════════════════════════════════════════════════════════════════
// Developer / Builder Content
// ═══════════════════════════════════════════════════════════════════════════════

const API_BASE_URL = "https://api.modernity.live";

const ENDPOINT_DOCS: Record<string, string> = {
  recent: `
## GET /v1/recent — Recent Messages

Fetch recent messages from the 20,000-item ring buffer (newest-first).

**URL:** \`${API_BASE_URL}/v1/recent\`

**Authentication:** API key as query parameter \`api_key\`

**Query Parameters:**
| Parameter | Type   | Required | Default | Description |
|-----------|--------|----------|---------|-------------|
| api_key   | string | Yes      | —       | Your Modernity API key |
| limit     | int    | No       | 100     | Messages per page (1–500) |
| offset    | int    | No       | 0       | Skip first N items for pagination |
| source    | string | No       | —       | Filter by source (e.g. \`bluesky\`, \`coingecko\`, \`hackernews\`) |
| category  | string | No       | —       | Filter by category (e.g. \`crypto\`, \`news\`, \`sports\`) |
| since     | int    | No       | —       | Only messages with timestamp >= this unix timestamp |

**Response (200):**
\`\`\`json
{
  "messages": [
    {
      "id": "msg_abc123",
      "source": "bluesky",
      "category": "social",
      "timestamp": 1707400000,
      "title": "Post title or first line",
      "message": "Full message content...",
      "metadata": { "author": "user.bsky.social", "likes": 42 }
    }
  ],
  "total": 20000,
  "count": 100,
  "offset": 0,
  "has_more": true
}
\`\`\`

**Pagination:** Use \`offset\` to page through results. If \`has_more\` is true, increment offset by count.
`.trim(),

  query: `
## POST /v1/query — Semantic Search

Search across all data sources using natural language. Returns ranked results with relevance scores.

**URL:** \`${API_BASE_URL}/v1/query\`

**Authentication:** API key in JSON body or query parameter

**Request Body (JSON):**
\`\`\`json
{
  "topic": "bitcoin price movement",
  "api_key": "mod_your_key_here",
  "timeframe": "1h",
  "limit": 10,
  "format": "json"
}
\`\`\`

| Field     | Type   | Required | Default | Description |
|-----------|--------|----------|---------|-------------|
| topic     | string | Yes      | —       | Natural language search query |
| api_key   | string | Yes      | —       | Your API key |
| timeframe | string | No       | "60s"   | How far back: 60s, 5m, 10m, 20m, 1h, 24h |
| limit     | int    | No       | 10      | Max results (1–100) |
| format    | string | No       | "json"  | "json" or "markdown" |

**Response (200):**
\`\`\`json
{
  "id": "qry_abc123",
  "results": [
    {
      "source": "coingecko",
      "relevance": 0.923,
      "age_seconds": 120,
      "title": "Bitcoin $97,250",
      "summary": "BTC up 2.3% in last hour..."
    }
  ],
  "latency_ms": 450,
  "sources_queried": 4,
  "freshness_seconds": 60
}
\`\`\`

**Also available as GET:** \`GET /v1/query?api_key=KEY&topic=bitcoin&timeframe=1h\`
`.trim(),

  multi: `
## POST /v1/query/multi — Multi-Schema Search

Query across multiple Vespa schemas simultaneously. Returns results grouped by data type.

**URL:** \`${API_BASE_URL}/v1/query/multi\`

**Request Body (JSON):**
\`\`\`json
{
  "query": "earthquake california",
  "api_key": "mod_your_key_here",
  "schemas": ["doc", "geo_alert", "news"],
  "timeframe": "24h",
  "limit": 10
}
\`\`\`

| Field     | Type     | Required | Default | Description |
|-----------|----------|----------|---------|-------------|
| query     | string   | Yes      | —       | Natural language query |
| api_key   | string   | Yes      | —       | Your API key |
| schemas   | string[] | No       | all     | Data types: doc, ticker, news, geo_alert |
| timeframe | string   | No       | "10m"   | How far back to search |
| limit     | int      | No       | 10      | Max results per schema |

**Response (200):**
\`\`\`json
{
  "id": "mqry_abc123",
  "results": {
    "doc": [ { "relevance": 0.85, "title": "...", "summary": "..." } ],
    "geo_alert": [ { "relevance": 0.92, "title": "M4.2 near LA", "summary": "..." } ]
  },
  "total_results": 8,
  "schemas_queried": "doc, geo_alert, news",
  "latency_ms": 620
}
\`\`\`
`.trim(),

  live: `
## GET /v1/live — Server-Sent Events (SSE) Stream

Real-time stream of all data sources via SSE. **Requires Growth tier or higher.**

**URL:** \`${API_BASE_URL}/v1/live\`

**Authentication:** API key as query parameter

**Query Parameters:**
| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| api_key   | string | Yes      | Your API key (must be Growth tier+) |
| category  | string | No       | Filter by category |
| source    | string | No       | Filter by source |

**SSE Events:**

1. **connected** — Sent on connection:
\`\`\`
event: connected
data: {"tier": "growth", "sources": 23, "message": "Connected to Modernity live stream"}
\`\`\`

2. **item** — Real-time data:
\`\`\`
event: item
data: {"source": "bluesky", "category": "social", "timestamp": 1707400000, "title": "...", "message": "..."}
\`\`\`

3. **stats** — Hub statistics (every 30s):
\`\`\`
event: stats
data: {"subscribers": 12, "total_messages": 1500000, "sources_active": 23}
\`\`\`

4. **error** — If your tier doesn't support SSE:
\`\`\`
event: error
data: {"error": "SSE streaming requires Growth tier or higher.", "code": "SSE_TIER_REQUIRED"}
\`\`\`

**Tier Gating:** Free, Starter, and Pro tiers receive an error event and the connection closes. Use REST endpoints (/v1/recent, /v1/query) instead.
`.trim(),

  sources: `
## GET /v1/sources — List Data Sources

List all available data sources with categories and latency info. No authentication required.

**URL:** \`${API_BASE_URL}/v1/sources\`

**Response (200):**
\`\`\`json
{
  "sources": [
    { "id": "bluesky", "category": "social", "description": "Bluesky Jetstream firehose", "latency": "live" },
    { "id": "coingecko", "category": "crypto", "description": "Top cryptocurrency prices", "latency": "10s" },
    { "id": "hackernews", "category": "tech", "description": "Hacker News stories", "latency": "30s" }
  ],
  "categories": ["social", "crypto", "finance", "news", "tech", "geo", "aviation", "space", "security", "research", "sports"]
}
\`\`\`
`.trim(),

  snapshot: `
## GET /v1/snapshot — Buffer Metadata Snapshot

Get buffer metadata (counts, time range, category breakdown) without transferring message bodies. Use this to understand what's in the buffer before making targeted /v1/recent calls.

**URL:** \`${API_BASE_URL}/v1/snapshot\`

**Query Parameters:**
| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| api_key   | string | Yes      | Your API key |

**Response (200):**
\`\`\`json
{
  "total_items": 20000,
  "oldest_timestamp": 1707300000,
  "newest_timestamp": 1707400000,
  "sources": { "bluesky": 5000, "coingecko": 800, "hackernews": 1200 },
  "categories": { "social": 6000, "crypto": 1500, "tech": 2000 }
}
\`\`\`
`.trim(),

  counts: `
## GET /v1/counts — Message Counts

Get aggregated message counts grouped by source, category, or both. Useful for building dashboards.

**URL:** \`${API_BASE_URL}/v1/counts\`

**Query Parameters:**
| Parameter | Type   | Required | Default  | Description |
|-----------|--------|----------|----------|-------------|
| api_key   | string | Yes      | —        | Your API key |
| group_by  | string | No       | "source" | Group by: source, category, or both |
| since     | int    | No       | —        | Only count messages after this unix timestamp |
| before    | int    | No       | —        | Only count messages before this unix timestamp |

**Response (200):**
\`\`\`json
{
  "group_by": "source",
  "counts": { "bluesky": 5200, "coingecko": 890, "hackernews": 1100 },
  "total": 20000,
  "time_range": { "since": 1707300000, "before": 1707400000 }
}
\`\`\`
`.trim(),

  analyze: `
## POST /v1/analyze — AI Topic Analysis

Use AI to analyze a topic and get recommendations for which schemas, sources, and search terms to use.

**URL:** \`${API_BASE_URL}/v1/analyze\`

**Request Body (JSON):**
\`\`\`json
{
  "topic": "impact of AI on healthcare",
  "api_key": "mod_your_key_here"
}
\`\`\`

**Response (200):**
\`\`\`json
{
  "topic": "impact of AI on healthcare",
  "schemas": ["doc", "news"],
  "relevant_sources": ["arxiv", "hackernews", "gdelt"],
  "search_terms": {
    "doc": ["AI healthcare", "machine learning medicine", "clinical AI"],
    "news": ["artificial intelligence hospital", "AI diagnosis"]
  },
  "reasoning": "Healthcare AI spans research papers (arxiv) and tech news..."
}
\`\`\`
`.trim(),

  keys: `
## POST /v1/keys — Generate API Key

Create a new API key. Also available via the web dashboard at https://modernity.live.

**URL:** \`${API_BASE_URL}/v1/keys\`

**Request Body (JSON):**
\`\`\`json
{
  "email": "you@example.com",
  "name": "My App Key"
}
\`\`\`

**Response (200):**
\`\`\`json
{
  "api_key": "mod_abc123...",
  "email": "you@example.com",
  "tier": "free",
  "requests_per_minute": 5,
  "monthly_call_limit": 200,
  "created_at": "2026-01-15T00:00:00Z"
}
\`\`\`

## GET /v1/keys/info — Key Info

Check your API key's tier, usage, and remaining quota.

**URL:** \`${API_BASE_URL}/v1/keys/info?api_key=mod_your_key_here\`

**Response (200):**
\`\`\`json
{
  "email": "you@example.com",
  "tier": "free",
  "effective_tier": "free",
  "subscription_status": "active",
  "requests_per_minute": 5,
  "requests_per_hour": 200,
  "requests_per_day": 200,
  "minute_remaining": 4,
  "hour_remaining": 195,
  "day_remaining": 195,
  "created_at": "2026-01-15T00:00:00Z"
}
\`\`\`
`.trim(),

  auth: `
## Authentication

All API endpoints use **API key authentication** via query parameter.

### Getting a Key
1. Go to https://modernity.live and sign up (email-based, no password)
2. Your API key is displayed on signup and in the dashboard
3. Or call \`POST /v1/keys\` with your email

### Using Your Key
Pass \`api_key\` as a **query parameter** on GET requests or in the **JSON body** on POST requests:

\`\`\`bash
# GET request — api_key in query string
curl "https://api.modernity.live/v1/recent?api_key=mod_your_key&limit=10"

# POST request — api_key in JSON body
curl -X POST https://api.modernity.live/v1/query \\
  -H "Content-Type: application/json" \\
  -d '{"topic": "bitcoin", "api_key": "mod_your_key"}'
\`\`\`

### Rate Limits
Rate limit headers are returned with every response:
- \`X-RateLimit-Limit\`: Requests allowed per minute
- \`X-RateLimit-Remaining\`: Requests remaining in current window
- \`Retry-After\`: Seconds to wait (on 429 responses)

### Error Codes
| HTTP Status | Code | Meaning |
|-------------|------|---------|
| 401 | INVALID_API_KEY | API key is invalid or revoked |
| 403 | ACCESS_DENIED | Feature requires higher tier |
| 429 | RATE_LIMITED | Too many requests, wait and retry |
| 422 | VALIDATION_ERROR | Missing or invalid parameters |

### Tiers
| Tier | Price | Rate Limit | Monthly Calls | SSE |
|------|-------|-----------|---------------|-----|
| Free | $0 | 5/min | 200 | No |
| Starter | $49/mo | 30/min | 15,000 | No |
| Pro | $99/mo | 250/min | 100,000 | No |
| Growth | $299/mo | 10,000/min | 1,000,000 | Yes |
| Enterprise | Custom | Custom | Unlimited | Yes |
`.trim(),
};

function getApiDocs(endpoint?: string): string {
  const key = ((endpoint as string) || "all").toLowerCase();

  if (key === "all") {
    const sections = [
      "# Modernity API Reference\n",
      `Base URL: \`${API_BASE_URL}\`\n`,
      "All endpoints use API key authentication via the \`api_key\` query parameter.\n",
      "---",
      ENDPOINT_DOCS.auth,
      "---",
      ENDPOINT_DOCS.recent,
      "---",
      ENDPOINT_DOCS.query,
      "---",
      ENDPOINT_DOCS.multi,
      "---",
      ENDPOINT_DOCS.live,
      "---",
      ENDPOINT_DOCS.sources,
      "---",
      ENDPOINT_DOCS.snapshot,
      "---",
      ENDPOINT_DOCS.counts,
      "---",
      ENDPOINT_DOCS.analyze,
      "---",
      ENDPOINT_DOCS.keys,
    ];
    return sections.join("\n\n");
  }

  const doc = ENDPOINT_DOCS[key];
  if (!doc) {
    return (
      `Unknown endpoint: '${key}'. Available endpoints:\n` +
      Object.keys(ENDPOINT_DOCS).map((k) => `  - ${k}`).join("\n")
    );
  }
  return doc;
}

// ── Code Generation ──────────────────────────────────────────────────────────

function generateIntegration(
  language?: string,
  endpoint?: string,
  useCase?: string
): string {
  const lang = ((language as string) || "python").toLowerCase();
  const ep = ((endpoint as string) || "recent").toLowerCase();
  const useCaseNote = useCase ? `\n# Use case: ${useCase}\n` : "";

  const snippets: Record<string, Record<string, string>> = {
    python: {
      recent: `
"""Modernity API — Fetch Recent Messages (Python)"""
${useCaseNote}
import requests
import os
import time

API_KEY = os.environ.get("MODERNITY_API_KEY", "mod_your_key_here")
BASE_URL = "https://api.modernity.live"

def get_recent(limit=20, source=None, category=None):
    """Fetch recent messages from the live buffer."""
    params = {"api_key": API_KEY, "limit": limit}
    if source:
        params["source"] = source
    if category:
        params["category"] = category

    resp = requests.get(f"{BASE_URL}/v1/recent", params=params, timeout=15)

    if resp.status_code == 429:
        retry_after = int(resp.headers.get("Retry-After", 60))
        print(f"Rate limited. Retrying in {retry_after}s...")
        time.sleep(retry_after)
        return get_recent(limit, source, category)

    resp.raise_for_status()
    return resp.json()

# Example usage
data = get_recent(limit=10, source="hackernews")
for msg in data["messages"]:
    print(f"[{msg['source']}] {msg.get('title', msg.get('message', ''))[:80]}")
`.trim(),

      query: `
"""Modernity API — Semantic Search (Python)"""
${useCaseNote}
import requests
import os

API_KEY = os.environ.get("MODERNITY_API_KEY", "mod_your_key_here")
BASE_URL = "https://api.modernity.live"

def search_topic(topic, timeframe="1h", limit=10):
    """Semantic search across all data sources."""
    resp = requests.post(
        f"{BASE_URL}/v1/query",
        json={
            "topic": topic,
            "api_key": API_KEY,
            "timeframe": timeframe,
            "limit": limit,
        },
        timeout=30,
    )
    resp.raise_for_status()
    return resp.json()

# Example usage
results = search_topic("latest AI developments", timeframe="24h")
for r in results.get("results", []):
    print(f"  [{r['source']}] relevance={r['relevance']:.3f} — {r.get('title', '')[:80]}")
`.trim(),

      multi: `
"""Modernity API — Multi-Schema Query (Python)"""
${useCaseNote}
import requests
import os

API_KEY = os.environ.get("MODERNITY_API_KEY", "mod_your_key_here")
BASE_URL = "https://api.modernity.live"

def multi_query(query, schemas=None, timeframe="1h", limit=10):
    """Query across multiple data types simultaneously."""
    body = {
        "query": query,
        "api_key": API_KEY,
        "timeframe": timeframe,
        "limit": limit,
    }
    if schemas:
        body["schemas"] = schemas

    resp = requests.post(f"{BASE_URL}/v1/query/multi", json=body, timeout=30)
    resp.raise_for_status()
    return resp.json()

# Example: search financial tickers and news about crypto
data = multi_query("bitcoin ethereum", schemas=["ticker", "news"], timeframe="24h")
for schema, items in data.get("results", {}).items():
    print(f"\\n[{schema}] {len(items)} results:")
    for r in items[:3]:
        print(f"  {r.get('title', r.get('summary', ''))[:80]}")
`.trim(),

      live_sse: `
"""Modernity API — SSE Live Stream (Python)"""
# Requires Growth tier ($299/mo) or higher
${useCaseNote}
import requests
import os
import json

API_KEY = os.environ.get("MODERNITY_API_KEY", "mod_your_key_here")
BASE_URL = "https://api.modernity.live"

def stream_live(source=None, category=None, callback=None):
    """Connect to the live SSE stream. Requires Growth tier."""
    params = {"api_key": API_KEY}
    if source:
        params["source"] = source
    if category:
        params["category"] = category

    with requests.get(
        f"{BASE_URL}/v1/live",
        params=params,
        stream=True,
        timeout=None,
    ) as resp:
        resp.raise_for_status()
        event_type = None
        data_lines = []
        for line in resp.iter_lines(decode_unicode=True):
            if line.startswith("event: "):
                event_type = line[7:]
            elif line.startswith("data: "):
                data_lines.append(line[6:])
            elif line == "":
                if data_lines:
                    data = json.loads("".join(data_lines))
                    if callback:
                        callback(event_type, data)
                    else:
                        print(f"[{event_type}] {json.dumps(data)[:120]}")
                event_type = None
                data_lines = []

# Example: stream crypto data
def on_event(event, data):
    if event == "item":
        print(f"[{data['source']}] {data.get('title', data.get('message', ''))[:80]}")

stream_live(category="crypto", callback=on_event)
`.trim(),

      full_client: `
"""Modernity API — Full Client with Rate Limit Handling (Python)"""
${useCaseNote}
import requests
import os
import time
from typing import Optional

class ModernityClient:
    """Production-ready Modernity API client with retry logic."""

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.environ.get("MODERNITY_API_KEY", "")
        self.base_url = "https://api.modernity.live"
        self.session = requests.Session()
        self.session.timeout = 30

    def _request(self, method, path, **kwargs):
        """Make an API request with automatic retry on rate limits."""
        for attempt in range(3):
            resp = self.session.request(method, f"{self.base_url}{path}", **kwargs)
            if resp.status_code == 429:
                wait = int(resp.headers.get("Retry-After", 2 ** attempt))
                time.sleep(wait)
                continue
            resp.raise_for_status()
            return resp.json()
        raise Exception("Rate limited after 3 retries")

    def recent(self, limit=20, source=None, category=None):
        params = {"api_key": self.api_key, "limit": limit}
        if source: params["source"] = source
        if category: params["category"] = category
        return self._request("GET", "/v1/recent", params=params)

    def search(self, topic, timeframe="1h", limit=10):
        return self._request("POST", "/v1/query", json={
            "topic": topic, "api_key": self.api_key,
            "timeframe": timeframe, "limit": limit,
        })

    def multi_search(self, query, schemas=None, timeframe="1h", limit=10):
        body = {"query": query, "api_key": self.api_key,
                "timeframe": timeframe, "limit": limit}
        if schemas: body["schemas"] = schemas
        return self._request("POST", "/v1/query/multi", json=body)

    def sources(self):
        return self._request("GET", "/v1/sources")

    def key_info(self):
        return self._request("GET", "/v1/keys/info", params={"api_key": self.api_key})

    def health(self):
        return self._request("GET", "/health")

# Usage
client = ModernityClient()  # uses MODERNITY_API_KEY env var
print(client.health())
data = client.recent(limit=5, source="hackernews")
for msg in data["messages"]:
    print(f"  [{msg['source']}] {msg.get('title', '')[:80]}")
`.trim(),

      sources: `
"""Modernity API — List Sources (Python)"""
import requests

resp = requests.get("https://api.modernity.live/v1/sources", timeout=10)
resp.raise_for_status()
data = resp.json()

for src in data["sources"]:
    print(f"  {src['id']:<16} [{src['category']}] {src.get('description', '')} ({src.get('latency', '?')})")
print(f"\\nCategories: {', '.join(data['categories'])}")
`.trim(),

      snapshot: `
"""Modernity API — Buffer Snapshot (Python)"""
import requests, os

API_KEY = os.environ.get("MODERNITY_API_KEY", "mod_your_key_here")
resp = requests.get(
    "https://api.modernity.live/v1/snapshot",
    params={"api_key": API_KEY},
    timeout=15,
)
resp.raise_for_status()
print(resp.json())
`.trim(),

      counts: `
"""Modernity API — Message Counts (Python)"""
import requests, os

API_KEY = os.environ.get("MODERNITY_API_KEY", "mod_your_key_here")
resp = requests.get(
    "https://api.modernity.live/v1/counts",
    params={"api_key": API_KEY, "group_by": "source"},
    timeout=15,
)
resp.raise_for_status()
for source, count in sorted(resp.json()["counts"].items(), key=lambda x: -x[1]):
    print(f"  {source:<16} {count}")
`.trim(),

      analyze: `
"""Modernity API — AI Topic Analysis (Python)"""
import requests, os

API_KEY = os.environ.get("MODERNITY_API_KEY", "mod_your_key_here")
resp = requests.post(
    "https://api.modernity.live/v1/analyze",
    json={"topic": "renewable energy trends", "api_key": API_KEY},
    timeout=30,
)
resp.raise_for_status()
data = resp.json()
print(f"Schemas: {data['schemas']}")
print(f"Sources: {data['relevant_sources']}")
print(f"Reasoning: {data.get('reasoning', '')}")
`.trim(),
    },

    javascript: {
      recent: `
// Modernity API — Fetch Recent Messages (JavaScript/Node.js)
${useCaseNote}
const API_KEY = process.env.MODERNITY_API_KEY || "mod_your_key_here";
const BASE_URL = "https://api.modernity.live";

async function getRecent({ limit = 20, source, category } = {}) {
  const params = new URLSearchParams({ api_key: API_KEY, limit: String(limit) });
  if (source) params.set("source", source);
  if (category) params.set("category", category);

  const res = await fetch(\`\${BASE_URL}/v1/recent?\${params}\`);

  if (res.status === 429) {
    const retryAfter = parseInt(res.headers.get("Retry-After") || "60", 10);
    console.log(\`Rate limited. Retrying in \${retryAfter}s...\`);
    await new Promise((r) => setTimeout(r, retryAfter * 1000));
    return getRecent({ limit, source, category });
  }

  if (!res.ok) throw new Error(\`HTTP \${res.status}: \${await res.text()}\`);
  return res.json();
}

// Example usage
const data = await getRecent({ limit: 10, source: "hackernews" });
data.messages.forEach((m) =>
  console.log(\`[\${m.source}] \${(m.title || m.message || "").slice(0, 80)}\`)
);
`.trim(),

      query: `
// Modernity API — Semantic Search (JavaScript/Node.js)
${useCaseNote}
const API_KEY = process.env.MODERNITY_API_KEY || "mod_your_key_here";
const BASE_URL = "https://api.modernity.live";

async function searchTopic(topic, { timeframe = "1h", limit = 10 } = {}) {
  const res = await fetch(\`\${BASE_URL}/v1/query\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic, api_key: API_KEY, timeframe, limit }),
  });
  if (!res.ok) throw new Error(\`HTTP \${res.status}: \${await res.text()}\`);
  return res.json();
}

const results = await searchTopic("latest AI developments", { timeframe: "24h" });
results.results.forEach((r) =>
  console.log(\`  [\${r.source}] relevance=\${r.relevance.toFixed(3)} — \${(r.title || "").slice(0, 80)}\`)
);
`.trim(),

      live_sse: `
// Modernity API — SSE Live Stream (JavaScript/Browser or Node 18+)
// Requires Growth tier ($299/mo) or higher
${useCaseNote}
const API_KEY = "mod_your_key_here"; // Use env var in production

const params = new URLSearchParams({ api_key: API_KEY });
const eventSource = new EventSource(\`https://api.modernity.live/v1/live?\${params}\`);

eventSource.addEventListener("connected", (e) => {
  console.log("Connected:", JSON.parse(e.data));
});

eventSource.addEventListener("item", (e) => {
  const item = JSON.parse(e.data);
  console.log(\`[\${item.source}] \${item.title || item.message}\`);
});

eventSource.addEventListener("error", (e) => {
  if (e.data) {
    const err = JSON.parse(e.data);
    if (err.code === "SSE_TIER_REQUIRED") {
      console.error("SSE requires Growth tier. Use /v1/recent for polling instead.");
      eventSource.close();
    }
  }
});
`.trim(),

      full_client: `
// Modernity API — Full Client (JavaScript/TypeScript)
${useCaseNote}
class ModernityClient {
  constructor(apiKey) {
    this.apiKey = apiKey || process.env.MODERNITY_API_KEY || "";
    this.baseUrl = "https://api.modernity.live";
  }

  async _request(method, path, { params, body } = {}) {
    const url = new URL(path, this.baseUrl);
    if (params) Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));

    for (let attempt = 0; attempt < 3; attempt++) {
      const res = await fetch(url.toString(), {
        method,
        headers: body ? { "Content-Type": "application/json" } : undefined,
        body: body ? JSON.stringify(body) : undefined,
      });

      if (res.status === 429) {
        const wait = parseInt(res.headers.get("Retry-After") || String(2 ** attempt), 10);
        await new Promise((r) => setTimeout(r, wait * 1000));
        continue;
      }
      if (!res.ok) throw new Error(\`HTTP \${res.status}: \${await res.text()}\`);
      return res.json();
    }
    throw new Error("Rate limited after 3 retries");
  }

  recent(opts = {}) {
    return this._request("GET", "/v1/recent", { params: { api_key: this.apiKey, ...opts } });
  }

  search(topic, opts = {}) {
    return this._request("POST", "/v1/query", {
      body: { topic, api_key: this.apiKey, ...opts },
    });
  }

  multiSearch(query, opts = {}) {
    return this._request("POST", "/v1/query/multi", {
      body: { query, api_key: this.apiKey, ...opts },
    });
  }

  sources() { return this._request("GET", "/v1/sources"); }
  health() { return this._request("GET", "/health"); }
  keyInfo() { return this._request("GET", "/v1/keys/info", { params: { api_key: this.apiKey } }); }
}

// Usage
const client = new ModernityClient();
console.log(await client.health());
const data = await client.recent({ limit: 5, source: "hackernews" });
data.messages.forEach((m) => console.log(\`  [\${m.source}] \${m.title?.slice(0, 80)}\`));
`.trim(),

      multi: `
// Modernity API — Multi-Schema Query (JavaScript)
${useCaseNote}
const API_KEY = process.env.MODERNITY_API_KEY || "mod_your_key_here";

async function multiQuery(query, { schemas, timeframe = "1h", limit = 10 } = {}) {
  const res = await fetch("https://api.modernity.live/v1/query/multi", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, api_key: API_KEY, schemas, timeframe, limit }),
  });
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}

const data = await multiQuery("earthquake", { schemas: ["geo_alert", "news"], timeframe: "24h" });
for (const [schema, items] of Object.entries(data.results)) {
  console.log(\`[\${schema}] \${items.length} results\`);
}
`.trim(),

      sources: `
// Modernity API — List Sources (JavaScript)
const res = await fetch("https://api.modernity.live/v1/sources");
const { sources, categories } = await res.json();
sources.forEach((s) => console.log(\`  \${s.id.padEnd(16)} [\${s.category}] \${s.description}\`));
`.trim(),

      snapshot: `
// Modernity API — Buffer Snapshot (JavaScript)
const API_KEY = process.env.MODERNITY_API_KEY || "mod_your_key_here";
const res = await fetch(\`https://api.modernity.live/v1/snapshot?api_key=\${API_KEY}\`);
console.log(await res.json());
`.trim(),

      counts: `
// Modernity API — Message Counts (JavaScript)
const API_KEY = process.env.MODERNITY_API_KEY || "mod_your_key_here";
const res = await fetch(\`https://api.modernity.live/v1/counts?api_key=\${API_KEY}&group_by=source\`);
const data = await res.json();
Object.entries(data.counts).sort((a, b) => b[1] - a[1]).forEach(([src, n]) =>
  console.log(\`  \${src.padEnd(16)} \${n}\`)
);
`.trim(),

      analyze: `
// Modernity API — AI Topic Analysis (JavaScript)
const API_KEY = process.env.MODERNITY_API_KEY || "mod_your_key_here";
const res = await fetch("https://api.modernity.live/v1/analyze", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ topic: "renewable energy trends", api_key: API_KEY }),
});
const data = await res.json();
console.log("Schemas:", data.schemas);
console.log("Sources:", data.relevant_sources);
`.trim(),
    },

    curl: {
      recent: `
# Modernity API — Fetch Recent Messages (curl)
${useCaseNote}
# Set your API key
export MODERNITY_API_KEY="mod_your_key_here"

# Get 10 most recent messages
curl -s "https://api.modernity.live/v1/recent?api_key=$MODERNITY_API_KEY&limit=10" | python3 -m json.tool

# Filter by source
curl -s "https://api.modernity.live/v1/recent?api_key=$MODERNITY_API_KEY&source=hackernews&limit=5"

# Filter by category
curl -s "https://api.modernity.live/v1/recent?api_key=$MODERNITY_API_KEY&category=crypto&limit=5"
`.trim(),

      query: `
# Modernity API — Semantic Search (curl)
${useCaseNote}
export MODERNITY_API_KEY="mod_your_key_here"

curl -s -X POST https://api.modernity.live/v1/query \\
  -H "Content-Type: application/json" \\
  -d '{
    "topic": "latest AI developments",
    "api_key": "'$MODERNITY_API_KEY'",
    "timeframe": "24h",
    "limit": 10
  }' | python3 -m json.tool
`.trim(),

      live_sse: `
# Modernity API — SSE Live Stream (curl)
# Requires Growth tier ($299/mo) or higher
${useCaseNote}
export MODERNITY_API_KEY="mod_your_key_here"

# Stream all sources (Ctrl+C to stop)
curl -N "https://api.modernity.live/v1/live?api_key=$MODERNITY_API_KEY"

# Stream only crypto data
curl -N "https://api.modernity.live/v1/live?api_key=$MODERNITY_API_KEY&category=crypto"
`.trim(),

      full_client: `
# Modernity API — Common Operations (curl)
${useCaseNote}
export MODERNITY_API_KEY="mod_your_key_here"

# Health check (no auth)
curl -s https://api.modernity.live/health

# List sources (no auth)
curl -s https://api.modernity.live/v1/sources

# Check key info
curl -s "https://api.modernity.live/v1/keys/info?api_key=$MODERNITY_API_KEY"

# Recent messages
curl -s "https://api.modernity.live/v1/recent?api_key=$MODERNITY_API_KEY&limit=5"

# Semantic search
curl -s -X POST https://api.modernity.live/v1/query \\
  -H "Content-Type: application/json" \\
  -d '{"topic": "bitcoin", "api_key": "'$MODERNITY_API_KEY'", "timeframe": "1h"}'

# Buffer snapshot
curl -s "https://api.modernity.live/v1/snapshot?api_key=$MODERNITY_API_KEY"
`.trim(),

      multi: `
# Modernity API — Multi-Schema Query (curl)
${useCaseNote}
export MODERNITY_API_KEY="mod_your_key_here"

curl -s -X POST https://api.modernity.live/v1/query/multi \\
  -H "Content-Type: application/json" \\
  -d '{
    "query": "earthquake",
    "api_key": "'$MODERNITY_API_KEY'",
    "schemas": ["geo_alert", "news"],
    "timeframe": "24h"
  }' | python3 -m json.tool
`.trim(),

      sources: `
# List all data sources (no auth required)
curl -s https://api.modernity.live/v1/sources | python3 -m json.tool
`.trim(),

      snapshot: `
# Buffer metadata snapshot
export MODERNITY_API_KEY="mod_your_key_here"
curl -s "https://api.modernity.live/v1/snapshot?api_key=$MODERNITY_API_KEY" | python3 -m json.tool
`.trim(),

      counts: `
# Message counts grouped by source
export MODERNITY_API_KEY="mod_your_key_here"
curl -s "https://api.modernity.live/v1/counts?api_key=$MODERNITY_API_KEY&group_by=source" | python3 -m json.tool
`.trim(),

      analyze: `
# AI topic analysis
export MODERNITY_API_KEY="mod_your_key_here"
curl -s -X POST https://api.modernity.live/v1/analyze \\
  -H "Content-Type: application/json" \\
  -d '{"topic": "renewable energy", "api_key": "'$MODERNITY_API_KEY'"}' | python3 -m json.tool
`.trim(),
    },
  };

  // Aliases
  snippets.typescript = snippets.javascript;
  snippets.node = snippets.javascript;
  snippets.ts = snippets.javascript;
  snippets.js = snippets.javascript;
  snippets.py = snippets.python;
  snippets.bash = snippets.curl;
  snippets.shell = snippets.curl;

  const langSnippets = snippets[lang];
  if (!langSnippets) {
    return (
      `Unsupported language: '${lang}'. Available languages:\n` +
      `  - python (or py)\n` +
      `  - javascript (or js, typescript, ts, node)\n` +
      `  - curl (or bash, shell)\n\n` +
      `For framework-specific code, use the get_quickstart tool.`
    );
  }

  const code = langSnippets[ep];
  if (!code) {
    return (
      `No snippet for endpoint '${ep}' in ${lang}. Available endpoints:\n` +
      Object.keys(langSnippets).map((k) => `  - ${k}`).join("\n")
    );
  }

  return code;
}

// ── Quickstart Guides ────────────────────────────────────────────────────────

function getQuickstart(framework?: string, useCase?: string): string {
  const fw = ((framework as string) || "python").toLowerCase();
  const useCaseNote = useCase ? `\n> Building: ${useCase}\n` : "";

  const guides: Record<string, string> = {
    python: `
# Quickstart: Modernity API with Python
${useCaseNote}
## 1. Install dependencies

\`\`\`bash
pip install requests
\`\`\`

## 2. Set your API key

\`\`\`bash
export MODERNITY_API_KEY="mod_your_key_here"
\`\`\`

Get a free key at https://modernity.live (no credit card required).

## 3. Create your script

\`\`\`python
import requests
import os

API_KEY = os.environ["MODERNITY_API_KEY"]
BASE = "https://api.modernity.live"

# Fetch recent data
data = requests.get(f"{BASE}/v1/recent", params={"api_key": API_KEY, "limit": 10}).json()
for msg in data["messages"]:
    print(f"[{msg['source']}] {msg.get('title', msg.get('message', ''))[:80]}")

# Semantic search
results = requests.post(f"{BASE}/v1/query", json={
    "topic": "bitcoin price",
    "api_key": API_KEY,
    "timeframe": "1h",
}).json()
for r in results.get("results", []):
    print(f"  relevance={r['relevance']:.3f} — {r.get('title', '')[:60]}")
\`\`\`

## 4. Run it

\`\`\`bash
python your_script.py
\`\`\`

## Rate Limits (Free Tier)
- 5 requests/minute, 200 calls/month
- Handle 429 responses with \`Retry-After\` header
- Upgrade at https://modernity.live/#pricing for higher limits

## Next Steps
- Use \`generate_integration\` tool for production-ready code with retry logic
- Use \`get_api_docs\` tool for full endpoint reference
`.trim(),

    flask: `
# Quickstart: Modernity API with Flask
${useCaseNote}
## 1. Install dependencies

\`\`\`bash
pip install flask requests
\`\`\`

## 2. Set your API key

\`\`\`bash
export MODERNITY_API_KEY="mod_your_key_here"
\`\`\`

## 3. Create app.py

\`\`\`python
from flask import Flask, jsonify, request
import requests
import os

app = Flask(__name__)
API_KEY = os.environ["MODERNITY_API_KEY"]
BASE = "https://api.modernity.live"

@app.route("/api/feed")
def feed():
    source = request.args.get("source")
    limit = request.args.get("limit", 20, type=int)
    params = {"api_key": API_KEY, "limit": limit}
    if source:
        params["source"] = source
    resp = requests.get(f"{BASE}/v1/recent", params=params, timeout=15)
    return jsonify(resp.json())

@app.route("/api/search")
def search():
    topic = request.args.get("q", "")
    if not topic:
        return jsonify({"error": "Missing ?q= parameter"}), 400
    resp = requests.post(f"{BASE}/v1/query", json={
        "topic": topic, "api_key": API_KEY, "timeframe": "1h",
    }, timeout=30)
    return jsonify(resp.json())

if __name__ == "__main__":
    app.run(debug=True, port=5000)
\`\`\`

## 4. Run it

\`\`\`bash
python app.py
# Visit http://localhost:5000/api/feed?source=hackernews
# Visit http://localhost:5000/api/search?q=bitcoin
\`\`\`
`.trim(),

    fastapi: `
# Quickstart: Modernity API with FastAPI
${useCaseNote}
## 1. Install dependencies

\`\`\`bash
pip install fastapi uvicorn httpx
\`\`\`

## 2. Set your API key

\`\`\`bash
export MODERNITY_API_KEY="mod_your_key_here"
\`\`\`

## 3. Create main.py

\`\`\`python
from fastapi import FastAPI, Query
import httpx
import os

app = FastAPI(title="My Modernity App")
API_KEY = os.environ["MODERNITY_API_KEY"]
BASE = "https://api.modernity.live"

@app.get("/feed")
async def feed(source: str = None, limit: int = Query(20, ge=1, le=500)):
    params = {"api_key": API_KEY, "limit": limit}
    if source:
        params["source"] = source
    async with httpx.AsyncClient() as client:
        resp = await client.get(f"{BASE}/v1/recent", params=params, timeout=15)
        return resp.json()

@app.get("/search")
async def search(q: str = Query(..., min_length=1), timeframe: str = "1h"):
    async with httpx.AsyncClient() as client:
        resp = await client.post(f"{BASE}/v1/query", json={
            "topic": q, "api_key": API_KEY, "timeframe": timeframe,
        }, timeout=30)
        return resp.json()
\`\`\`

## 4. Run it

\`\`\`bash
uvicorn main:app --reload
# Visit http://localhost:8000/docs for interactive API docs
\`\`\`
`.trim(),

    nextjs: `
# Quickstart: Modernity API with Next.js
${useCaseNote}
## 1. Create a Next.js app (if starting fresh)

\`\`\`bash
npx create-next-app@latest my-modernity-app --typescript
cd my-modernity-app
\`\`\`

## 2. Set your API key

Create \`.env.local\`:
\`\`\`
MODERNITY_API_KEY=mod_your_key_here
\`\`\`

## 3. Create an API route

\`app/api/feed/route.ts\`:
\`\`\`typescript
import { NextResponse } from "next/server";

const API_KEY = process.env.MODERNITY_API_KEY!;
const BASE = "https://api.modernity.live";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const source = searchParams.get("source") || undefined;
  const limit = searchParams.get("limit") || "20";

  const params = new URLSearchParams({ api_key: API_KEY, limit });
  if (source) params.set("source", source);

  const res = await fetch(\`\${BASE}/v1/recent?\${params}\`, {
    next: { revalidate: 10 }, // Cache for 10 seconds
  });

  if (!res.ok) {
    return NextResponse.json({ error: "API error" }, { status: res.status });
  }
  return NextResponse.json(await res.json());
}
\`\`\`

## 4. Create a search route

\`app/api/search/route.ts\`:
\`\`\`typescript
import { NextResponse } from "next/server";

const API_KEY = process.env.MODERNITY_API_KEY!;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const topic = searchParams.get("q");
  if (!topic) return NextResponse.json({ error: "Missing ?q=" }, { status: 400 });

  const res = await fetch("https://api.modernity.live/v1/query", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic, api_key: API_KEY, timeframe: "1h" }),
  });

  return NextResponse.json(await res.json());
}
\`\`\`

## 5. Use in a component

\`app/page.tsx\`:
\`\`\`tsx
"use client";
import { useEffect, useState } from "react";

export default function Home() {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    fetch("/api/feed?source=hackernews&limit=10")
      .then((r) => r.json())
      .then((d) => setMessages(d.messages || []));
  }, []);

  return (
    <main>
      <h1>Live Feed</h1>
      {messages.map((m: any) => (
        <div key={m.id}>
          <strong>[{m.source}]</strong> {m.title || m.message}
        </div>
      ))}
    </main>
  );
}
\`\`\`

## 6. Run it

\`\`\`bash
npm run dev
# Visit http://localhost:3000
\`\`\`

## Important: Keep your API key server-side
Never expose \`MODERNITY_API_KEY\` to the browser. Always proxy through your API routes.
`.trim(),

    express: `
# Quickstart: Modernity API with Express.js
${useCaseNote}
## 1. Setup

\`\`\`bash
mkdir my-modernity-app && cd my-modernity-app
npm init -y
npm install express
\`\`\`

## 2. Set your API key

\`\`\`bash
export MODERNITY_API_KEY="mod_your_key_here"
\`\`\`

## 3. Create server.js

\`\`\`javascript
const express = require("express");
const app = express();
const API_KEY = process.env.MODERNITY_API_KEY;
const BASE = "https://api.modernity.live";

app.get("/api/feed", async (req, res) => {
  const params = new URLSearchParams({ api_key: API_KEY, limit: req.query.limit || "20" });
  if (req.query.source) params.set("source", req.query.source);

  const resp = await fetch(\`\${BASE}/v1/recent?\${params}\`);
  res.json(await resp.json());
});

app.get("/api/search", async (req, res) => {
  if (!req.query.q) return res.status(400).json({ error: "Missing ?q=" });

  const resp = await fetch(\`\${BASE}/v1/query\`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic: req.query.q, api_key: API_KEY, timeframe: "1h" }),
  });
  res.json(await resp.json());
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
\`\`\`

## 4. Run it

\`\`\`bash
node server.js
# GET http://localhost:3000/api/feed?source=coingecko
# GET http://localhost:3000/api/search?q=bitcoin
\`\`\`
`.trim(),

    react: `
# Quickstart: Modernity API with React (Vite)
${useCaseNote}
## Important: Proxy through a backend
Never expose your API key in client-side code. Use a backend proxy (Express, Next.js API routes, etc.) and call that from React.

## 1. Setup

\`\`\`bash
npm create vite@latest my-app -- --template react-ts
cd my-app
npm install
\`\`\`

## 2. Create a hook (\`src/hooks/useModernity.ts\`)

\`\`\`typescript
import { useState, useEffect } from "react";

// Calls YOUR backend proxy, not the Modernity API directly
export function useRecentData(source?: string, limit = 20) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams({ limit: String(limit) });
    if (source) params.set("source", source);

    fetch(\`/api/feed?\${params}\`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [source, limit]);

  return { data, loading };
}

export function useSearch(topic: string) {
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const search = async () => {
    setLoading(true);
    const res = await fetch(\`/api/search?q=\${encodeURIComponent(topic)}\`);
    setResults(await res.json());
    setLoading(false);
  };

  return { results, loading, search };
}
\`\`\`

## 3. Use in a component

\`\`\`tsx
import { useRecentData } from "./hooks/useModernity";

function Feed() {
  const { data, loading } = useRecentData("hackernews", 10);

  if (loading) return <p>Loading...</p>;

  return (
    <ul>
      {data?.messages?.map((m: any) => (
        <li key={m.id}><strong>[{m.source}]</strong> {m.title || m.message}</li>
      ))}
    </ul>
  );
}
\`\`\`

## 4. Set up a proxy in vite.config.ts

\`\`\`typescript
export default defineConfig({
  server: {
    proxy: {
      "/api": "http://localhost:3000", // Your Express/FastAPI backend
    },
  },
});
\`\`\`
`.trim(),

    "cloudflare-workers": `
# Quickstart: Modernity API with Cloudflare Workers
${useCaseNote}
## 1. Setup

\`\`\`bash
npm create cloudflare@latest my-modernity-worker
cd my-modernity-worker
\`\`\`

## 2. Set your API key

\`\`\`bash
npx wrangler secret put MODERNITY_API_KEY
# Paste: mod_your_key_here
\`\`\`

## 3. Create src/index.ts

\`\`\`typescript
export interface Env { MODERNITY_API_KEY: string; }
const BASE = "https://api.modernity.live";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/feed") {
      const params = new URLSearchParams({ api_key: env.MODERNITY_API_KEY, limit: url.searchParams.get("limit") || "20" });
      const source = url.searchParams.get("source");
      if (source) params.set("source", source);
      const res = await fetch(\`\${BASE}/v1/recent?\${params}\`);
      return new Response(await res.text(), { headers: { "Content-Type": "application/json" } });
    }

    if (url.pathname === "/search") {
      const q = url.searchParams.get("q");
      if (!q) return new Response(JSON.stringify({ error: "Missing ?q=" }), { status: 400 });
      const res = await fetch(\`\${BASE}/v1/query\`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: q, api_key: env.MODERNITY_API_KEY, timeframe: "1h" }),
      });
      return new Response(await res.text(), { headers: { "Content-Type": "application/json" } });
    }

    return new Response("Not found", { status: 404 });
  },
};
\`\`\`

## 4. Deploy

\`\`\`bash
npx wrangler deploy
\`\`\`
`.trim(),
  };

  // Aliases
  guides.node = guides.express;
  guides.django = `
# Quickstart: Modernity API with Django
${useCaseNote}
## 1. Install

\`\`\`bash
pip install django requests
django-admin startproject myproject
cd myproject
python manage.py startapp feed
\`\`\`

## 2. Set your API key

\`\`\`bash
export MODERNITY_API_KEY="mod_your_key_here"
\`\`\`

## 3. Create a view (\`feed/views.py\`)

\`\`\`python
from django.http import JsonResponse
import requests
import os

API_KEY = os.environ["MODERNITY_API_KEY"]
BASE = "https://api.modernity.live"

def feed_view(request):
    source = request.GET.get("source")
    limit = request.GET.get("limit", 20)
    params = {"api_key": API_KEY, "limit": limit}
    if source:
        params["source"] = source
    resp = requests.get(f"{BASE}/v1/recent", params=params, timeout=15)
    return JsonResponse(resp.json())

def search_view(request):
    topic = request.GET.get("q", "")
    if not topic:
        return JsonResponse({"error": "Missing ?q="}, status=400)
    resp = requests.post(f"{BASE}/v1/query", json={
        "topic": topic, "api_key": API_KEY, "timeframe": "1h",
    }, timeout=30)
    return JsonResponse(resp.json())
\`\`\`

## 4. Add URL patterns (\`myproject/urls.py\`)

\`\`\`python
from feed.views import feed_view, search_view
urlpatterns = [
    path("api/feed/", feed_view),
    path("api/search/", search_view),
]
\`\`\`

## 5. Run

\`\`\`bash
python manage.py runserver
\`\`\`
`.trim();

  guides.vue = guides.react; // React guide's proxy pattern works for Vue too
  guides.svelte = guides.react;
  guides.deno = guides.express;
  guides.vercel = guides.nextjs;

  const guide = guides[fw];
  if (!guide) {
    return (
      `No quickstart for '${fw}'. Available frameworks:\n` +
      Object.keys(guides)
        .filter((k) => guides[k] !== guides.react || k === "react")
        .map((k) => `  - ${k}`)
        .join("\n") +
      `\n\nFor code snippets in any language, use the generate_integration tool.`
    );
  }
  return guide;
}

// ═══════════════════════════════════════════════════════════════════════════════
// Tool Handler
// ═══════════════════════════════════════════════════════════════════════════════

export async function handleToolCall(
  api: ApiClient,
  name: string,
  args: Record<string, unknown>
): Promise<{ text: string; isError?: boolean }> {
  const { client, apiKey } = api;
  try {
    switch (name) {
      // ── Live data tools ──────────────────────────────────────────────
      case "get_recent_data": {
        const limit = (args.limit as number) ?? 20;
        const source = args.source as string | undefined;
        const category = args.category as string | undefined;
        const params: Record<string, string | number> = {
          api_key: apiKey,
          limit,
        };
        if (source) params.source = source;
        if (category) params.category = category;
        const res = await client.get("/v1/recent", { params });
        return { text: formatRecent(res.data) };
      }
      case "query_topic": {
        const topic = args.topic as string;
        if (!topic) throw new Error("topic is required");
        const res = await client.post("/v1/query", {
          topic,
          timeframe: (args.timeframe as string) ?? "60s",
          limit: (args.limit as number) ?? 10,
          format: (args.format as string) ?? "json",
        });
        return { text: formatQuery(res.data) };
      }
      case "multi_schema_query": {
        const query = args.query as string;
        if (!query) throw new Error("query is required");
        const res = await client.post("/v1/query/multi", {
          query,
          schemas: args.schemas,
          timeframe: (args.timeframe as string) ?? "10m",
          limit: (args.limit as number) ?? 10,
        });
        return { text: formatMultiQuery(res.data) };
      }
      case "analyze_topic": {
        const topic = args.topic as string;
        if (!topic) throw new Error("topic is required");
        const res = await client.post("/v1/analyze", { topic });
        return { text: formatAnalyze(res.data) };
      }
      case "get_sources": {
        const res = await client.get("/v1/sources");
        return { text: formatSources(res.data) };
      }
      case "get_stream_stats": {
        const res = await client.get("/v1/live/stats");
        return { text: formatStreamStats(res.data) };
      }
      case "get_key_info": {
        const res = await client.get("/v1/keys/info");
        return { text: formatKeyInfo(res.data) };
      }
      case "check_health": {
        const res = await client.get("/health");
        return {
          text: `Status: ${res.data.status} | Service: ${res.data.service} | Time: ${res.data.timestamp}`,
        };
      }
      case "get_pricing": {
        const res = await client.get("/v1/pricing");
        return { text: formatPricing(res.data) };
      }

      // ── Developer / builder tools ────────────────────────────────────
      case "get_api_docs": {
        return { text: getApiDocs(args.endpoint as string) };
      }
      case "generate_integration": {
        return {
          text: generateIntegration(
            args.language as string,
            args.endpoint as string,
            args.use_case as string
          ),
        };
      }
      case "get_quickstart": {
        return {
          text: getQuickstart(
            args.framework as string,
            args.use_case as string
          ),
        };
      }

      default:
        throw new Error(`Tool not found: ${name}`);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { text: msg, isError: true };
  }
}
