import { z } from "zod";
export const reasonSchema = z
  .object({
    reason: z.string().trim().min(10).max(2000),
    internalNote: z.string().trim().max(3000).optional(),
  })
  .strict();
export const userActionSchema = reasonSchema
  .extend({ action: z.enum(["SUSPEND", "UNSUSPEND"]) })
  .strict();
export const listingActionSchema = reasonSchema
  .extend({ action: z.enum(["HIDE", "RESTORE", "REMOVE"]) })
  .strict();
export const reviewActionSchema = reasonSchema
  .extend({ action: z.enum(["HIDE", "RESTORE", "REMOVE"]) })
  .strict();
export const reportActionSchema = reasonSchema
  .extend({ action: z.enum(["UNDER_REVIEW", "RESOLVE", "DISMISS"]) })
  .strict();
export const verificationActionSchema = reasonSchema
  .extend({ action: z.enum(["APPROVE", "REJECT"]) })
  .strict();
export const adminQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.string().trim().max(40).optional(),
  page: z.coerce.number().int().min(1).default(1),
});
