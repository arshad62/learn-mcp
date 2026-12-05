# How to Approach This Bootcamp

## The Core Idea

**You learn by building.** Every step produces a deployed, working MCP server you can actually use in Claude and ChatGPT. The book teaches concepts; the bootcamp is where you practice them.

---

## The 5-Phase Learning Loop (Panaversity AI Method)

For **every step**, follow this cycle:

```
1. DEFINE          → Read Stockroom's ask + submission checklist
2. SET UP          → Start new thread, add folder/fork to Claude project
3. BRIEF           → Paste step prompts in order; read plans before approving
4. IMPROVE         → Run tests, grade with evidence, iterate toward 9.5/10
5. CHECK & COMMIT  → You review diff → commit → tag → push in GitHub Desktop
```

---

## Your Role vs. Claude's Role

| You Do | Claude Does |
|--------|-------------|
| Fork, clone, create project, add skills | Writes code, runs commands, proposes plans |
| Read every plan before approving | Explains what it will do and why |
| Review diffs in GitHub Desktop | Edits files in your local folder |
| Commit, tag, push | Never commits or pushes |
| Deploy (approve `wrangler deploy`) | Walks you through deployment |
| Test in Claude + ChatGPT | Helps troubleshoot |
| Write 3 reflection lines in NOTES.md | Can draft them, but you edit in your words |
| Decide when step is done | Grades work, runs checks |

---

## Critical Rules (Non-Negotiable)

1. **Never let Claude commit or push** — a prompt rule is not a permission
2. **Never edit bootcamp files** (README.md, AGENTS.md, SUBMITTING.md, step READMEs) — your notes go in `NOTES.md`
3. **Never open PRs to the bootcamp repo** — submit via the form
4. **Always read the plan** before approving any code change
5. **Always test in both clients** — every step must work in Claude AND ChatGPT
6. **Always use standard MCP APIs** — no client-specific code unless explicitly taught
7. **State goes in stores, never memory** — KV, D1, Neon, Durable Objects only

---

## Step Structure (Every Step 1–21)

```
Learn first          ← Study these book lessons + docs FIRST
Why this step matters
Why this technology...
What you will learn
What you will build
Key concepts
Outline
Prerequisites
Build it with Claude Code  ← Numbered prompts — paste in order
Testing targets
Practice questions   ← 10 CCDV-F style questions (ungraded, for you)
Submission checklist ← What you need before submitting
References
```

---

## How to Use the Prompts

1. **Start a new thread** in your Claude project for each step
2. **Paste prompts in order** — don't skip, don't combine
3. **Read the plan** — if something's unclear, ask Claude to explain
4. **Approve commands one at a time** — you control what runs
5. **After the last prompt**: review diffs, commit/tag/push, deploy, test, write NOTES.md

---

## The Three Artifacts You Produce Per Step

| Artifact | Location | Purpose |
|----------|----------|---------|
| **Code** | `step-NN-*/` | Your deployed MCP server |
| **NOTES.md** | `step-NN-*/NOTES.md` | Live `/mcp` URL + run/test/deploy notes + 3 reflection lines |
| **Screenshots** | `step-NN-*/claude.png`, `chatgpt.png` | Proof it works in both clients |

---

## Multi-Tenancy: The Thread Through Everything

From Step 4 onward:
- Every user → company (tenant)
- Every business row → `org_id`
- Database enforces it → row-level security (Step 6+)
- Server architecture → tenant context in every call (Step 7+)
- **Cross-tenant leak = step fails**

---

## When You're Stuck

1. Re-read the step's **Learn first** section
2. Check the book lesson it links
3. Search existing issues: https://github.com/panaversity/learn-mcp/issues
4. Create an issue (name the step, no secrets)
5. Ask in your thread — but **you decide**, not Claude

---

## Pacing Guidance

| Milestone | Steps | Time | Don't Rush |
|-----------|-------|------|------------|
| Remote MCP server | 1–4 | 18–22 hrs | Foundation for everything |
| Data & retrieval | 5–8 | 28–36 hrs | Hardest technical part |
| Screens & skills | 9–10 | 10–12 hrs | Extensions still rolling out |
| State & long work | 11–15 | 18–24 hrs | Durable Objects, Queues, Workflows |
| Production | 16–18 | 16–20 hrs | Security, tests, observability |
| Product | 19–21 | 35–50 hrs | Capstone = portfolio piece |
| Exam ready | 22–24 | 28–34 hrs | Optional for hackathon |

---

## The Golden Rule

> **If you can't explain what you submit, you haven't learned it yet.**

Every step ends with you writing 3 lines in your own words:
1. What you learned
2. What was hard and how you got past it
3. What you'll learn next on your own

This is the **self-directed learner** outcome — the foundation of all others.

---

## Start Now

1. Read `GETTING_STARTED.md` (the full guide)
2. Use `QUICKSTART_CHECKLIST.md` (tick boxes for first 30 min)
3. Begin **Step 00: Readiness Check**

You're not just learning MCP — you're building a product for a client. One step at a time.