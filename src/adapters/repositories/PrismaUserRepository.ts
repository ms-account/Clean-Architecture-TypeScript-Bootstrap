import { PrismaClient } from "@prisma/client";
import { User } from "../../domain/entities/User";
import { IUserRepository } from "../../application/ports/output/IUserRepository";

// Arch Note: This is the ADAPTER for the output port IUserRepository.
// It lives in the Adapters layer (not Infrastructure) because it's the translation
// between our domain model and the Prisma persistence model.
// If we swap Prisma for TypeORM tomorrow, only this file changes.
// The use case and domain are completely unaffected.

export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { id } });
    return record ? this.toDomain(record) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { email } });
    return record ? this.toDomain(record) : null;
  }

  async save(user: User): Promise<void> {
    await this.prisma.user.upsert({
      where: { id: user.id },
      update: { name: user.name, email: user.email.toString() },
      create: {
        id: user.id,
        name: user.name,
        email: user.email.toString(),
        createdAt: user.createdAt,
      },
    });
  }

  // Reconstitute a domain entity from a raw DB record.
  // Arch Note: This mapping is intentional — the DB schema and the domain model
  // are allowed to diverge. The adapter bridges the gap.
  private toDomain(record: { id: string; name: string; email: string; createdAt: Date }): User {
    return User.create({
      id: record.id,
      name: record.name,
      email: record.email,
      createdAt: record.createdAt,
    });
  }
}
