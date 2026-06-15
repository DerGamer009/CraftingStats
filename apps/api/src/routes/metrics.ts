import type { FastifyInstance } from "fastify";
import { metricsSubmitSchema } from "@craftingstats/shared";
import { prisma } from "../prisma.js";
import {
  extractPrefix,
  parseAuthorizationHeader,
  verifyApiKey,
} from "../lib/apiKeys.js";
import { unauthorized, notFound, badRequest } from "../lib/errors.js";

export async function metricsRoutes(app: FastifyInstance) {
  // Tight rate limit specifically for the public-facing submit endpoint.
  // Real-world SDKs only post once every ~30 minutes per server.
  app.post(
    "/submit",
    {
      config: {
        rateLimit: {
          max: 60,
          timeWindow: "1 minute",
        },
      },
    },
    async (req, reply) => {
      const raw = parseAuthorizationHeader(req.headers.authorization);
      if (!raw) throw unauthorized("missing Bearer token");
      const prefix = extractPrefix(raw);
      if (!prefix) throw unauthorized("malformed api key");

      const payload = metricsSubmitSchema.parse(req.body);

      // Look up candidate keys by prefix. The prefix is random, so collisions
      // are vanishingly unlikely, but we still re-verify with argon2.
      const candidates = await prisma.apiKey.findMany({
        where: { prefix, disabledAt: null },
        include: { project: true },
      });

      let matched: (typeof candidates)[number] | undefined;
      for (const candidate of candidates) {
        if (await verifyApiKey(raw, candidate.hash)) {
          matched = candidate;
          break;
        }
      }
      if (!matched) throw unauthorized("invalid api key");

      // SDKs identify their project by slug or by id; accept either.
      if (
        matched.project.id !== payload.projectId &&
        matched.project.slug !== payload.projectId
      ) {
        throw badRequest(
          "projectId does not match the project this api key belongs to",
          "project_mismatch",
        );
      }

      const now = new Date();
      const projectId = matched.project.id;
      const upsertData = {
        pluginVersion: payload.pluginVersion,
        minecraftVersion: payload.minecraftVersion,
        serverSoftware: payload.serverSoftware,
        javaVersion: payload.javaVersion,
        osName: payload.osName,
        playersOnline: payload.playersOnline,
        customMetrics: payload.customMetrics ?? {},
      } as const;

      await prisma.$transaction([
        prisma.serverMetric.upsert({
          where: {
            projectId_serverIdHash: {
              projectId,
              serverIdHash: payload.serverIdHash,
            },
          },
          create: {
            projectId,
            serverIdHash: payload.serverIdHash,
            ...upsertData,
            firstSeenAt: now,
            lastSeenAt: now,
          },
          update: {
            ...upsertData,
            lastSeenAt: now,
          },
        }),
        prisma.metricSnapshot.create({
          data: {
            projectId,
            serverIdHash: payload.serverIdHash,
            ...upsertData,
            receivedAt: now,
          },
        }),
        prisma.apiKey.update({
          where: { id: matched.id },
          data: { lastUsedAt: now },
        }),
      ]);

      reply.status(202);
      return { ok: true };
    },
  );
}

// Project is considered "active" if we've heard from it in this window.
export const ACTIVE_WINDOW_MS = 1000 * 60 * 60; // 60 minutes
