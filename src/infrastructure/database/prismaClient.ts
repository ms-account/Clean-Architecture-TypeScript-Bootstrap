import { PrismaClient } from "@prisma/client";

// Arch Note: A single PrismaClient instance shared across the process.
// Infrastructure detail — nothing above this layer imports PrismaClient directly.

let instance: PrismaClient | null = null;

export function getPrismaClient(): PrismaClient {
  if (!instance) {
    instance = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["query", "warn", "error"] : ["error"],
    });
  }
  return instance;
}
