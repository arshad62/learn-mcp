# Bad vs. Good Tool Design — Notes Toolset

This document compares a deliberately badly designed notes tool against the
well-designed one shipped in this step. The bad version lives in
`bad-notes-tool.ts`; the good version lives in `src/index.ts`.

## The badly designed tool (`bad-notes-tool.ts`)

```ts
server.registerTool(
  "do_thing",
  {
    // Vague name: nothing about notes, delete, or the user's words.
    description: "Handles notes stuff.",
    // Loose schema: any object passes, no required fields, no limits.
    inputSchema: z.object({}).passthrough(),
    // No annotations: host can't tell if this is safe or destructive.
  },
  async (args) => {
    // No input validation, no KV check, no recoverable errors — throws
    // opaque failures the model can't act on.
    const result = await KV.delete(args.note_id);
    return { content: [{ type: "text", text: String(result) }] };
  }
);
```

## Why the good version wins

| Design choice | Bad version | Good version | Why it matters |
|---|---|---|---|
| **Name** | `do_thing` | `list_notes`, `get_note`, `create_note`, `delete_note` | Clients search tool names and descriptions for the user's words ("note", "delete"). A name like `do_thing` never matches. |
| **Description** | "Handles notes stuff." | Specific, action-oriented prose naming inputs and outputs | The model reads descriptions to pick the right tool. Vague descriptions lead to wrong calls. |
| **Input schema** | `z.object({}).passthrough()` — anything allowed | Required fields, length limits, enums where useful | Tight schemas reject invalid input before it reaches the handler. |
| **Annotations** | None | `readOnlyHint: true` on reads; `destructiveHint: true` on delete | Hosts use these for confirmation prompts and safety choices. |
| **Errors** | Opaque throw / string result | `isError: true` with a message and a next step (e.g. "use list_notes") | Recoverable errors tell the model what to do next instead of failing silently. |
| **Output** | Raw string | Structured content + short text summary | Structured output lets UIs and code read IDs/dates reliably; text keeps it human-readable. |
| **Granularity** | One tool for everything | Four tools, one per action | Read-only and destructive calls get separate schemas and annotations, so hosts can treat them differently. |

## Practice questions answered on my own

Answers written before opening the key:

1. B, 2. A, 3. C, 4. D, 5. A, 6. B, 7. D, 8. A, 9. C, 10. D,
11. A, 12. C, 13. D, 14. C, 15. B

## The `bad-notes-tool.ts` file

Created separately as `bad-notes-tool.ts` in this folder so the bad design
can be compared side by side with `src/index.ts`.
