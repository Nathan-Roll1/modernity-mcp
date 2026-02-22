import type { ApiClient } from "./api-client.js";

export const RESOURCES = [
  // ── Live data resources ──────────────────────────────────────────────────
  {
    uri: "modernity://health",
    name: "API Health Status",
    mimeType: "application/json",
    description: "Current health and status of the Modernity API",
  },
  {
    uri: "modernity://sources",
    name: "Available Sources",
    mimeType: "application/json",
    description: "List of all 23+ data sources and categories",
  },
  {
    uri: "modernity://pricing",
    name: "Pricing Tiers",
    mimeType: "application/json",
    description: "Pricing tiers with rate limits, monthly calls, and SSE access",
  },

  // ── Developer documentation resources ────────────────────────────────────
  {
    uri: "modernity://docs/getting-started",
    name: "Getting Started Guide",
    mimeType: "text/markdown",
    description:
      "Quick start guide: get an API key, make your first request, understand authentication and rate limits",
  },
  {
    uri: "modernity://docs/endpoints",
    name: "API Endpoint Reference",
    mimeType: "text/markdown",
    description:
      "Complete reference for all API endpoints: /v1/recent, /v1/query, /v1/query/multi, /v1/live (SSE), /v1/sources, /v1/snapshot, /v1/counts, /v1/analyze",
  },
  {
    uri: "modernity://docs/authentication",
    name: "Authentication & API Keys",
    mimeType: "text/markdown",
    description:
      "How to authenticate: API key usage, rate limit headers, error codes, and tier comparison",
  },
  {
    uri: "modernity://docs/errors",
    name: "Error Codes & Troubleshooting",
    mimeType: "text/markdown",
    description:
      "HTTP error codes, rate limit handling, retry strategies, and common issues",
  },
  {
    uri: "modernity://docs/examples",
    name: "Code Examples",
    mimeType: "text/markdown",
    description:
      "Ready-to-use code examples in Python, JavaScript/TypeScript, and curl for all endpoints",
  },
];

// ── Static content for documentation resources ─────────────────────────────

const GETTING_STARTED = `# Getting Started with Modernity API

## What is Modernity?

Modernity is a real-time data API that aggregates 23+ live sources into a single unified stream.
Sources include social media (Bluesky, Mastodon), crypto (CoinGecko, Bitcoin mempool),
finance (Kalshi prediction markets, SEC filings), news (GDELT, Currents), tech (GitHub, Hacker News),
geo (USGS earthquakes, weather), aviation (OpenSky), space (ISS), security (CISA, URLhaus),
and research (arXiv papers).

## 1. Get Your API Key (Free)

Go to https://modernity.live and sign up with your email. No credit card required.
Your API key will look like: \`mod_abc123...\`

## 2. Make Your First Request

\`\`\`bash
curl "https://api.modernity.live/v1/recent?api_key=YOUR_KEY&limit=5"
\`\`\`

## 3. Understand the Core Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| /v1/recent | GET | Fetch recent messages from the 20k-item buffer |
| /v1/query | POST | Semantic search across all sources |
| /v1/query/multi | POST | Query across multiple data schemas |
| /v1/live | GET | SSE real-time stream (Growth tier+) |
| /v1/sources | GET | List all data sources (no auth) |
| /v1/snapshot | GET | Buffer metadata without message bodies |
| /v1/counts | GET | Aggregated message counts |
| /v1/analyze | POST | AI-powered topic analysis |

## 4. Authentication

Pass your API key as a query parameter (\`api_key=KEY\`) on GET requests,
or in the JSON body on POST requests.

## 5. Rate Limits

| Tier | Price | Requests/min | Monthly Calls | SSE |
|------|-------|-------------|---------------|-----|
| Free | $0 | 5/min | 200 | No |
| Starter | $49/mo | 30/min | 15,000 | No |
| Pro | $99/mo | 250/min | 100,000 | No |
| Growth | $299/mo | 10,000/min | 1,000,000 | Yes |

When rate limited, you'll get HTTP 429 with a \`Retry-After\` header.

## Next Steps

- Use the \`get_api_docs\` tool for detailed endpoint documentation
- Use the \`generate_integration\` tool for ready-to-use code in Python, JS, or curl
- Use the \`get_quickstart\` tool for framework-specific guides (Next.js, Flask, Express, etc.)
`;

