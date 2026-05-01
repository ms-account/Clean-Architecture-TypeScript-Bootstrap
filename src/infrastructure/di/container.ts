import { getPrismaClient } from "../database/prismaClient";
import { PrismaUserRepository } from "../../adapters/repositories/PrismaUserRepository";
import { CreateUserUseCase } from "../../application/use-cases/CreateUserUseCase";
import { UserController } from "../../adapters/controllers/UserController";

// Arch Note: This is the Composition Root — the single place that wires everything together.
// It is the ONLY file allowed to import from multiple layers.
// Every other file depends only on its immediate neighbour's abstractions (interfaces).
//
// The flow: Infrastructure → Adapters → Application → Domain
// Dependencies always point INWARD. This container is outside that flow on purpose.
//
// For larger apps, replace this with InversifyJS or tsyringe.
// The interfaces remain the same; only the wiring changes.

const prisma = getPrismaClient();

// Repositories (Adapters layer, but wired here in Infrastructure)
const userRepository = new PrismaUserRepository(prisma);

// Use Cases (Application layer)
const createUserUseCase = new CreateUserUseCase(userRepository);

// Controllers (Adapters layer)
export const userController = new UserController(createUserUseCase);
