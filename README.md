# Clean Architecture TypeScript Bootstrap

**A structured foundation for Node.js systems designed to remain maintainable as complexity grows.**

Stack: TypeScript · Fastify · Prisma · SQLite (swappable)

---

## The Mission

Most systems do not collapse under the weight of their features. They collapse under the weight of their coupling.

When business logic is entangled with framework code, every change carries hidden risk. A database migration breaks a validation rule. A new HTTP endpoint duplicates an existing business constraint. Tests require a running server to verify a single conditional.

This boilerplate exists to eliminate that class of problem from the start. It enforces a strict, unidirectional dependency model where the core of the application — its rules, its entities, its invariants — has no knowledge of the technology stack hosting it.

The goal is not architectural purity for its own sake. The goal is a codebase that can be understood, tested, extended, and handed off without accruing structural debt.

---

## Architectural Approach

The project is organised into four concentric layers. Each layer may only depend on the layer immediately inside it. The innermost layer depends on nothing external.

```
 ┌─────────────────────────────────────────────┐
 │              Infrastructure                  │  Fastify, Prisma, DI wiring
 │   ┌─────────────────────────────────────┐   │
 │   │             Adapters                │   │  Controllers, Presenters, Repositories
 │   │   ┌─────────────────────────────┐   │   │
 │   │   │         Application         │   │   │  Use Cases, Port interfaces
 │   │   │   ┌─────────────────────┐   │   │   │
 │   │   │   │       Domain        │   │   │   │  Entities, Value Objects, Errors
 │   │   │   └─────────────────────┘   │   │   │
 │   │   └─────────────────────────────┘   │   │
 │   └─────────────────────────────────────┘   │
 └─────────────────────────────────────────────┘

 Dependencies flow inward. Never outward.
```

### Domain

Contains entities, value objects, and domain errors. This layer carries zero runtime dependencies. It is the specification of what the system does, expressed in pure TypeScript. If a business rule can be stated without referencing a database, a framework, or a network, it belongs here.

### Application

Defines use cases and port interfaces. A use case orchestrates domain objects to fulfil a single business goal. It depends on the domain and on abstractions (interfaces) it defines itself — never on concrete infrastructure classes. This is where the Dependency Inversion Principle is applied: the use case declares what it needs; infrastructure provides it.

### Adapters

Translates between the application's language and the outside world. Controllers convert HTTP requests into use case inputs. Presenters map domain entities to API response shapes. Repository adapters translate database records into domain entities. Each adapter is a thin, replaceable boundary.

### Infrastructure

Bootstraps the system: Fastify server, Prisma client, route registration, and the Composition Root — the single file permitted to import across all layers for the purpose of wiring dependencies together.

---

## Key Highlights

**Pure Domain Logic**
The `domain/` directory has no `node_modules` imports. Business rules are validated at construction time via value objects and entity factories. An invalid `Email` or a `User` with a missing name cannot exist at runtime.

**Inversion of Control via Manual DI**
Use cases receive their dependencies through constructor injection. The concrete implementations are resolved in `infrastructure/di/container.ts` — the Composition Root. No decorator magic, no reflection. The wiring is explicit, readable, and easy to replace.

**Port and Adapter Pattern**
Output ports (`IUserRepository`) are interfaces defined by the Application layer, not by the infrastructure that implements them. Swapping Prisma for another ORM requires modifying exactly one file: the repository adapter.

**Layer-isolated Error Handling**
All errors originate as `DomainError` subclasses. They carry a semantic code (`VALIDATION_ERROR`, `CONFLICT`, `NOT_FOUND`) with no HTTP coupling. The translation to status codes happens once, at the server boundary. Neither the domain nor the use cases know what a 404 is.

**Infrastructure-free Tests**
Use cases are tested against in-memory repository stubs. No database, no environment variables, no server. The test suite verifies business behaviour in isolation, which is the only verification that matters at that layer.

---

## Project Structure