const ERRORS_DOC = `# Modernity API — Error Codes & Troubleshooting

## HTTP Status Codes

| Status | Code | Meaning | Action |
|--------|------|---------|--------|
| 200 | — | Success | — |
| 401 | INVALID_API_KEY | API key is missing, invalid, or revoked | Check your key, regenerate at dashboard |
| 403 | ACCESS_DENIED | Feature requires a higher tier | Upgrade your plan |
| 422 | VALIDATION_ERROR | Missing or invalid parameters | Check required fields |
| 429 | RATE_LIMITED | Too many requests | Wait for Retry-After seconds |
| 500 | SERVER_ERROR | Internal server error | Retry after a moment |

## Rate Limit Headers

Every response includes these headers:
- \`X-RateLimit-Limit\`: Max requests per minute for your tier
- \`X-RateLimit-Remaining\`: Requests remaining in the current window
- \`Retry-After\`: Seconds to wait before retrying (only on 429)

## Handling Rate Limits (Recommended Pattern)

\`\`\`python
import time
import requests

def safe_request(url, params, max_retries=3):
    for attempt in range(max_retries):
        resp = requests.get(url, params=params)
        if resp.status_code == 429:
            wait = int(resp.headers.get("Retry-After", 2 ** attempt))
            time.sleep(wait)
            continue
        resp.raise_for_status()
        return resp.json()
    raise Exception("Rate limited after retries")
\`\`\`

## SSE-Specific Errors

When connecting to \`/v1/live\`:
- \`SSE_TIER_REQUIRED\`: Your tier doesn't support SSE. Use REST endpoints instead.
  SSE is available on Growth ($299/mo) and Enterprise tiers.

## Common Issues

| Issue | Solution |
|-------|----------|
| "api_key field required" | Pass api_key as query param (GET) or in JSON body (POST) |
| Key works in curl but not in code | Make sure you're not putting the key in Authorization header — use query param |
| Empty results from /v1/query | Try a longer timeframe (1h or 24h) |
| SSE connection rejected | Upgrade to Growth tier for SSE access |
| Timeout errors | Increase client timeout to 30s; the API may be under load |
`;

const EXAMPLES_DOC = `# Modernity API — Code Examples

## Python: Fetch Recent Data

\`\`\`python
import requests, os

API_KEY = os.environ["MODERNITY_API_KEY"]
data = requests.get("https://api.modernity.live/v1/recent",
    params={"api_key": API_KEY, "limit": 10, "source": "hackernews"}).json()

for msg in data["messages"]:
    print(f"[{msg['source']}] {msg.get('title', '')[:80]}")
\`\`\`

## Python: Semantic Search

\`\`\`python
results = requests.post("https://api.modernity.live/v1/query", json={
    "topic": "AI breakthroughs", "api_key": API_KEY, "timeframe": "24h"
}).json()

for r in results["results"]:
    print(f"  [{r['source']}] {r['relevance']:.3f} — {r.get('title', '')[:60]}")
\`\`\`

## JavaScript: Fetch Recent Data

\`\`\`javascript
const API_KEY = process.env.MODERNITY_API_KEY;
const res = await fetch(\`https://api.modernity.live/v1/recent?api_key=\${API_KEY}&limit=10\`);
const { messages } = await res.json();
messages.forEach(m => console.log(\`[\${m.source}] \${m.title || m.message}\`));
\`\`\`

## JavaScript: SSE Stream (Growth tier)

\`\`\`javascript
const es = new EventSource(\`https://api.modernity.live/v1/live?api_key=\${API_KEY}\`);
es.addEventListener("item", e => {
    const item = JSON.parse(e.data);
    console.log(\`[\${item.source}] \${item.title || item.message}\`);
});
\`\`\`

## curl: Quick Test

\`\`\`bash
# Recent data
curl "https://api.modernity.live/v1/recent?api_key=YOUR_KEY&limit=5"

# Semantic search
curl -X POST https://api.modernity.live/v1/query \\
  -H "Content-Type: application/json" \\
  -d '{"topic":"bitcoin","api_key":"YOUR_KEY","timeframe":"1h"}'

# List sources (no auth)
curl https://api.modernity.live/v1/sources
\`\`\`

For more code in specific frameworks, use the \`get_quickstart\` or \`generate_integration\` tools.
`;

