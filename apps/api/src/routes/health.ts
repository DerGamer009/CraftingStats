import type { FastifyInstance } from "fastify";
import { prisma } from "../prisma.js";

export async function healthRoutes(app: FastifyInstance) {
  app.get("/health", async () => ({
    status: "ok",
    service: "craftingstats-api",
    version: "0.1.0",
    timestamp: new Date().toISOString(),
  }));

  app.get("/health/ready", async (_req, reply) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      return { status: "ready" };
    } catch (err) {
      reply.status(503);
      return { status: "degraded", error: "database_unreachable" };
    }
  });
}
