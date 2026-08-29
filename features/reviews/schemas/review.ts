import { z } from "zod";
import { ReviewRatingCategory } from "@/generated/prisma/enums";
const text = z.string().trim();
export const reviewBodySchema = z
  .object({
    tripId: text.min(1).max(64),
    overallRating: z.number().int().min(1).max(5),
    ratings: z
      .array(
        z
          .object({
            category: z.enum(ReviewRatingCategory),
            rating: z.number().int().min(1).max(5),
          })
          .strict(),
      )
      .min(1)
      .max(8),
    comment: text.min(10).max(3000),
    privateFeedback: text
      .max(2000)
      .optional()
      .nullable()
      .transform((v) => v || null),
    recommend: z.boolean().optional().nullable(),
  })
  .strict();
export const reviewUpdateSchema = reviewBodySchema
  .omit({ tripId: true })
  .strict();
export const reviewListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  sort: z.enum(["newest", "oldest", "highest", "lowest"]).default("newest"),
});
export type ReviewBody = z.infer<typeof reviewBodySchema>;
export type ReviewUpdate = z.infer<typeof reviewUpdateSchema>;
