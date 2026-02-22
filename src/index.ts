#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { getConfig, shouldRunTest } from "./config.js";
import { createApiClient } from "./api-client.js";
import { getToolDefinitions, handleToolCall } from "./tools.js";
import { RESOURCES, readResource } from "./resources.js";

async function runTest(): Promise<void> {
  const { apiBase, apiKey } = getConfig();
  const api = createApiClient(apiBase, apiKey);
  try {
    await api.client.get("/health");
    await api.client.get("/v1/keys/info");
    console.log("Success! API is online and your key is valid.");
    process.exit(0);
  } catch (err) {
    console.error("Error:", err instanceof Error ? err.message : err);
    process.exit(1);
  }
}

async function runServer(): Promise<void> {
  const { apiBase, apiKey } = getConfig();
  const api = createApiClient(apiBase, apiKey);

  const server = new Server(
    {
      name: "modernity-mcp",
      version: "1.2.0",
    },
    {
      capabilities: {
        resources: {},
        tools: {},
      },
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: getToolDefinitions(),
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    const result = await handleToolCall(api, name, args ?? {});
    return {
      content: [{ type: "text", text: result.text }],
      isError: result.isError,
    };
  });

  server.setRequestHandler(ListResourcesRequestSchema, async () => ({
    resources: RESOURCES,
  }));

  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const { uri } = request.params;
    const content = await readResource(api, uri);
    return {
      contents: [content],
    };
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("MCP Server running on stdio");
}

async function main(): Promise<void> {
  if (shouldRunTest()) {
    await runTest();
    return;
  }
  await runServer();
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