export async function readResource(
  api: ApiClient,
  uri: string
): Promise<{ uri: string; mimeType: string; text: string }> {
  const { client } = api;

  // Live data resources (fetched from API)
  switch (uri) {
    case "modernity://health": {
      const res = await client.get("/health");
      return { uri, mimeType: "application/json", text: JSON.stringify(res.data, null, 2) };
    }
    case "modernity://sources": {
      const res = await client.get("/v1/sources");
      return { uri, mimeType: "application/json", text: JSON.stringify(res.data, null, 2) };
    }
    case "modernity://pricing": {
      const res = await client.get("/v1/pricing");
      return { uri, mimeType: "application/json", text: JSON.stringify(res.data, null, 2) };
    }

    // Documentation resources (static content)
    case "modernity://docs/getting-started":
      return { uri, mimeType: "text/markdown", text: GETTING_STARTED };

    case "modernity://docs/endpoints": {
      // Dynamically generate from the tools module's docs content
      // Import is a bit circular, so we inline a summary and point to the tool
      const endpointSummary = `# Modernity API — Endpoint Reference

Base URL: \`https://api.modernity.live\`

For detailed endpoint documentation with full request/response schemas, use the \`get_api_docs\` tool.
You can request docs for a specific endpoint: \`get_api_docs({ endpoint: "recent" })\` or all at once: \`get_api_docs({ endpoint: "all" })\`.

## Quick Reference

| Endpoint | Method | Auth | Description |
|----------|--------|------|-------------|
| /health | GET | No | Health check |
| /v1/sources | GET | No | List all 23+ data sources |
| /v1/recent | GET | Yes | Fetch recent messages (paginated) |
| /v1/query | POST/GET | Yes | Semantic search across all sources |
| /v1/query/multi | POST | Yes | Multi-schema search (doc, ticker, news, geo_alert) |
| /v1/live | GET | Yes | SSE real-time stream (Growth tier+) |
| /v1/snapshot | GET | Yes | Buffer metadata without bodies |
| /v1/counts | GET | Yes | Aggregated message counts |
| /v1/analyze | POST | Yes | AI topic analysis |
| /v1/keys | POST | No | Generate an API key |
| /v1/keys/info | GET | Yes | Check key tier and usage |
| /v1/pricing | GET | No | Get pricing tiers |
`;
      return { uri, mimeType: "text/markdown", text: endpointSummary };
    }

    case "modernity://docs/authentication": {
      const authDoc = `# Modernity API — Authentication

## API Key Authentication

All authenticated endpoints use API key authentication via query parameter.

### Getting a Key
1. Visit https://modernity.live and sign up (email only, no password needed)
2. Your key is shown immediately and available in the dashboard
3. Keys look like: \`mod_abc123...\`
4. Or call \`POST /v1/keys\` with \`{"email": "you@example.com"}\`

### Using Your Key

**GET requests** — pass as query parameter:
\`\`\`
GET /v1/recent?api_key=mod_your_key&limit=10
\`\`\`

**POST requests** — include in JSON body:
\`\`\`json
POST /v1/query
{"topic": "bitcoin", "api_key": "mod_your_key", "timeframe": "1h"}
\`\`\`

### Important
- Do NOT use Authorization header — use the \`api_key\` parameter
- Never expose your key in client-side JavaScript; proxy through your backend
- Regenerate compromised keys at https://modernity.live/dashboard

## Rate Limits by Tier

| Tier | Price | Requests/min | Monthly Calls | SSE Access |
|------|-------|-------------|---------------|------------|
| Free | $0 | 5/min | 200 | No |
| Starter | $49/mo | 30/min | 15,000 | No |
| Pro | $99/mo | 250/min | 100,000 | No |
| Growth | $299/mo | 10,000/min | 1,000,000 | Yes |
| Enterprise | Custom | Unlimited | Unlimited | Yes |

All tiers have full access to all 23+ data sources and all REST endpoints.
SSE streaming (/v1/live) is only available on Growth and Enterprise.

## Rate Limit Headers

Every API response includes:
- \`X-RateLimit-Limit\`: Your per-minute limit
- \`X-RateLimit-Remaining\`: Remaining requests this minute
- \`Retry-After\`: Seconds to wait (only on 429 Too Many Requests)
`;
      return { uri, mimeType: "text/markdown", text: authDoc };
    }

    case "modernity://docs/errors":
      return { uri, mimeType: "text/markdown", text: ERRORS_DOC };

    case "modernity://docs/examples":
      return { uri, mimeType: "text/markdown", text: EXAMPLES_DOC };

    default:
      throw new Error(`Resource not found: ${uri}`);
  }
}
