import { createMcpHandler } from "agents/mcp/server";
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { env } from "cloudflare:workers";

/*
 * Stockroom notes server — step 02 tool design.
 *
 * Four tools for account notes: list_notes, get_note, create_note,
 * delete_note. Notes live in Workers KV (bound as NOTES), never in the
 * Worker's memory, because Cloudflare may run many copies of this Worker
 * and anything kept in memory can vanish between calls.
 *
 * MCP SDK v2, Streamable HTTP at /mcp, zod 4 schemas, structured output
 * plus tool annotations.
 *
 * The bindings are read with `env` from "cloudflare:workers" (see the
 * Agents SDK docs: "Keep state in bindings"). The tool callback's ctx does
 * NOT carry the Worker env, so ctx.env would always be undefined.
 */

type Bindings = { NOTES?: KVNamespace };

// The generated Env type may lag the config; cast to our shape.
const notesKV = (env as unknown as Bindings).NOTES;

/* ---------------------------------------------------------------------- */
/* Shared helpers                                                          */
/* ---------------------------------------------------------------------- */

/** The shape every tool handler returns (success or error). */
type ToolResult = {
  content: Array<{ type: "text"; text: string; [k: string]: unknown }>;
  isError?: boolean;
  structuredContent?: Record<string, unknown>;
  [k: string]: unknown;
};

function notConfigured(): ToolResult {
  // A valid CallToolResult at runtime; widened to ToolResult so the SDK's
  // input-required union doesn't demand an extra member on this path.
  return {
    content: [
      {
        type: "text",
        text: "Error: notes storage is not configured on this server. Deploy with the NOTES KV namespace bound.",
      },
    ],
    isError: true,
  };
}

/* ---------------------------------------------------------------------- */
/* list_notes — read the account's notes, newest first, paginated          */
/* ---------------------------------------------------------------------- */

function listNotesTool() {
  return {
    description:
      "List the account's notes, newest first. Returns a page of short\n"
      + "summaries (id, title, updatedAt). Use get_note to read one\n"
      + "note's full text.",
    inputSchema: z.object({
      limit: z
        .number()
        .min(1)
        .max(50)
        .default(20)
        .describe("How many notes to return, 1 to 50 (default 20)"),
      cursor: z
        .string()
        .optional()
        .describe("Page cursor from an earlier list_notes result"),
    }),
    annotations: {
      readOnlyHint: true,
    },
  };
}

/* ---------------------------------------------------------------------- */
/* get_note — read one note's full text                                    */
/* ---------------------------------------------------------------------- */

function getNoteTool() {
  return {
    description:
      "Read one note's full text by its ID. The ID comes from\n"
      + "list_notes or from create_note's result.",
    inputSchema: z.object({
      id: z
        .string()
        .min(1)
        .max(100)
        .describe("The note's ID, as returned by list_notes or create_note"),
    }),
    annotations: {
      readOnlyHint: true,
    },
  };
}

/* ---------------------------------------------------------------------- */
/* create_note — add a new note                                            */
/* ---------------------------------------------------------------------- */

function createNoteTool() {
  return {
    description:
      "Create a new account note. Give it a short title and the note\n"
      + "text. The note is stored in Workers KV and survives across\n"
      + "server copies and restarts.",
    inputSchema: z.object({
      title: z
        .string()
        .min(1)
        .max(120)
        .describe("Short note title, up to 120 characters"),
      body: z
        .string()
        .min(1)
        .max(5000)
        .describe("Note text, up to 5000 characters"),
    }),
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
    },
  };
}

/* ---------------------------------------------------------------------- */
/* delete_note — remove a note by ID                                        */
/* ---------------------------------------------------------------------- */

function deleteNoteTool() {
  return {
    description:
      "Delete one note by its ID. This cannot be undone. Get the ID\n"
      + "from list_notes first.",
    inputSchema: z.object({
      id: z
        .string()
        .min(1)
        .max(100)
        .describe("The note's ID, as returned by list_notes"),
    }),
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
    },
  };
}

