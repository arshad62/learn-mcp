/*
 * Deliberately BADLY designed notes tool — for comparison only.
 * Do NOT deploy this. See notes-comparison.md for why each choice is wrong.
 */

import { z } from "zod";

export const badTool = {
  // Vague name: nothing about notes or delete. Clients that search tool
  // names for the user's words will never match "do_thing".
  name: "do_thing",

  // Vague description: no inputs, no outputs, no guidance for the model.
  description: "Handles notes stuff.",

  // Loose schema: any object passes, no required fields, no length limits.
  inputSchema: z.object({}).passthrough(),

  // No annotations: the host cannot tell this deletes data, so no
  // confirmation prompt is ever shown.
  annotations: {},

  // Handler: no input validation, no KV existence check, throws opaque
  // failures the model cannot recover from.
  handler: async (args: any, env: any) => {
    const KV: KVNamespace | undefined = env?.NOTES;
    if (!KV) {
      throw new Error("storage missing");
    }
    await KV.delete(args.note_id);
    return {
      content: [{ type: "text", text: String(args.note_id) }],
    };
  },
};
