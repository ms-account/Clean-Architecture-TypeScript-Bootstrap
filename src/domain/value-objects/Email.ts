import { ValidationError } from "../errors/DomainError";

// Arch Note: Value Objects encapsulate a primitive + its invariants.
// A string can be anything; an Email is ALWAYS valid by construction.
// This prevents "primitive obsession" and keeps validation in the domain,
// not scattered across controllers or use cases.

export class Email {
  private static readonly REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  private constructor(private readonly value: string) {}

  static create(raw: string): Email {
    const trimmed = raw.trim().toLowerCase();
    if (!Email.REGEX.test(trimmed)) {
      throw new ValidationError(`'${raw}' is not a valid email address`);
    }
    return new Email(trimmed);
  }

  toString(): string {
    return this.value;
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }
}
