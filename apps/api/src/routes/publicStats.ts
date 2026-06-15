import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { notFound } from "../lib/errors.js";
import { ACTIVE_WINDOW_MS } from "./metrics.js";

const slugParam = z.object({ slug: z.string().min(1) });

async function loadPublicProject(slug: string) {
  const project = await prisma.project.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      platform: true,
      visibility: true,
      createdAt: true,
    },
  });
  if (!project || project.visibility !== "PUBLIC") {
    throw notFound("project not found");
  }
  return project;
}

function activeWhere(projectId: string) {
  return {
    projectId,
    lastSeenAt: { gte: new Date(Date.now() - ACTIVE_WINDOW_MS) },
  };
}

async function countBy(
  projectId: string,
  field: "pluginVersion" | "minecraftVersion" | "serverSoftware",
) {
  const groups = await prisma.serverMetric.groupBy({
    by: [field],
    where: activeWhere(projectId),
    _count: { _all: true },
    orderBy: { _count: { id: "desc" } },
    take: 25,
  });
  return groups.map((g) => ({
    label: (g as Record<string, unknown>)[field] as string,
    value: g._count._all,
  }));
}

export async function publicStatsRoutes(app: FastifyInstance) {
  app.get("/projects/:slug", async (req) => {
    const { slug } = slugParam.parse(req.params);
    const project = await loadPublicProject(slug);
    return {
      ...project,
      createdAt: project.createdAt.toISOString(),
    };
  });

  app.get("/projects/:slug/stats", async (req) => {
    const { slug } = slugParam.parse(req.params);
    const project = await loadPublicProject(slug);

    const [serverCount, playersAgg] = await Promise.all([
      prisma.serverMetric.count({ where: activeWhere(project.id) }),
      prisma.serverMetric.aggregate({
        where: activeWhere(project.id),
        _sum: { playersOnline: true },
      }),
    ]);

    return {
      totalServers: serverCount,
      totalPlayers: playersAgg._sum.playersOnline ?? 0,
      updatedAt: new Date().toISOString(),
    };
  });

  app.get("/projects/:slug/charts/plugin-versions", async (req) => {
    const { slug } = slugParam.parse(req.params);
    const project = await loadPublicProject(slug);
    return {
      title: "Plugin versions",
      buckets: await countBy(project.id, "pluginVersion"),
    };
  });

  app.get("/projects/:slug/charts/minecraft-versions", async (req) => {
    const { slug } = slugParam.parse(req.params);
    const project = await loadPublicProject(slug);
    return {
      title: "Minecraft versions",
      buckets: await countBy(project.id, "minecraftVersion"),
    };
  });

  app.get("/projects/:slug/charts/server-software", async (req) => {
    const { slug } = slugParam.parse(req.params);
    const project = await loadPublicProject(slug);
    return {
      title: "Server software",
      buckets: await countBy(project.id, "serverSoftware"),
    };
  });
}
