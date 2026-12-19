# NOTES — Run, Test, Deploy

This is a minimal remote MCP server with two tools (`greet`, `get_time`) running on Cloudflare Workers over Streamable HTTP.

## File layout

```
mcp-server/
├── package.json       # agents + @modelcontextprotocol/server + zod
├── tsconfig.json
├── wrangler.toml      # compatibility_flags = ["nodejs_compat"]
├── src/index.ts       # createMcpHandler(factory, { route: "/mcp" }) + explicit fetch wrapper
├── test/mcp.test.mjs  # Node built-in tests against the /mcp endpoint
└── NOTES.md           # this file
```

## Prerequisites

- Node.js 18+ installed
- Cloudflare account (for `wrangler deploy`)
- Wrangler CLI (installed as a dev dependency)

## Install

```powershell
npm install
```

## Run locally

```powershell
npm run dev
# Worker starts at http://localhost:8787/mcp
```

Set `MCP_URL` to test against the local instance:

```powershell
$env:MCP_URL="http://localhost:8787/mcp"
npm test
```

## Test

Tests hit the deployed endpoint by default:

```powershell
npm test
```

Tests cover: `tools/list`, `greet`, `get_time` (UTC), `get_time` (timezone), `get_time` (invalid timezone).

## Deploy

```powershell
npx wrangler deploy
```

Deploys to `https://mcp-server.arshadasiddiqui.workers.dev/mcp`.

## Manual curl test

```powershell
curl.exe -X POST https://mcp-server.arshadasiddiqui.workers.dev/mcp -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"greet","arguments":{"name":"Alice"}}}'
```

## Architecture notes

- `createMcpHandler(factory, { route: "/mcp" })` is created once at module level.
- The factory builds a fresh `McpServer` per request — no request state is kept in module scope.
- Streamable HTTP transport; requires `Accept: application/json, text/event-stream` header on POST requests.
- Uses MCP SDK v2 (`@modelcontextprotocol/server`) — never `@modelcontextprotocol/sdk` (v1).
- Wrangler v4 needs an explicit `fetch` wrapper around `createMcpHandler` so it can detect the registered event handler.

## Step 01 Verification — Screenshots


### MCP Inspector — tools called directly

**`get_time` with `utc`** — 
![get_time` with `utc](screenshots/Screenshot%20(331).png)
- Tool: `get_time`, argument `timezone: utc`
- Result: `Current time: Monday, December 14, 2026 at 07:06:07 AM UTC`

**`greet` with `hello world`** — 
![greet` with `hello world](screenshots/Screenshot%20(332).png)
- Tool: `greet`, argument `name: hello world`
- Result: `Hello, hello world !`

