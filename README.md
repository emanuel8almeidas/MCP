# mcp-server

A starter [Model Context Protocol](https://modelcontextprotocol.io) (MCP) server, built with the official TypeScript SDK.

It ships with two example tools:

- `echo` — echoes a message back to the caller (useful for testing connectivity)
- `get_time` — returns the current date/time, optionally in a given IANA timezone

Use these as templates, then add your own tools in `src/index.ts`.

## Getting started

```bash
npm install
npm run build
npm start
```

The server communicates over stdio, so it's meant to be launched by an MCP client (e.g. Claude Desktop, Claude Code) rather than run standalone.

## Development

```bash
npm run dev   # watch mode, recompiles on change
```

Test interactively with the [MCP Inspector](https://github.com/modelcontextprotocol/inspector):

```bash
npm run build
npm run inspector
```

## Connecting to an MCP client

Add an entry pointing at the built server, e.g. for Claude Desktop's `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "mcp-server": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-server/build/index.js"]
    }
  }
}
```

## Project structure

```
src/
  index.ts     # server entry point: tool definitions + handlers
build/         # compiled output (generated, gitignored)
```

## Adding a new tool

1. Add its JSON schema to the `TOOLS` array in `src/index.ts`.
2. Handle it in the `CallToolRequestSchema` switch statement.
3. Validate its arguments with a [zod](https://zod.dev) schema, as the examples do.
4. Rebuild (`npm run build`) and reconnect your MCP client.