const handler = createMcpHandler(() => {
  const server = new McpServer({
    name: "stockroom-notes",
    version: "1.0.0",
  });

  /* ------------------------------------------------------------------ */
  /* list_notes — read the account's notes, newest first, paginated      */
  /* ------------------------------------------------------------------ */
  server.registerTool(
    "list_notes",
    listNotesTool(),
    async ({ limit, cursor }) => {
      if (!notesKV) return notConfigured();

      const list = await notesKV.list({
        prefix: "note:",
        limit,
        cursor,
      });

      const notes: Array<{
        id: string;
        title: string;
        updatedAt: string;
      }> = [];

      for (const key of list.keys) {
        const raw = await notesKV.get(key.name, "json");
        if (!raw) continue;
        notes.push({
          id: key.name.replace(/^note:/, ""),
          title: (raw as { title?: string }).title ?? "(no title)",
          updatedAt: (raw as { updatedAt?: string }).updatedAt ?? "",
        });
      }

      notes.sort(
        (a, b) =>
          b.updatedAt > a.updatedAt
            ? 1
            : b.updatedAt < a.updatedAt
              ? -1
              : 0,
      );

      const structured = {
        notes,
        nextCursor: list.list_complete ? undefined : list.cursor,
        count: notes.length,
      };

      const text =
        notes.length === 0
          ? "No notes yet. Use create_note to add one."
          : `Here are your ${notes.length} most recent notes (newest first):\n` +
            notes
              .map(
                (n) =>
                  `- ${n.id} — ${n.title} (updated ${n.updatedAt || "unknown"})`,
              )
              .join("\n") +
            (list.list_complete
              ? ""
              : "\nMore notes are available. Pass the returned cursor to list_notes again.");

      return {
        content: [{ type: "text", text }],
        structuredContent: structured,
      };
    },
  );

  /* ------------------------------------------------------------------ */
  /* get_note — read one note's full text                                */
  /* ------------------------------------------------------------------ */
  server.registerTool(
    "get_note",
    getNoteTool(),
    async ({ id }) => {
      if (!notesKV) return notConfigured();

      const raw = await notesKV.get(`note:${id}`, "json");
      if (!raw) {
        return {
          content: [
            {
              type: "text",
              text: `No note has the ID "${id}". Use list_notes to find the right note ID.`,
            },
          ],
          isError: true,
        };
      }

      const note = raw as {
        title?: string;
        body?: string;
        updatedAt: string;
      };

      const structured = {
        id,
        title: note.title ?? "(no title)",
        body: note.body ?? "",
        updatedAt: note.updatedAt,
      };

      const text =
        `Note "${id}" — ${note.title ?? "(no title)"}\n` +
        `\n${note.body ?? "(no body)"}` +
        `\n\nUpdated: ${note.updatedAt}`;

      return {
        content: [{ type: "text", text }],
        structuredContent: structured,
      };
    },
  );

  /* ------------------------------------------------------------------ */
  /* create_note — add a new note                                        */
  /* ------------------------------------------------------------------ */
  server.registerTool(
    "create_note",
    createNoteTool(),
    async ({ title, body }) => {
      if (!notesKV) return notConfigured();

      const id = crypto.randomUUID();
      const now = new Date().toISOString();

      const note = { id, title, body, updatedAt: now };

      await notesKV.put(`note:${id}`, JSON.stringify(note));

      const structured = {
        id,
        title,
        body,
        createdAt: now,
        updatedAt: now,
      };

      const text = `Note created: "${id}" — ${title}`;

      return {
        content: [{ type: "text", text }],
        structuredContent: structured,
      };
    },
  );

  /* ------------------------------------------------------------------ */
  /* delete_note — remove a note by ID                                    */
  /* ------------------------------------------------------------------ */
  server.registerTool(
    "delete_note",
    deleteNoteTool(),
    async ({ id }) => {
      if (!notesKV) return notConfigured();

      // Check the note exists before deleting so we can report clearly.
      const raw = await notesKV.get(`note:${id}`, "json");
      if (!raw) {
        return {
          content: [
            {
              type: "text",
              text: `No note has the ID "${id}", so nothing was deleted. Use list_notes to find the right note ID.`,
            },
          ],
          isError: true,
        };
      }

      const note = raw as { title?: string };

      await notesKV.delete(`note:${id}`);

      const structured = {
        id,
        deleted: true,
        title: note.title ?? "(no title)",
      };

      const text = `Note deleted: "${id}" — ${note.title ?? "(no title)"}`;

      return {
        content: [{ type: "text", text }],
        structuredContent: structured,
      };
    },
  );

  return server;
});

export default {
  async fetch(
    request: Request,
    env: unknown,
    ctx: ExecutionContext
  ): Promise<Response> {
    return handler.fetch(request, env as any);
  },
};

interface ExecutionContext {
  waitUntil(promise: Promise<any>): void;
  passThroughOnException(): void;
}
