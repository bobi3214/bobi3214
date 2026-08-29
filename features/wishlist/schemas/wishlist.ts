import { z } from "zod";
export const wishlistInputSchema = z
  .object({
    type: z.enum(["LISTING", "HOST"]),
    resourceId: z.string().trim().min(1).max(64),
  })
  .strict();
export const wishlistListSchema = z.object({
  type: z.enum(["ALL", "LISTING", "HOST"]).default("ALL"),
  sort: z
    .enum(["recent", "oldest", "rating", "alphabetical"])
    .default("recent"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});
