import { createMcpHandler } from "agents/mcp/server";
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

const handler = createMcpHandler(() => {
  const server = new McpServer({
    name: "mcp-server",
    version: "0.1.0",
  });

  server.registerTool(
    "greet",
    {
      description: "Returns a friendly greeting for the given name",
      inputSchema: {
        name: z.string().describe("The name to greet"),
      },
    },
    async ({ name }) => ({
      content: [{ type: "text", text: `Hello, ${name}!` }],
    })
  );

  server.registerTool(
    "get_time",
    {
      description: "Returns the current time in the specified IANA timezone (defaults to UTC)",
      inputSchema: {
        timezone: z
          .string()
          .optional()
          .describe("IANA timezone identifier, e.g. 'America/New_York', 'Europe/London', 'Asia/Tokyo'"),
      },
    },
    async ({ timezone }) => {
      const now = new Date();
      let timeString: string;

      if (timezone) {
        try {
          timeString = now.toLocaleString("en-US", {
            timeZone: timezone,
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            timeZoneName: "short",
          });
        } catch {
          return {
            content: [
              {
                type: "text",
                text: `Error: Invalid timezone "${timezone}". Use a valid IANA identifier such as "America/New_York".`,
              },
            ],
            isError: true,
          };
        }
      } else {
        timeString = now.toISOString().replace("T", " ").replace("Z", " UTC");
      }

      return {
        content: [{ type: "text", text: `Current time: ${timeString}` }],
      };
    }
  );

  return server;
});

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext
  ): Promise<Response> {
    return handler.fetch(request, env, ctx);
  },
};

interface Env {}
interface ExecutionContext {
  waitUntil(promise: Promise<any>): void;
  passThroughOnException(): void;
}