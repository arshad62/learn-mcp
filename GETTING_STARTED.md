# Getting Started with the CCDV-F Bootcamp (MCP Apps)

A step-by-step guide for someone completely new to MCP apps.

---

## What Is This Bootcamp?

**Build and Sell MCP Apps: The CCDV-F Bootcamp Part I** teaches you to build **remote MCP servers** — servers that run on the internet (Cloudflare Workers) and can be reached by AI clients like **claude.ai**, **Claude Desktop**, and **ChatGPT**.

You're not just learning theory — every step ends with a **deployed, working server** you can actually use.

### The Client: Stockroom 🏬

Throughout the bootcamp, you work for **Stockroom**, a fictional startup selling AI-native back-office software to distributors and retailers. Every step has a business reason (look for `> 🏬 **Stockroom's ask:**` in each step's README).

---

## Prerequisites (Before Step 00)

### Accounts You Need
- **GitHub** account
- **Cloudflare** account (free, no credit card) — for Workers, KV, D1, Durable Objects, Queues, Workflows
- **Neon** account (free) — for Postgres database
- **Claude** account (Pro or higher) — includes Claude Code and Claude projects
- **ChatGPT** account (must support custom MCP servers in ChatGPT Plugins)

### Tools to Install
| Tool | Purpose |
|------|---------|
| [Node.js](https://nodejs.org/) | Current Node 24 LTS (24.22.1+) — required by MCP Inspector |
| [Git](https://git-scm.com/downloads) | Used by Claude Code under the hood |
| [GitHub Desktop](https://desktop.github.com/download/) | For committing, tagging, pushing (you do this, not Claude) |
| [Claude Desktop](https://claude.com/download) | Primary development environment |

---

## The Workflow: How You'll Work

This bootcamp follows the **Panaversity AI Method** (local first, human in the loop):

1. **Fork & clone** the repo in GitHub Desktop
2. **Create a Claude project** → add your local folder + GitHub fork
3. **Add project instructions**: *"Work in my local clone of learn-mcp. Read AGENTS.md first. Never commit or push: I review, commit and push in GitHub Desktop."*
4. **Add the built-in skills** to your Claude account (Customize → Plugins → install `mcp-server-dev`)
5. **For each step**: start a new thread, paste prompts, review plans, approve commands, then **you commit & push in GitHub Desktop**

> ⚠️ **Critical**: Claude never commits or pushes. You read every diff, then commit/tag/push yourself.

---

## Step-by-Step Approach

### Step 00: Readiness Check (Start Here!)
**Time**: ~1 hour if you pass; 1–10 hours per check if you don't

This checks 7 skills every later step assumes:
1. Git & GitHub (via GitHub Desktop)
2. Terminal (cd, run commands, env vars)
3. Reading TypeScript
4. HTTP, JSON, APIs
5. SQL basics (SELECT, JOIN, GROUP BY)
6. Keeping secrets safe
7. Working with Claude in a Claude project

**Do this first**. It creates your fork, sets up your Claude project, and gives you a `NOTES.md` with results.

---

### Steps 1–4: A Signed-In Remote MCP Server
**Time**: ~18–22 hours total

| Step | What You Build |
|------|----------------|
| 01 | Minimal server: `greet` + `get_time` tools on Cloudflare Workers |
| 02 | Design good tools (schemas, descriptions, annotations) |
| 03 | Resources & prompts (the other MCP primitives) |
| 04 | Auth: Better Auth + D1 (sign-in, companies/tenants, roles) |

**End result**: A deployed server that works in Claude & ChatGPT, with sign-in and multi-company support.

---

### Steps 5–8: Multi-Tenant Business Data & Search
**Time**: ~28–36 hours

| Step | What You Build |
|------|----------------|
| 05 | Connect to Neon; design 3NF sales schema; read-only tools |
| 06 | Hyperdrive, paginated/transactional tools, row-level security |
| 07 | Multi-tenant architecture: isolation, tenant context, cross-tenant tests |
| 08 | pgvector + bge-m3 embeddings: search by meaning, cite or abstain |

**End result**: A production-grade multi-tenant server with forced row-level security and semantic search.

---

### Steps 9–10: Screens & Know-How
**Time**: ~10–12 hours

| Step | What You Build |
|------|----------------|
| 09 | MCP Apps: React widgets rendered in chat |
| 10 | Skills over MCP: shared + per-company playbooks |

---

### Steps 11–15: State & Long-Running Work
**Time**: ~18–24 hours

| Step | What You Build |
|------|----------------|
| 11 | Durable Objects: per-user drafts, rate limits |
| 12 | Queues: bulk imports with retries |
| 13 | Workflows: durable multi-step jobs |
| 14 | Tasks: long-running work (built on Workflows) |
| 15 | Events |

---

### Steps 16–18: Production Hardening
**Time**: ~16–20 hours

| Step | What You Build |
|------|----------------|
| 16 | Security: threat model, least privilege, elicitation, injection defense |
| 17 | Tests (Vitest in Workers runtime), evals, logs, traces |
| 18 | Deploy & cross-client testing (Claude + ChatGPT) |

---

### Steps 19–21: A Product
**Time**: ~35–50 hours

| Step | What You Build |
|------|----------------|
| 19 | Generative UI dashboard: model composes screens from approved widgets |
| 20 | Billing: Stripe plans, usage limits, directory listing |
| 21 | **Capstone**: Complete client-ready MCP app (Stockroom Inventory or your own client) |

---

### Steps 22–24: Exam Preparation (Optional for Hackathon)
**Time**: ~28–34 hours

| Step | What You Build |
|------|----------------|
| 22 | Exam blueprint mapped to your fork; TypeScript scorer; first timed sample exam |
| 23 | Fault drills on throwaway branches; gap building; pace drill |
| 24 | Readiness gate (2× 85%+, no domain <75%); two fixed 70-question mocks; booking decision |

---

## Key Principles to Remember

### 1. Learn by Building
Every step ends with something **you built, deployed, and tested**. No step is "just reading."

### 2. Self-Directed Learning
You end every step with 3 reflection lines in `NOTES.md`:
- What you learned
- What was hard and how you got past it
- What you'll learn next on your own

> **Rule**: If you can't explain what you submit, you haven't learned it yet.

### 3. Multi-Tenancy Is First-Class
From Step 4 onward: every user belongs to a company, every row has `org_id`, row-level security enforces it. **Cross-tenant leaks fail a step outright.**

### 4. Stateless Server
The 2026-07-28 MCP spec removed sessions. Your server is stateless — anything that persists goes in KV, D1, Neon, or Durable Objects. **Never keep request state in module scope.**

### 5. Standard MCP Only
Use only standard MCP and MCP Apps APIs (`@modelcontextprotocol/ext-apps`). No client-specific APIs unless a step explicitly teaches the difference.

### 6. TypeScript Everywhere
Strict mode, ES modules, Zod 4 for all schemas. No `any` without a comment.

---

## How to Use Each Step's README

Every step README follows this structure:

```
# Step NN: Title
Summary paragraph
> 🏬 Stockroom's ask: business reason
## Learn first          ← Book lessons + official docs (READ THESE FIRST)
## Why this step matters
## Why this technology...
## What you will learn
## What you will build
## Key concepts
## Outline
## Prerequisites
## Build it with Claude Code  ← Numbered prompts to paste in order
## Testing targets
## Practice questions      ← 10 CCDV-F style questions (ungraded)
## Submission checklist    ← What you need before submitting
## References
Footer: prev · Roadmap · next
```

**Process for each step**:
1. Read the **Learn first** section — study the linked book lessons
2. Start a **new thread** in your Claude project
3. Paste **Build it with Claude Code** prompts **in order**
4. **Read every plan** Claude proposes before approving
5. **Review diffs**, then commit/tag/push in GitHub Desktop
6. **Deploy & test** in Claude + ChatGPT
7. Write `NOTES.md` with live `/mcp` URL + reflection lines
8. Tag `step-NN-done` and push
9. Submit via the [form](https://forms.gle/u1m8F7UjDJxk3J9M6)

---

## Built-In Skills (Add These Once)

The bootcamp uses Anthropic's `mcp-server-dev` plugin with 3 skills:

| Skill | Purpose |
|-------|---------|
| `build-mcp-server` | Deployment model, tool design, auth, references |
| `build-mcp-app` | MCP Apps widgets, iframe sandbox, payload budgeting |
| `build-mcpb` | Packaging local servers as bundles (rarely used here) |

**Add them to your Claude account** (so every thread has them):
1. Settings → Capabilities → enable **Code execution and file creation**
2. Customize → Plugins → Discover → install Anthropic's `mcp-server-dev`
3. Skills appear under Customize → Skills (turn them on)

> ⚠️ Skills predate the 2026-07-28 spec. **Where a skill and a step prompt disagree, follow the step.**

---

## Common Pitfalls to Avoid

| Pitfall | What to Do Instead |
|---------|-------------------|
| Letting Claude commit/push | You review diffs, commit, tag, push in GitHub Desktop |
| Hardcoding secrets | Use `.dev.vars` locally, `wrangler secret put` in production; commit `.dev.vars.example` only |
| Using `McpAgent` class | Use `createMcpHandler` from `agents/mcp/server` (stateless) |
| Keeping state in module scope | Factory builds fresh `McpServer` per request; state in KV/D1/Neon/DO |
| Editing bootcamp README.md files | Put your notes in `NOTES.md` inside the step folder |
| Opening PRs to the bootcamp repo | Work stays in your fork; submit via the form |
| Skipping the book lessons | Each step's "Learn first" tells you exactly what to read |
| Not testing in both clients | Every step must work in Claude AND ChatGPT |

---

## Quick Reference: Commands You'll Run Often

```bash
# Inside a step folder (e.g., step-01-hello-world/)
npm install           # Install dependencies
npm run dev           # Local Worker (wrangler dev)
npm test              # Tests (when a step has them)
npm run deploy        # wrangler deploy
npm run typecheck     # wrangler types && tsc
```

---

## Your First Actions (Right Now)

1. **Read** `step-00-readiness-check/README.md` completely
2. **Fork** the repo: https://github.com/panaversity/learn-mcp → Fork
3. **Clone your fork** in GitHub Desktop (File → Clone Repository)
4. **Create a Claude project**: add local folder + GitHub fork + instructions
5. **Install the `mcp-server-dev` plugin** in Claude (Customize → Plugins)
6. **Start a thread**, paste the Step 00 Build prompt #2
7. **Follow the 7 checks** — update `NOTES.md` as you go
8. **Commit, tag `step-00-done`, push** in GitHub Desktop

---

## Useful Links

- **Bootcamp repo**: https://github.com/panaversity/learn-mcp
- **Book**: https://agentfactory.panaversity.org/ (chapters 12–20)
- **Submission form**: https://forms.gle/u1m8F7UjDJxk3J9M6
- **Issues (questions)**: https://github.com/panaversity/learn-mcp/issues
- **MCP spec (2026-07-28)**: https://modelcontextprotocol.io/specification/2026-07-28
- **Cloudflare MCP docs**: https://developers.cloudflare.com/agents/model-context-protocol/
- **Panaversity AI Method**: `docs/panaversity-ai-method.md`
- **Take Charge of Your Learning**: `docs/take-charge-of-your-own-learning.md`

---

## Completion Levels

| Level | Steps | Time | You Can Show |
|-------|-------|------|--------------|
| Foundation | 1–4 | 18–22 hrs | Signed-in remote MCP server in Claude & ChatGPT |
| Professional | 1–10 | 56–70 hrs | Multi-tenant, RLS, cited search, MCP Apps widgets |
| Advanced | 1–21 | 125–164 hrs | Tested, deployed MCP app + commercial proposal |
| Exam Ready | 1–24 | 153–198 hrs | All of Advanced + measured scores + readiness gate |

---

**Start with Step 00**. It's the foundation everything else builds on. Good luck — you're building real products for real clients!