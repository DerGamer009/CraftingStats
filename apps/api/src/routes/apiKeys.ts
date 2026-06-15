import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { createApiKeySchema } from "@craftingstats/shared";
import { prisma } from "../prisma.js";
import { forbidden, notFound } from "../lib/errors.js";
import { generateApiKey } from "../lib/apiKeys.js";

export async function apiKeyRoutes(app: FastifyInstance) {
  app.addHook("preHandler", async (req) => {
    await app.requireUser(req);
  });

  const params = z.object({ projectId: z.string().min(1) });
  const keyParams = params.extend({ keyId: z.string().min(1) });

  async function ensureOwner(projectId: string, userId: string) {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, ownerId: true },
    });
    if (!project) throw notFound("project not found");
    if (project.ownerId !== userId) {
      throw forbidden("only the owner can manage API keys");
    }
    return project;
  }

  app.get("/projects/:projectId/keys", async (req) => {
    const { projectId } = params.parse(req.params);
    await ensureOwner(projectId, req.user!.sub);
    const keys = await prisma.apiKey.findMany({
      where: { projectId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        label: true,
        prefix: true,
        createdAt: true,
        lastUsedAt: true,
        disabledAt: true,
      },
    });
    return keys.map((k) => ({
      ...k,
      createdAt: k.createdAt.toISOString(),
      lastUsedAt: k.lastUsedAt?.toISOString() ?? null,
      disabledAt: k.disabledAt?.toISOString() ?? null,
    }));
  });

  app.post("/projects/:projectId/keys", async (req) => {
    const { projectId } = params.parse(req.params);
    await ensureOwner(projectId, req.user!.sub);
    const payload = createApiKeySchema.parse(req.body);
    const generated = await generateApiKey();

    const key = await prisma.apiKey.create({
      data: {
        projectId,
        label: payload.label,
        prefix: generated.prefix,
        hash: generated.hash,
      },
    });

    return {
      id: key.id,
      label: key.label,
      prefix: key.prefix,
      createdAt: key.createdAt.toISOString(),
      lastUsedAt: null,
      disabledAt: null,
      plaintext: generated.plaintext,
    };
  });

  app.post(
    "/projects/:projectId/keys/:keyId/disable",
    async (req, reply) => {
      const { projectId, keyId } = keyParams.parse(req.params);
      await ensureOwner(projectId, req.user!.sub);
      const key = await prisma.apiKey.findUnique({ where: { id: keyId } });
      if (!key || key.projectId !== projectId) throw notFound("api key not found");
      if (key.disabledAt) {
        reply.status(200);
        return { ok: true, alreadyDisabled: true };
      }
      await prisma.apiKey.update({
        where: { id: keyId },
        data: { disabledAt: new Date() },
      });
      return { ok: true };
    },
  );

  app.delete("/projects/:projectId/keys/:keyId", async (req, reply) => {
    const { projectId, keyId } = keyParams.parse(req.params);
    await ensureOwner(projectId, req.user!.sub);
    const key = await prisma.apiKey.findUnique({ where: { id: keyId } });
    if (!key || key.projectId !== projectId) throw notFound("api key not found");
    await prisma.apiKey.delete({ where: { id: keyId } });
    reply.status(204).send();
  });
}
