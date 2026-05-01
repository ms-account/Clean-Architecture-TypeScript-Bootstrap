import { CreateUserUseCase } from "../CreateUserUseCase";
import { IUserRepository } from "../../ports/output/IUserRepository";
import { User } from "../../../domain/entities/User";
import { ConflictError, ValidationError } from "../../../domain/errors/DomainError";

// Arch Note: This test proves the architectural value of the pattern.
// We test the entire use case — including domain validation — using an in-memory
// repository stub. No database, no HTTP server, no environment setup required.
// If this test runs in < 10ms, the architecture is doing its job.

function makeInMemoryRepository(seed: User[] = []): IUserRepository {
  const store = new Map<string, User>(seed.map((u) => [u.id, u]));
  return {
    findById: async (id) => store.get(id) ?? null,
    findByEmail: async (email) => [...store.values()].find((u) => u.email.toString() === email) ?? null,
    save: async (user) => { store.set(user.id, user); },
  };
}

describe("CreateUserUseCase", () => {
  it("creates a user and returns it", async () => {
    const repo = makeInMemoryRepository();
    const useCase = new CreateUserUseCase(repo);

    const user = await useCase.execute({ name: "Alice", email: "alice@example.com" });

    expect(user.name).toBe("Alice");
    expect(user.email.toString()).toBe("alice@example.com");
    expect(user.id).toBeDefined();
  });

  it("throws ConflictError when email already exists", async () => {
    const existing = User.create({ id: "1", name: "Bob", email: "bob@example.com" });
    const repo = makeInMemoryRepository([existing]);
    const useCase = new CreateUserUseCase(repo);

    await expect(
      useCase.execute({ name: "Bob Clone", email: "bob@example.com" }),
    ).rejects.toThrow(ConflictError);
  });

  it("throws ValidationError for an invalid email", async () => {
    const repo = makeInMemoryRepository();
    const useCase = new CreateUserUseCase(repo);

    await expect(
      useCase.execute({ name: "Alice", email: "not-an-email" }),
    ).rejects.toThrow(ValidationError);
  });

  it("throws ValidationError for a name that is too short", async () => {
    const repo = makeInMemoryRepository();
    const useCase = new CreateUserUseCase(repo);

    await expect(
      useCase.execute({ name: "A", email: "valid@example.com" }),
    ).rejects.toThrow(ValidationError);
  });
});
