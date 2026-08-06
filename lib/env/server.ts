import "server-only";

import { z } from "zod";

import { nodeEnvSchema } from "./shared";

const databaseUrl = z
  .string({ error: "Database URL is required" })
  .url("Database URL must be a valid PostgreSQL URL")
  .refine(
    (value) =>
      value.startsWith("postgresql://") || value.startsWith("postgres://"),
    {
      message:
        "Database URL must use the postgresql:// or postgres:// protocol",
    },
  );

const serverSchema = z.object({
  NODE_ENV: nodeEnvSchema,
  DATABASE_URL: databaseUrl,
  DIRECT_URL: databaseUrl,
});

export const serverEnv = serverSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  DATABASE_URL: process.env.DATABASE_URL,
  DIRECT_URL: process.env.DIRECT_URL,
});
