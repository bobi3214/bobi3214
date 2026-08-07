import { z } from "zod";
import { TripPurpose } from "@/generated/prisma/enums";

const requestFields = {
  arrivalDate: z.iso.date(),
  departureDate: z.iso.date(),
  guestCount: z.number().int().min(1).max(30),
  introduction: z.string().trim().min(40).max(3000),
  purpose: z.enum(TripPurpose),
  expectedArrivalTime: z
    .string()
    .trim()
    .max(80)
    .optional()
    .nullable()
    .transform((value) => value || null),
  travelerNotes: z
    .string()
    .trim()
    .max(1500)
    .optional()
    .nullable()
    .transform((value) => value || null),
};

const chronological = <T extends z.ZodObject<typeof requestFields>>(
  schema: T,
) =>
  schema
    .refine((value) => value.arrivalDate < value.departureDate, {
      message: "Departure must be after arrival",
      path: ["departureDate"],
    })
    .refine(
      (value) => value.arrivalDate > new Date().toISOString().slice(0, 10),
      { message: "Arrival must be a future date", path: ["arrivalDate"] },
    );

export const createStayRequestSchema = chronological(
  z
    .object({ listingId: z.string().trim().min(1).max(64), ...requestFields })
    .strict(),
);
export const editStayRequestSchema = chronological(
  z.object(requestFields).strict(),
);

export const requestActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("approve") }).strict(),
  z
    .object({
      action: z.literal("decline"),
      reason: z.string().trim().min(5).max(1000),
    })
    .strict(),
  z
    .object({
      action: z.literal("clarify"),
      message: z.string().trim().min(5).max(1500),
    })
    .strict(),
  z
    .object({
      action: z.literal("respond"),
      message: z.string().trim().min(5).max(1500),
    })
    .strict(),
  z
    .object({
      action: z.literal("cancel"),
      reason: z.string().trim().min(5).max(1000),
    })
    .strict(),
  z.object({ action: z.literal("complete") }).strict(),
  z
    .object({
      action: z.literal("report"),
      reason: z.string().trim().min(10).max(1000),
    })
    .strict(),
]);

export const requestListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(24).default(12),
  scope: z.enum(["sent", "received", "all"]).default("all"),
  status: z.string().max(40).optional(),
});
export const tripListSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(24).default(12),
  view: z.enum(["all", "upcoming", "past", "cancelled"]).default("all"),
});

export type CreateStayRequestInput = z.infer<typeof createStayRequestSchema>;
export type EditStayRequestInput = z.infer<typeof editStayRequestSchema>;
export type RequestActionInput = z.infer<typeof requestActionSchema>;
