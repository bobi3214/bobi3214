import { z } from "zod";
import { TravelPlanItemType, TravelPlanStatus } from "@/generated/prisma/enums";
const nullableText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => v || null);
const planFields = {
  title: z.string().trim().min(2).max(120),
  description: nullableText(3000),
  privateNotes: nullableText(5000),
  startDate: z.iso.date().optional().nullable(),
  endDate: z.iso.date().optional().nullable(),
  status: z.enum(TravelPlanStatus).default("IDEA"),
  coverImage: nullableText(500),
};
const chronological = (value: {
  startDate?: string | null;
  endDate?: string | null;
}) => !value.startDate || !value.endDate || value.startDate <= value.endDate;
export const createTravelPlanSchema = z
  .object(planFields)
  .strict()
  .refine(chronological, {
    message: "Start date must be on or before end date",
    path: ["endDate"],
  });
export const updateTravelPlanSchema = z
  .object(planFields)
  .partial()
  .strict()
  .refine(chronological, {
    message: "Start date must be on or before end date",
    path: ["endDate"],
  });
export const planListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
  status: z.enum(TravelPlanStatus).optional(),
});
export const planItemSchema = z
  .object({
    type: z.enum(TravelPlanItemType),
    resourceId: z.string().trim().min(1).max(120),
    province: nullableText(80),
    district: nullableText(80),
    municipality: nullableText(100),
    notes: nullableText(2000),
    plannedDate: z.iso.date().optional().nullable(),
  })
  .strict();
export const updatePlanItemSchema = z
  .object({
    notes: nullableText(2000),
    plannedDate: z.iso.date().optional().nullable(),
    position: z.number().int().min(0).max(1000).optional(),
  })
  .strict();
export const reorderSchema = z
  .object({ itemIds: z.array(z.string().min(1).max(64)).min(1).max(100) })
  .strict();
export type CreateTravelPlan = z.infer<typeof createTravelPlanSchema>;
export type UpdateTravelPlan = z.infer<typeof updateTravelPlanSchema>;
export type PlanItemInput = z.infer<typeof planItemSchema>;
