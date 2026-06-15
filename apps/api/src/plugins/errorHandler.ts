import type { FastifyInstance } from "fastify";
import fp from "fastify-plugin";
import { ZodError } from "zod";
import { HttpError } from "../lib/errors.js";

async function plugin(app: FastifyInstance) {
  app.setErrorHandler((err, req, reply) => {
    if (err instanceof ZodError) {
      reply.status(400).send({
        error: "validation_error",
        message: "Request validation failed",
        details: err.flatten(),
      });
      return;
    }

    if (err instanceof HttpError) {
      reply.status(err.statusCode).send({
        error: err.code,
        message: err.message,
      });
      return;
    }

    // Fastify validation errors
    if (err.validation) {
      reply.status(400).send({
        error: "validation_error",
        message: err.message,
        details: err.validation,
      });
      return;
    }

    req.log.error({ err }, "unhandled error");
    reply.status(err.statusCode ?? 500).send({
      error: "internal_error",
      message: "An unexpected error occurred",
    });
  });

  app.setNotFoundHandler((_req, reply) => {
    reply.status(404).send({
      error: "not_found",
      message: "Route not found",
    });
  });
}

export default fp(plugin, { name: "error-handler" });
