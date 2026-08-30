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

const serverSchema = z
  .object({
    NODE_ENV: nodeEnvSchema,
    DATABASE_URL: databaseUrl,
    DIRECT_URL: databaseUrl,
    AUTH_SECRET: z
      .string()
      .min(32, "AUTH_SECRET must be at least 32 characters"),
    AUTH_URL: z.string().url("AUTH_URL must be a valid URL"),
    NEXT_PUBLIC_APP_URL: z
      .string()
      .url("NEXT_PUBLIC_APP_URL must be a valid URL"),
    AUTH_TRUST_HOST: z
      .enum(["true", "false"])
      .default("true")
      .transform((value) => value === "true"),
    AUTH_GOOGLE_ID: z.string().min(1).optional(),
    AUTH_GOOGLE_SECRET: z.string().min(1).optional(),
    EMAIL_FROM: z.string().min(1).default("Atithi <no-reply@example.com>"),
    SMTP_HOST: z.string().min(1).optional(),
    SMTP_PORT: z.coerce.number().int().positive().default(587),
    SMTP_USER: z.string().min(1).optional(),
    SMTP_PASSWORD: z.string().min(1).optional(),
    RATE_LIMIT_STORE: z.enum(["memory", "redis"]).default("memory"),
    HOST_APPLICATION_AUTO_APPROVE: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
  })
  .superRefine((value, context) => {
    const google = [value.AUTH_GOOGLE_ID, value.AUTH_GOOGLE_SECRET];
    if (google.some(Boolean) && !google.every(Boolean)) {
      context.addIssue({
        code: "custom",
        message:
          "AUTH_GOOGLE_ID and AUTH_GOOGLE_SECRET must be configured together",
        path: ["AUTH_GOOGLE_ID"],
      });
    }
    const smtp = [value.SMTP_HOST, value.SMTP_USER, value.SMTP_PASSWORD];
    if (smtp.some(Boolean) && !smtp.every(Boolean)) {
      context.addIssue({
        code: "custom",
        message:
          "SMTP_HOST, SMTP_USER, and SMTP_PASSWORD must be configured together",
        path: ["SMTP_HOST"],
      });
    }
  });

export const serverEnv = serverSchema.parse({
  NODE_ENV: process.env.NODE_ENV,
  DATABASE_URL: process.env.DATABASE_URL,
  DIRECT_URL: process.env.DIRECT_URL,
  AUTH_SECRET: process.env.AUTH_SECRET,
  AUTH_URL: process.env.AUTH_URL,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  AUTH_TRUST_HOST: process.env.AUTH_TRUST_HOST,
  AUTH_GOOGLE_ID: process.env.AUTH_GOOGLE_ID || undefined,
  AUTH_GOOGLE_SECRET: process.env.AUTH_GOOGLE_SECRET || undefined,
  EMAIL_FROM: process.env.EMAIL_FROM,
  SMTP_HOST: process.env.SMTP_HOST || undefined,
  SMTP_PORT: process.env.SMTP_PORT,
  SMTP_USER: process.env.SMTP_USER || undefined,
  SMTP_PASSWORD: process.env.SMTP_PASSWORD || undefined,
  RATE_LIMIT_STORE: process.env.RATE_LIMIT_STORE,
  HOST_APPLICATION_AUTO_APPROVE: process.env.HOST_APPLICATION_AUTO_APPROVE,
});
