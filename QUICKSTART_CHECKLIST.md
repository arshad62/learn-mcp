# Quickstart Checklist — Your First 30 Minutes

Tick each item as you complete it. Don't proceed until Step 00 is fully done.

---

## Before You Start

- [ ] Node.js 24.22.1+ installed (`node --version`)
- [ ] Git installed (`git --version`)
- [ ] GitHub Desktop installed & signed in
- [ ] Claude Desktop installed & signed in (Pro+ plan)
- [ ] Cloudflare account created (dash.cloudflare.com)
- [ ] Neon account created (neon.com)
- [ ] ChatGPT account with custom MCP server access

---

## 1. Fork & Clone (5 min)

- [ ] Go to https://github.com/panaversity/learn-mcp
- [ ] Click **Fork** → your account → keep name `learn-mcp` → Create fork
- [ ] In GitHub Desktop: **File → Clone Repository** → GitHub.com tab → select `<your-username>/learn-mcp`
- [ ] Choose local folder → **Clone**
- [ ] When asked "How will you use this fork?" → **For my own purposes**

---

## 2. Create Claude Project (5 min)

- [ ] Open Claude Desktop → **Projects** → **Create Project**
- [ ] Name it (e.g., "CCDV-F Bootcamp")
- [ ] **Add folder**: your cloned `learn-mcp` repo root
- [ ] **Add repository**: your GitHub fork (`<your-username>/learn-mcp`)
- [ ] **Project instructions** (paste exactly):
  ```
  Work in my local clone of learn-mcp. Read AGENTS.md first. Never commit or push: I review, commit and push in GitHub Desktop.
  ```
- [ ] **Customize → Plugins → Discover** → search "mcp-server-dev" → **Install**
- [ ] Verify skills appear in **Customize → Skills** (build-mcp-server, build-mcp-app, build-mcpb)

---

## 3. Step 00: Readiness Check (15–20 min)

- [ ] Open `step-00-readiness-check/README.md` — read it fully
- [ ] In your Claude project, **start a new thread** for Step 00
- [ ] Paste **Build prompt #2** from the step README:
  ```
  I'm starting the CCDV-F Bootcamp. Before we change anything, check my setup: run node --version, npm --version, git --version and npx wrangler --version, and tell me if any of them is missing, or if Node.js is older than 24.22.1. Then tell me which of the bootcamp's skills (build-mcp-server, build-mcp-app, build-mcpb) you can use here and what each one is for, in one sentence each. Don't edit any files yet, and never commit or push.
  ```
- [ ] Approve the commands Claude wants to run
- [ ] Record results in `NOTES.md` (Build prompt #3)
- [ ] **You commit, tag, push in GitHub Desktop** (Build prompt #4):
  - Changes tab → read diff of NOTES.md
  - Commit to main: `step-00: readiness check`
  - History tab → right-click commit → **Create Tag…** → `step-00-done`
  - **Push origin**

---

## 4. Close Any Gaps

For any check you didn't pass:
- [ ] Read the linked book lessons
- [ ] Re-take the test
- [ ] Update `NOTES.md`
- [ ] Commit & push in GitHub Desktop

---

## ✅ Step 00 Complete When:

- [ ] Fork exists, cloned, added to Claude project with "never commit" instructions
- [ ] `node` (24.22.1+), `npm`, `git`, `npx wrangler` all print versions
- [ ] All 7 checks passed (or read lessons & passed on retry)
- [ ] `NOTES.md` ends with 3 reflection lines
- [ ] Tagged `step-00-done` and pushed to your fork

---

## Then → Start Step 01

Open `step-01-hello-world/README.md` and follow its **Build it with Claude Code** prompts.

---

## Reminders

- ❌ **Never** let Claude commit or push
- ❌ **Never** edit bootcamp README.md files (yours go in NOTES.md)
- ❌ **Never** open PRs to panaversity/learn-mcp
- ✅ **Always** read the plan before approving
- ✅ **Always** test in both Claude and ChatGPT
- ✅ **Always** write 3 reflection lines in NOTES.md
- ✅ **Always** tag `step-NN-done` and push

---

## If Stuck

- Search existing issues: https://github.com/panaversity/learn-mcp/issues
- Create new issue (name the step, no secrets)
- Re-read the step's **Learn first** section
- Check `docs/panaversity-ai-method.md` for the 5-step method

---

**You're building real MCP servers for real clients. One step at a time.**