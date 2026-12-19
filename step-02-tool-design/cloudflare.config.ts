export default {
  worker: {
    name: "learn-mcp-step-02",
    compatibilityDate: "2026-12-17",
    entrypoint: "./src/index.ts",
    env: {
      NOTES: {
        type: "kv",
        id: "730358516a204b08b13feddc0084b2f1",
      },
    },
  },
};
