#!/usr/bin/env node
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";

/**
 * A minimal MCP server exposing a couple of example tools.
 * Use this as a starting point: add your own tools below,
 * or delete the examples once you have real ones in place.
 */

const server = new Server(
  {
    name: "mcp-server",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// ---- Tool definitions -----------------------------------------------------

const EchoArgs = z.object({
  message: z.string().describe("The text to echo back"),
});

const GetTimeArgs = z.object({
  timezone: z
    .string()
    .optional()
    .describe("IANA timezone name, e.g. 'America/New_York'. Defaults to UTC."),
});

const TOOLS = [
  {
    name: "echo",
    description: "Echo a message back to the caller. Useful for testing connectivity.",
    inputSchema: {
      type: "object",
      properties: {
        message: { type: "string", description: "The text to echo back" },
      },
      required: ["message"],
    },
  },
  {
    name: "get_time",
    description: "Get the current date and time, optionally in a specific timezone.",
    inputSchema: {
      type: "object",
      properties: {
        timezone: {
          type: "string",
          description: "IANA timezone name, e.g. 'America/New_York'. Defaults to UTC.",
        },
      },
    },
  },
];

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools: TOOLS };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "echo": {
      const { message } = EchoArgs.parse(args);
      return {
        content: [{ type: "text", text: message }],
      };
    }

    case "get_time": {
      const { timezone } = GetTimeArgs.parse(args ?? {});
      const now = new Date();
      const formatted = timezone
        ? now.toLocaleString("en-US", { timeZone: timezone })
        : now.toISOString();
      return {
        content: [{ type: "text", text: formatted }],
      };
    }

    default:
      throw new Error(`Unknown tool: ${name}`);
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("mcp-server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});