```
.
├── prisma/
│   └── schema.prisma                  # DB schema — infrastructure concern only
│
├── src/
│   ├── domain/
│   │   ├── entities/
│   │   │   └── User.ts                # Entity with invariants enforced at construction
│   │   ├── value-objects/
│   │   │   └── Email.ts               # Constrained primitive — always valid by design
│   │   └── errors/
│   │       └── DomainError.ts         # Typed error hierarchy, no HTTP awareness
│   │
│   ├── application/
│   │   ├── ports/
│   │   │   ├── input/
│   │   │   │   └── ICreateUserUseCase.ts   # Driving port — defines use case contract
│   │   │   └── output/
│   │   │       └── IUserRepository.ts      # Driven port — defines persistence contract
│   │   └── use-cases/
│   │       ├── CreateUserUseCase.ts        # Orchestrates domain + output port
│   │       └── __tests__/
│   │           └── CreateUserUseCase.test.ts
│   │
│   ├── adapters/
│   │   ├── controllers/
│   │   │   └── UserController.ts      # HTTP → use case, domain error → HTTP status
│   │   ├── presenters/
│   │   │   └── UserPresenter.ts       # Domain entity → wire-safe DTO
│   │   └── repositories/
│   │       └── PrismaUserRepository.ts # Implements IUserRepository via Prisma
│   │
│   └── infrastructure/
│       ├── database/
│       │   └── prismaClient.ts        # Singleton PrismaClient
│       ├── di/
│       │   └── container.ts           # Composition Root — the only cross-layer file
│       └── http/
│           ├── server.ts              # Fastify bootstrap + global error handler
│           └── routes/
│               └── userRoutes.ts      # Route registration with JSON schema validation
│
├── .env.example
├── jest.config.js
├── package.json
└── tsconfig.json
```

---

## Getting Started

```bash
cp .env.example .env
npm install
npm run db:generate
npm run db:migrate        # initialises dev.db (SQLite)
npm run dev               # server on :3000
```

**Create a user**

```bash
curl -X POST http://localhost:3000/api/v1/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Alice", "email": "alice@example.com"}'
```

**Run the test suite** (no database required)

```bash
npm test
```

---

## Extending the Codebase

The sequence for adding a new feature is consistent and predictable:

1. Define the entity or value object in `domain/`
2. Define the output port interface in `application/ports/output/`
3. Write and test the use case in `application/use-cases/` — at this point the feature is fully verifiable
4. Implement the repository adapter in `adapters/repositories/`
5. Write the controller and presenter in `adapters/`
6. Wire dependencies in `infrastructure/di/container.ts`
7. Register the route in `infrastructure/http/routes/`

The use case test exists before the database adapter does. This is not incidental — it reflects the correct direction of design.

---

## Technology Choices

| Concern | Choice | Rationale |
|---|---|---|
| HTTP framework | Fastify | Native TypeScript support, built-in JSON schema validation, consistent performance |
| ORM | Prisma | Type-safe query builder, first-class migration tooling |
| Dependency Injection | Manual (constructor injection) | Explicit wiring is preferable to decorator-based magic in an educational codebase |
| Database (default) | SQLite | Zero-configuration local setup; replace the `datasource` block in `schema.prisma` for PostgreSQL or MySQL |

---

## Thinking in Systems

This boilerplate is not optimised for the speed of the first feature. It is optimised for the cost of the hundredth.

The separation between domain and infrastructure is not overhead — it is the mechanism by which the system remains comprehensible when the team grows, when requirements change, and when the original authors are no longer present. Boundaries that feel ceremonial in week one become load-bearing in month eighteen.

The central question this architecture asks is: *if we needed to replace the database tomorrow, how much of the system would have to change?* With properly inverted dependencies, the answer is: one file per aggregate. That constraint, held consistently, is what prevents a codebase from becoming a liability.

---

## Author

**Michele Selvaggio**
[linkedin.com/in/michele-selvaggio](https://www.linkedin.com/in/michele-selvaggio/)
