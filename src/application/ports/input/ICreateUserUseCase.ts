import { User } from "../../../domain/entities/User";

// Arch Note: This is an INPUT PORT (a.k.a. "Driving Port").
// Controllers depend on this interface, not on the concrete use case class.
// This allows swapping the controller (REST → gRPC → CLI) without touching business logic.

export interface CreateUserInput {
  name: string;
  email: string;
}

export interface ICreateUserUseCase {
  execute(input: CreateUserInput): Promise<User>;
}
