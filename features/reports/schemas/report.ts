import { z } from "zod";
import { ReportType } from "@/generated/prisma/enums";
export const reportSchema = z
  .object({
    type: z.enum(ReportType),
    targetId: z.string().trim().min(1).max(64),
    reason: z.enum([
      "HARASSMENT",
      "HATE_OR_ABUSE",
      "SPAM",
      "FRAUD_OR_SCAM",
      "PRIVACY_OR_SAFETY",
      "INACCURATE_CONTENT",
      "OTHER",
    ]),
    details: z.string().trim().min(10).max(2000).optional().nullable(),
  })
  .strict();
export const reportListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});
