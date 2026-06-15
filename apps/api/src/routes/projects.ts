import type { FastifyInstance } from "fastify";
import {
  createProjectSchema,
  updateProjectSchema,
} from "@craftingstats/shared";
import { z } from "zod";
import { prisma } from "../prisma.js";
import { conflict, forbidden, notFound } from "../lib/errors.js";

async function loadProjectForUser(projectId: string, userId: string) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { members: { where: { userId } } },
  });
  if (!project) throw notFound("project not found");
  const isOwner = project.ownerId === userId;
  const isMember = project.members.length > 0;
  if (!isOwner && !isMember) throw forbidden("you cannot access this project");
  return { project, isOwner };
}

export async function projectRoutes(app: FastifyInstance) {
  app.addHook("preHandler", async (req) => {
    await app.requireUser(req);
  });

  app.get("/", async (req) => {
    const user = req.user!;
    const projects = await prisma.project.findMany({
      where: {
        OR: [
          { ownerId: user.sub },
          { members: { some: { userId: user.sub } } },
        ],
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        slug: true,
        name: true,
        description: true,
        platform: true,
        visibility: true,
        createdAt: true,
        _count: { select: { servers: true } },
      },
    });
    return projects.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      description: p.description,
      platform: p.platform,
      visibility: p.visibility,
      createdAt: p.createdAt.toISOString(),
      serverCount: p._count.servers,
    }));
  });

  app.post("/", async (req) => {
    const user = req.user!;
    const payload = createProjectSchema.parse(req.body);

    const existing = await prisma.project.findUnique({
      where: { slug: payload.slug },
    });
    if (existing) throw conflict("a project with this slug already exists");

    const project = await prisma.project.create({
      data: {
        name: payload.name,
        slug: payload.slug,
        description: payload.description ?? "",
        platform: payload.platform,
        visibility: payload.visibility,
        ownerId: user.sub,
      },
    });
    return project;
  });

  const idParam = z.object({ id: z.string().min(1) });

  app.get("/:id", async (req) => {
    const { id } = idParam.parse(req.params);
    const { project } = await loadProjectForUser(id, req.user!.sub);
    return project;
  });

  app.patch("/:id", async (req) => {
    const { id } = idParam.parse(req.params);
    const payload = updateProjectSchema.parse(req.body);
    const { project, isOwner } = await loadProjectForUser(id, req.user!.sub);
    if (!isOwner) throw forbidden("only the owner can update this project");

    return prisma.project.update({
      where: { id: project.id },
      data: payload,
    });
  });

  app.delete("/:id", async (req, reply) => {
    const { id } = idParam.parse(req.params);
    const { project, isOwner } = await loadProjectForUser(id, req.user!.sub);
    if (!isOwner) throw forbidden("only the owner can delete this project");
    await prisma.project.delete({ where: { id: project.id } });
    reply.status(204).send();
  });
}
