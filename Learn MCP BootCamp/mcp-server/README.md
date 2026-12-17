# Minimal MCP Server on Cloudflare Workers

A remote MCP server with two tools, deployed to Cloudflare Workers via Streamable HTTP.

## Tools

| Tool | Description | Parameters |
|------|-------------|------------|
| `greet` | Returns a friendly greeting | `name` (string, required) |
| `get_time` | Returns current time in a timezone | `timezone` (string, optional, IANA format) |

## Quick Start

```bash
# Install dependencies
npm install

# Run locally (starts on http://localhost:8787/mcp)
npm run dev

# Deploy to Cloudflare Workers
npm run deploy
```

## Usage

The MCP endpoint is at `/mcp` (e.g., `https://your-worker.your-subdomain.workers.dev/mcp`).

### Example requests

**Greet:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "greet",
    "arguments": { "name": "Alice" }
  }
}
```

**Get time (UTC):**
```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "get_time",
    "arguments": {}
  }
}
```

**Get time (specific timezone):**
```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "get_time",
    "arguments": { "timezone": "America/New_York" }
  }
}
```

## Architecture

- **Module-level handler** created once via `createMcpHandler` from `agents/mcp/server`
- **Factory function** builds a fresh `McpServer` per request (no request state in module scope)
- Uses **MCP SDK v2** (`@modelcontextprotocol/server`) with Zod schemas
- Stateless — no Durable Objects, no persistence

## Requirements

- Node.js 18+
- Cloudflare account (for deployment)
- Wrangler CLI (`npm install -g wrangler` or use `npx`)

## License

MIT