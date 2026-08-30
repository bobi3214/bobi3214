import { z } from "zod";
export const recommendationQuerySchema = z
  .object({
    destination: z.string().trim().max(100).optional(),
    province: z.string().trim().max(80).optional(),
    district: z.string().trim().max(80).optional(),
    city: z.string().trim().max(80).optional(),
    guests: z.coerce.number().int().min(1).max(30).default(1),
    startDate: z.iso.date().optional(),
    endDate: z.iso.date().optional(),
    travelPurpose: z
      .enum([
        "TOURISM",
        "CULTURAL_EXCHANGE",
        "TREKKING",
        "VOLUNTEERING",
        "STUDY",
        "FAMILY_VISIT",
        "BUSINESS",
        "OTHER",
      ])
      .optional(),
    limit: z.coerce.number().int().min(1).max(20).default(8),
  })
  .refine((v) => !v.startDate || !v.endDate || v.startDate <= v.endDate, {
    path: ["endDate"],
    message: "End date must follow start date",
  });
export type RecommendationQuery = z.infer<typeof recommendationQuerySchema>;
