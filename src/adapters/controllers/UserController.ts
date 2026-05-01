import { FastifyReply, FastifyRequest } from "fastify";
import { ICreateUserUseCase } from "../../application/ports/input/ICreateUserUseCase";
import { DomainError, NotFoundError, ConflictError, ValidationError } from "../../domain/errors/DomainError";
import { UserPresenter } from "../presenters/UserPresenter";

// Arch Note: The Controller is an ADAPTER for the input port.
// Its ONLY jobs are:
//   1. Parse & validate the raw HTTP request (schema is in the route, not here)
//   2. Call the use case
//   3. Map the result to an HTTP response via the Presenter
//   4. Translate domain errors to HTTP status codes (the error mapping table below)
// Business logic does NOT belong here. If you find yourself writing an if-statement
// about business rules, move it to the use case or the domain entity.

export class UserController {
  constructor(private readonly createUserUseCase: ICreateUserUseCase) {}

  async create(request: FastifyRequest, reply: FastifyReply): Promise<void> {
    const body = request.body as { name: string; email: string };

    const user = await this.createUserUseCase.execute({
      name: body.name,
      email: body.email,
    });

    reply.status(201).send(UserPresenter.toHTTP(user));
  }
}

// Arch Note: Centralised error-to-HTTP mapping lives here (or in a Fastify error hook).
// This is the ONLY place in the entire codebase that knows both DomainErrors and HTTP codes.
// Neither the domain nor the use cases know what a "404" is.
export function mapDomainErrorToHTTP(error: DomainError): { statusCode: number; message: string } {
  if (error instanceof ValidationError) return { statusCode: 400, message: error.message };
  if (error instanceof NotFoundError) return { statusCode: 404, message: error.message };
  if (error instanceof ConflictError) return { statusCode: 409, message: error.message };
  return { statusCode: 422, message: error.message };
}
