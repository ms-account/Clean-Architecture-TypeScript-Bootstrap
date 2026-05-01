import { randomUUID } from "crypto";
import { User } from "../../domain/entities/User";
import { ConflictError } from "../../domain/errors/DomainError";
import { CreateUserInput, ICreateUserUseCase } from "../ports/input/ICreateUserUseCase";
import { IUserRepository } from "../ports/output/IUserRepository";

// Arch Note: The Use Case orchestrates domain objects to fulfil ONE business goal.
// It receives dependencies (repository) through its constructor — never imported directly.
// This is manual Dependency Injection: simple, explicit, zero magic.
// The use case is completely testable without a running database or HTTP server.

export class CreateUserUseCase implements ICreateUserUseCase {
  constructor(private readonly userRepository: IUserRepository) {}

  async execute(input: CreateUserInput): Promise<User> {
    // 1. Build the domain entity — validation happens inside User.create()
    const user = User.create({
      id: randomUUID(),
      name: input.name,
      email: input.email,
    });

    // 2. Apply business rules that require external state
    const existing = await this.userRepository.findByEmail(user.email.toString());
    if (existing) {
      throw new ConflictError(`A user with email '${user.email}' already exists`);
    }

    // 3. Persist via the output port — no knowledge of Prisma/SQL here
    await this.userRepository.save(user);

    return user;
  }
}
