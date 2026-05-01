import { User } from "../../../domain/entities/User";

// Arch Note: This is an OUTPUT PORT (a.k.a. "Driven Port").
// It's an interface defined by the APPLICATION layer, not by the infrastructure.
// The use case depends on this abstraction; Prisma implements it.
// Flipping the dependency like this is the Dependency Inversion Principle in action:
// high-level policy (use case) never depends on low-level detail (SQL).

export interface IUserRepository {
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  save(user: User): Promise<void>;
}
