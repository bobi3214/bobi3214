import { createServer } from "node:http";
import next from "next";
import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());
async function main() {
  const dev = process.env.NODE_ENV !== "production";
  const app = next({ dev });
  const handler = app.getRequestHandler();
  await app.prepare();
  const server = createServer((request, response) =>
    handler(request, response),
  );
  const { initializeSocketServer } = await import("./lib/socket/server");
  initializeSocketServer(server);
  const port = Number(process.env.PORT ?? 3003);
  server.listen(port, () =>
    console.info(`[atithi] ready on http://localhost:${port}`),
  );
}

main().catch((error: unknown) => {
  console.error(
    "[atithi] server startup failed",
    error instanceof Error ? error.message : "Unknown error",
  );
  process.exitCode = 1;
});
