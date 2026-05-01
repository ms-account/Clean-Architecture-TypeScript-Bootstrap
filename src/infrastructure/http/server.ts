import Fastify from "fastify";
import { userRoutes } from "./routes/userRoutes";
import { DomainError } from "../../domain/errors/DomainError";
import { mapDomainErrorToHTTP } from "../../adapters/controllers/UserController";

// Arch Note: The server bootstrap lives in Infrastructure — it's framework glue.
// Notice the error hook below: it catches DomainErrors that bubbled up from use cases
// and converts them to HTTP responses in one place, keeping controllers clean.

export async function buildServer() {
  const app = Fastify({
    logger: process.env.NODE_ENV !== "test",
  });

  // Global error handler: translates domain errors → HTTP without leaking internals
  app.setErrorHandler((error, _request, reply) => {
    if (error instanceof DomainError) {
      const { statusCode, message } = mapDomainErrorToHTTP(error);
      return reply.status(statusCode).send({ error: error.code, message });
    }

    // Fastify validation errors (schema mismatch before reaching the controller)
    if (error.statusCode === 400) {
      return reply.status(400).send({ error: "VALIDATION_ERROR", message: error.message });
    }

    // Unexpected infrastructure errors — log them but never expose internals
    app.log.error(error);
    return reply.status(500).send({ error: "INTERNAL_ERROR", message: "An unexpected error occurred" });
  });

  await app.register(userRoutes, { prefix: "/api/v1" });

  return app;
}

async function start() {
  const app = await buildServer();
  const port = Number(process.env.PORT ?? 3000);
  const host = process.env.HOST ?? "0.0.0.0";

  try {
    await app.listen({ port, host });
  } catch (err) {
    app.log.error(err);
    process.exit(1);
  }
}

start();
