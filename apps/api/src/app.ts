import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import sensible from "@fastify/sensible";
import rateLimit from "@fastify/rate-limit";
import { config } from "./config.js";
import authPlugin from "./plugins/auth.js";
import errorHandler from "./plugins/errorHandler.js";
import { healthRoutes } from "./routes/health.js";
import { authRoutes } from "./routes/auth.js";
import { projectRoutes } from "./routes/projects.js";
import { apiKeyRoutes } from "./routes/apiKeys.js";
import { metricsRoutes } from "./routes/metrics.js";
import { publicStatsRoutes } from "./routes/publicStats.js";
import { badgeRoutes } from "./routes/badges.js";

export async function buildApp(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: {
      level: config.isProd ? "info" : "debug",
      transport: config.isProd
        ? undefined
        : {
            target: "pino-pretty",
            options: { colorize: true, translateTime: "HH:MM:ss" },
          },
    },
    trustProxy: true,
    disableRequestLogging: false,
  });

  await app.register(sensible);
  await app.register(errorHandler);

  await app.register(cors, {
    origin: config.corsOrigins === "*" ? true : config.corsOrigins,
    credentials: true,
  });

  await app.register(rateLimit, {
    global: false, // we opt-in per-route
    max: 200,
    timeWindow: "1 minute",
  });

  await app.register(authPlugin);

  // Routes
  await app.register(healthRoutes);
  await app.register(authRoutes, { prefix: "/api/v1/auth" });
  await app.register(projectRoutes, { prefix: "/api/v1/projects" });
  await app.register(apiKeyRoutes, { prefix: "/api/v1" });
  await app.register(metricsRoutes, { prefix: "/api/v1/metrics" });
  await app.register(publicStatsRoutes, { prefix: "/api/v1/public" });
  await app.register(badgeRoutes, { prefix: "/api/v1/badges" });

  app.get("/", async () => ({
    name: "CraftingStats API",
    version: "0.1.0",
    docs: `${config.apiBaseUrl}/api/v1`,
  }));

  return app;
}
