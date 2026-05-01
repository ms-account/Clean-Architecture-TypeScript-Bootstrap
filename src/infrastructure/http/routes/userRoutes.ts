import { FastifyInstance } from "fastify";
import { userController } from "../../di/container";

// Arch Note: Route definitions belong in Infrastructure — they are framework-specific config.
// The controller itself has no reference to Fastify routing; that coupling stops here.

const createUserSchema = {
  body: {
    type: "object",
    required: ["name", "email"],
    properties: {
      name: { type: "string", minLength: 2, maxLength: 100 },
      email: { type: "string", format: "email" },
    },
    additionalProperties: false,
  },
  response: {
    201: {
      type: "object",
      properties: {
        id: { type: "string" },
        name: { type: "string" },
        email: { type: "string" },
        createdAt: { type: "string" },
        isNew: { type: "boolean" },
      },
    },
  },
};

export async function userRoutes(app: FastifyInstance): Promise<void> {
  app.post("/users", { schema: createUserSchema }, (req, reply) =>
    userController.create(req, reply),
  );
}
