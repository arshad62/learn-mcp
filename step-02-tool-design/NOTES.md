# NOTES — Step 02: Designing Good Tools

Live `/mcp` URL: **https://learn-mcp-step-02.arshadasiddiqui.workers.dev/mcp**
(substitute your own workers.dev subdomain — the Worker is `learn-mcp-step-02`)

The Worker binds a Workers KV namespace as `NOTES`:
namespace ID `730358516a204b08b13feddc0084b2f1` (named
`learn-mcp-step-02-notes`).

### The `/mcp` 404 trap (what bit us)

An early deploy 404'd on `/mcp` because the entry worker was built as
**assets-only** (no `entrypoint` → the plugin defaults to a static-assets
Worker that serves `/assets/index-*.js` and nothing else). Fixes, all required:

1. Set `entrypoint: "./src/index.ts"` in `cloudflare.config.ts` under
   `worker` — without it the Worker is assets-only and `/mcp` 404s.
2. Keep `vite.config.ts` to just the `cloudflare()` plugin (no client
   `rollupOptions.input`). Pointing the client env at `src/index.ts` made the
   build treat the Worker as a static asset instead of a Worker.
3. Declare the KV binding under `worker.env.NOTES` as
   `{ type: "kv", id }` — `cf` v1.1.0's config schema does not accept
   `kvNamespaces`, and the binding key is the binding name (`NOTES`).

### "notes storage is not configured" — the real bug

The tool handlers read `ctx.env`, but the Agents SDK's stateless handler
**discards the Worker `env`** (`(request, _env, ctx) => …`) and only passes an
auth `props` context. So `ctx.env` is always `undefined` and every tool returns
"not configured". The documented fix is to read bindings from
`cloudflare:workers`:

```ts
import { env } from "cloudflare:workers";
const notesKV = (env as unknown as { NOTES?: KVNamespace }).NOTES;
```

`src/index.ts` now does that (with a cast because the generated `Env` type can
lag the config). After redeploying, the tools read `notesKV` from the module,
not from a per-call context.

## What was built

A Stockroom notes MCP server on Cloudflare Workers with four tools:

- `list_notes` — list notes, newest first, paginated (`readOnlyHint: true`)
- `get_note` — read one note's full text by ID (`readOnlyHint: true`)
- `create_note` — create a new note with title and body
- `delete_note` — delete a note by ID (`destructiveHint: true`)

Notes are stored in Workers KV (bound as `NOTES`), never in Worker memory,
because Cloudflare may run many copies of this Worker and in-memory state
vanishes between calls. KV is eventually consistent, which is fine for notes.

## Design choices

- **Names and descriptions** use the user's words ("note", "delete") so
  clients that search tool names/descriptions can match them.
- **Input schemas** are tight Zod 4 schemas: required fields, min/max length
  limits, enums where useful.
- **Structured output** (`structuredContent`) plus a short human-readable text
  summary on every tool.
- **Annotations**: `readOnlyHint` on reads, `destructiveHint: true` on delete,
  so hosts can show confirmation prompts.
- **Errors**: clear, recoverable messages with a suggested next step instead of
  opaque throws.

## Files

| File | Purpose |
|---|---|
| `src/index.ts` | The notes toolset (four tools, Workers KV storage) |
| `bad-notes-tool.ts` | Deliberately badly designed tool for comparison |
| `notes-comparison.md` | Bad vs. good design comparison |
| `cloudflare.config.ts` | Worker config: name, compatibilityDate, entrypoint, KV binding as `NOTES` |
| `vite.config.ts` | Vite config with just the Cloudflare plugin (no client assets) |
| `debug-mcp.ps1` | Diagnostic: GET root, POST `/mcp` initialize + tools/list |
| `package.json` | Scripts: `dev` (`cf dev`), `deploy` (`cf deploy`), `typecheck`, `test` |
| `tsconfig.json` | Strict TypeScript, Workers types |
| `test/notes.test.mjs` | Node `node --test` tests against the `/mcp` endpoint |
| `.dev.vars.example` | Placeholder for local secret values |