**`greet` with `Arshad`** — 
![greet` with Arshad](screenshots/Screenshot%20(333).png)
- Tool: `greet`, argument `name: Arshad`
- Result: `Hello, Arshad!`

### Terminal — `wrangler deploy` — 
![wrangler deploy](screenshots/Screenshot%20(334).png)
```
Total Upload: 1254.71 KiB / gzip: 218.13 KiB
Worker Startup Time: 75 ms
Uploaded mcp-server (3.30 sec)
Deployed mcp-server triggers (0.58 sec)
https://mcp-server.arshadasiddiqui.workers.dev
Current Version ID: 3fbb82b5-4be9-4f2f-9ff3-05fdf135b9da
```

### Claude — Custom connector added — 
![Custom connector](screenshots/Screenshot%20(335).png)

- Connector name: `Arshadasiddiqui MCP`
- Connector URL: `https://mcp-server.arshadasiddiqui.workers.dev/mcp`
- Tools: `get_time`, `greet`
- Safety: No sign-in required

**`/mcp greet Ali`** → `Hello, Ali!`

**`use my mcp server, greet Ali and show me time in Karachi`** — 
![greet` with Ali](screenshots/Screenshot%20(337).png)
- Used Arshadasiddiqui MCP: Greet Ali
- Fetched Arshadasiddiqui MCP time: Asia/Karachi
- Result: `Hello, Ali! The current time in Karachi is Monday, December 14, 2026, at 1:13 PM (GMT+5).`

**`Greeting Ali and Karachi time`** — 
![greet`with Ali and Karachi Time](screenshots/Screenshot%20(365).png)
- Used Arshadasiddiqui MCP: Greet Ali
- Fetched Arshadasiddiqui MCP time: Asia/Karachi
- Result: `Hello, Ali! The current time in Karachi is Monday, December 14, 2026, at 1:13 PM (GMT+5).`

### ChatGPT — Custom MCP server added — 
![ChatGPT — Custom MCP server](screenshots/Screenshot%20(340).png)

- Prompt: `using my mcp, greeting Arshad and show utc time.`
- Result: `Hello, Arshad! Welcome back! Your MCP tools responded successfully.`
- MCP Tool Results: Greeting: `Hello, Arshad!`, Time service: Successful, Timezone requested: `UTC`

## Step 01 Reflections

### What went well

- **Architecture is clean:** The handler is created once at module level with a factory function that builds a fresh `McpServer` per request — no request state lives in module scope, which makes the server stateless and scalable.
- **Tool registration is straightforward:** Both `greet` and `get_time` tools registered successfully with clear Zod input schemas and proper error handling (invalid timezone returns `isError: true`).
- **MCP Inspector verification:** All tools work correctly when called directly through the MCP Inspector — `tools/list`, `greet`, and `get_time` all return expected results.
- **Cross-platform testing:** The server was verified in both Claude (custom connector) and ChatGPT (custom MCP server), confirming the Streamable HTTP endpoint works with different MCP clients.
- **Streamable HTTP transport:** Works natively on Cloudflare Workers via the `agents` package — no Durable Objects or additional infrastructure needed.

### What was tricky

- **`npm install` dependency conflict:** `agents@0.35.0` requires `zod@^4.0.0`, but the project initially used `zod@^3.22.0`. This caused an `ERESOLVE` error that prevented `@modelcontextprotocol/server` from installing. Fixed by bumping `zod` to `^4.0.0`.
- **`@modelcontextprotocol/server` not found:** The package `@modelcontextprotocol/server@^1.0.0` doesn't exist on npm. Switched to `"latest"` which installs correctly alongside `agents`.
- **Wrangler v4 handler detection:** Wrangler 4 requires an explicit `fetch` wrapper around `createMcpHandler` so it can detect the registered event handler (error 10068 otherwise).
- **Streamable HTTP requires `Accept` header:** The SDK rejects POST requests without `Accept: application/json, text/event-stream` (error `-32000`). Fixed by adding the header to all curl requests and tests.
- **PowerShell curl alias:** `curl` in PowerShell is an alias for `Invoke-WebRequest`, not the real curl. Used `curl.exe` instead for raw HTTP POST requests.

### What I'd do differently next time

- **Pin exact dependency versions** instead of using `latest` to avoid unexpected breaking changes.
- **Add TypeScript type checking** (`tsc --noEmit`) as part of the deploy pipeline to catch type mismatches before deploying.
- **Add more edge-case tests** for the `greet` tool (empty string, very long names, special characters).
- **Document the `MCP_URL` environment variable** earlier — it's useful for local testing but wasn't mentioned until later.

### Key takeaways

- Cloudflare Workers + `agents` package + `@modelcontextprotocol/server` is a lightweight, serverless way to run an MCP server with no auth required.
- Streamable HTTP is the right transport for remote MCP servers — it works over standard HTTP POST and is supported by both Claude and ChatGPT.
- The factory pattern (fresh `McpServer` per request) ensures statelessness and avoids any module-scope request leakage.

## Step 01 Reflection

**What I learned:** A remote MCP server on Cloudflare Workers is stateless — the handler is created once at module level, and a fresh `McpServer` is built per request inside the factory. Nothing about a request can live in module scope, or concurrent users' data would leak between them. Streamable HTTP transport works natively on Workers, and once deployed to `/mcp`, the same URL works in Claude (as a custom connector) and ChatGPT (as a custom MCP server) with no Durable Objects or persistence needed.

**What was hard:** Getting the dependency versions right — `agents` requires `zod@^4`, and `@modelcontextprotocol/server@^1.0.0` doesn't exist on npm, so `npm install` failed until I pinned `zod@^4.0.0` and used `"latest"` for the MCP server package. Also, Wrangler v4 won't accept a handler unless I export an explicit `fetch` function that delegates to `createMcpHandler`, otherwise I got error 10068 ("no registered event handlers"). And PowerShell's `curl` alias broke my POST body until I switched to `curl.exe` with single-quoted JSON.

**What I will learn next on my own:** How to add authentication (Better Auth, as mentioned for step 4) so the server isn't open to anyone, and how to connect a real database or KV store so tools can read and write data that persists between requests instead of just computing from input.

## Practice Questions — Answer Key

| # | Answer |
|---|--------|
| 1 | b |
| 2 | d |
| 3 | a |
| 4 | c |
| 5 | a |
| 6 | c |
| 7 | b |
| 8 | d |
| 9 | b |
| 10 | c |