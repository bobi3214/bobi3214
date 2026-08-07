import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
const connectionString = process.env.DATABASE_URL;
if (!connectionString)
  throw new Error("DATABASE_URL is required for Socket.IO");
declare global {
  var atithiSocketPrisma: PrismaClient | undefined;
}
export const socketPrisma =
  globalThis.atithiSocketPrisma ??
  new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
if (process.env.NODE_ENV !== "production")
  globalThis.atithiSocketPrisma = socketPrisma;
