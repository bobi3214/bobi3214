import { z } from "zod";
export const tripPlannerSchema = z
  .object({
    destination: z.string().trim().min(2).max(100),
    startDate: z.iso.date(),
    endDate: z.iso.date(),
    guests: z.coerce.number().int().min(1).max(20),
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
      .default("TOURISM"),
    interests: z
      .array(
        z.enum([
          "TREKKING",
          "CULTURE",
          "FOOD",
          "NATURE",
          "WELLNESS",
          "PHOTOGRAPHY",
          "VILLAGE_LIFE",
        ]),
      )
      .max(10)
      .default([]),
    travelStyle: z.enum(["RELAXED", "BALANCED", "ACTIVE"]).default("BALANCED"),
    budgetPreference: z.string().trim().max(60).optional(),
    save: z.boolean().default(false),
  })
  .refine((v) => v.endDate >= v.startDate, {
    path: ["endDate"],
    message: "End date must follow start date",
  })
  .refine(
    (v) => (Date.parse(v.endDate) - Date.parse(v.startDate)) / 86400000 < 14,
    { path: ["endDate"], message: "Plans are limited to 14 days" },
  );
export type TripPlannerInput = z.infer<typeof tripPlannerSchema>;
