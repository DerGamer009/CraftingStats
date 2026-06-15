import type { FastifyInstance, FastifyRequest } from "fastify";
import fp from "fastify-plugin";
import jwt from "@fastify/jwt";
import { config } from "../config.js";
import { unauthorized } from "../lib/errors.js";

export interface JwtUserPayload {
  sub: string;
  email: string;
}

declare module "fastify" {
  interface FastifyRequest {
    user?: JwtUserPayload;
  }
  interface FastifyInstance {
    requireUser: (req: FastifyRequest) => Promise<JwtUserPayload>;
  }
}

declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: JwtUserPayload;
    user: JwtUserPayload;
  }
}

async function plugin(app: FastifyInstance) {
  await app.register(jwt, {
    secret: config.jwtSecret,
    sign: { expiresIn: "7d" },
  });

  app.decorate(
    "requireUser",
    async (req: FastifyRequest): Promise<JwtUserPayload> => {
      try {
        await req.jwtVerify();
      } catch {
        throw unauthorized("missing or invalid token");
      }
      return req.user!;
    },
  );
}

// fastify-plugin lets the decorator escape the encapsulation context.
export default fp(plugin, { name: "auth" });
