import Fastify from "fastify";

export function createApi() {
  const app = Fastify({ logger: false });

  app.get("/api/health", async () => ({ status: "ok" }));

  return app;
}