## KV namespace setup

Created with:

```powershell
cf kv namespaces create --title="learn-mcp-step-02-notes"
```

Bound as `NOTES` in `cloudflare.config.ts` under `worker.env`:

```ts
worker: {
  name: "learn-mcp-step-02",
  compatibilityDate: "2026-12-17",
  env: {
    NOTES: { type: "kv", id: "730358516a204b08b13feddc0084b2f1" },
  },
},
```

## How to deploy / redeploy

```powershell
cd D:\AI\FDE102\learn-mcp\step-02-tool-design
cf deploy
```

## How to test

Add the live `/mcp` URL as a custom connector in Claude or a custom MCP server
in ChatGPT, then try prompts like:

- "List my notes"
- "Create a note called 'Karachi Foods price list' saying Ali wants a price list on Friday"
- "Show me the note with ID ..."
- "Delete the note with ID ..."

## Screenshots

Submission requires `claude.png` and `chatgpt.png` showing the model choosing
the right notes tool in **Claude** and **ChatGPT**. The raw captures live in
`screenshots/`; copy two (one per client) to `claude.png` / `chatgpt.png` for
submission:

### Embedded proof (visible on GitHub)

Claude Desktop — tools called and results:

![Claude: list_notes and create_note](screenshots/Screenshot%20(366).png)

![Claude: get_note and delete_note](screenshots/Screenshot%20(367).png)

![Claude: create_note prompt and result](screenshots/Screenshot%20(368).png)

ChatGPT custom MCP server — tools called and results:

![ChatGPT: list_notes](screenshots/Screenshot%20(369).png)

![ChatGPT: create_note](screenshots/Screenshot%20(370).png)

![ChatGPT: get_note and delete_note](screenshots/Screenshot%20(371).png)

Additional test runs (debug and retry):

![Debug: GET / and POST /mcp initialize](screenshots/Screenshot%20(372).png)

![Debug: POST tools/list](screenshots/Screenshot%20(373).png)

![Retry after fix: create_note](screenshots/Screenshot%20(374).png)

![Retry after fix: list_notes](screenshots/Screenshot%20(375).png)

![Retry after fix: get_note](screenshots/Screenshot%20(376).png)

![Retry after fix: delete_note](screenshots/Screenshot%20(377).png)

![MCP Inspector verify](screenshots/Screenshot%20(378).png)


## Reflection

**What I learned:** Tool design is the interface of an MCP server — the model
chooses tools only from their names, descriptions and schemas, so tight names,
specific descriptions and Zod input schemas directly reduce wrong calls.
Structured output plus text summaries let both code and humans consume results.
Annotations (`readOnlyHint`, `destructiveHint`) are how hosts know which tools
need confirmation prompts. And Workers must stay stateless: any data that must
survive between calls belongs in Workers KV, not module memory.

**What was hard:** Getting the `cf`/Vite build to treat this as a Worker
instead of a web app. The `@cloudflare/vite-plugin` defaults the entry Worker
to *assets-only* when there's no `entrypoint`, which 404s `/mcp` — so
`entrypoint: "./src/index.ts"` was essential. The plugin also builds a
`client` environment that looks for `index.html`; keeping `vite.config.ts` to
just the plugin (no client entry) avoids that. And `cf` v1.1.0's config schema
only accepts KV bindings under `worker.env.NOTES` as `{ type: "kv", id }` —
not `kvNamespaces`. The big one: reading the binding from the tool callback's
`ctx.env` — that value is always `undefined` because the Agents SDK stateless
handler discards `env`. Bindings must be read with `env` from
`cloudflare:workers`.

**What I will learn next on my own:** How to capture `claude.png` and
`chatgpt.png` screenshots showing the model choosing the right notes tool, and
how to test the live URL from both clients once deployed.
