import { ValidationError } from "../errors/DomainError";
import { Email } from "../value-objects/Email";

// Arch Note: The Entity is the heart of Clean Architecture.
// It knows NOTHING about databases, HTTP, or frameworks.
// Business rules that don't depend on any external system live here.
// If this file imports Prisma or Express, something went wrong.

export interface UserProps {
  id: string;
  name: string;
  email: Email;
  createdAt: Date;
}

export class User {
  readonly id: string;
  readonly name: string;
  readonly email: Email;
  readonly createdAt: Date;

  private constructor(props: UserProps) {
    this.id = props.id;
    this.name = props.name;
    this.email = props.email;
    this.createdAt = props.createdAt;
  }

  // Factory method: the only way to create a valid User.
  // If construction succeeds, the object is GUARANTEED to be consistent.
  static create(props: { id: string; name: string; email: string; createdAt?: Date }): User {
    const name = props.name.trim();
    if (name.length < 2) {
      throw new ValidationError("Name must be at least 2 characters long");
    }
    if (name.length > 100) {
      throw new ValidationError("Name must not exceed 100 characters");
    }

    return new User({
      id: props.id,
      name,
      email: Email.create(props.email),
      createdAt: props.createdAt ?? new Date(),
    });
  }

  // Arch Note: Domain behaviour belongs on the entity.
  // "Is the user active?" is a business rule, not a query concern.
  isRecentlyCreated(withinDays = 7): boolean {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - withinDays);
    return this.createdAt >= cutoff;
  }
}
