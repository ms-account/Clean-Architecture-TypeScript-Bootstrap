import { User } from "../../domain/entities/User";

// Arch Note: The Presenter translates a Domain Entity into an HTTP-safe DTO.
// This is where we decide WHAT to expose over the wire.
// Keeping it separate means we can change the API shape without touching the entity,
// and we never accidentally leak internal fields (e.g. hashed passwords in a richer entity).

export interface UserResponseDTO {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  isNew: boolean;
}

export class UserPresenter {
  static toHTTP(user: User): UserResponseDTO {
    return {
      id: user.id,
      name: user.name,
      email: user.email.toString(),
      createdAt: user.createdAt.toISOString(),
      isNew: user.isRecentlyCreated(),
    };
  }
}
