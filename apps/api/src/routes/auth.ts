import type { FastifyInstance } from "fastify";
import { loginSchema, registerSchema } from "@craftingstats/shared";
import { prisma } from "../prisma.js";
import { hashPassword, verifyPassword } from "../lib/password.js";
import { conflict, unauthorized } from "../lib/errors.js";

export async function authRoutes(app: FastifyInstance) {
  app.post("/register", async (req) => {
    const payload = registerSchema.parse(req.body);

    const existing = await prisma.user.findUnique({
      where: { email: payload.email.toLowerCase() },
    });
    if (existing) {
      throw conflict("An account with this email already exists");
    }

    const passwordHash = await hashPassword(payload.password);
    const user = await prisma.user.create({
      data: {
        email: payload.email.toLowerCase(),
        passwordHash,
        displayName: payload.displayName ?? null,
      },
      select: {
        id: true,
        email: true,
        displayName: true,
      },
    });

    const token = await app.jwt.sign({ sub: user.id, email: user.email });
    return { token, user };
  });

  app.post("/login", async (req) => {
    const payload = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({
      where: { email: payload.email.toLowerCase() },
    });
    if (!user) throw unauthorized("invalid credentials");

    const ok = await verifyPassword(payload.password, user.passwordHash);
    if (!ok) throw unauthorized("invalid credentials");

    const token = await app.jwt.sign({ sub: user.id, email: user.email });
    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
      },
    };
  });

  app.get("/me", async (req) => {
    const payload = await app.requireUser(req);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, displayName: true },
    });
    if (!user) throw unauthorized();
    return user;
  });
}
