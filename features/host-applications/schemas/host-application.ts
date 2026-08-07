import { z } from "zod";
import { ListingType } from "@/generated/prisma/enums";

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().nullable();

export const hostApplicationDraftSchema = z.object({
  motivation: optionalText(2000),
  province: optionalText(100),
  district: optionalText(100),
  municipality: optionalText(150),
  city: optionalText(150),
  accommodationType: z.enum(ListingType).optional().nullable(),
  maxGuests: z.coerce.number().int().min(1).max(50).optional().nullable(),
  languagesSpoken: z
    .array(z.string().trim().min(1).max(50))
    .max(12)
    .default([]),
  hostingExperience: optionalText(2000),
  availabilityNotes: optionalText(1000),
  houseRulesAccepted: z.boolean().default(false),
  safetyAccepted: z.boolean().default(false),
  communityRulesAccepted: z.boolean().default(false),
  emergencyContactReady: z.boolean().default(false),
  identityVerificationStatus: z
    .enum(["NOT_STARTED", "PENDING", "VERIFIED"])
    .optional()
    .nullable(),
});

export const hostApplicationSubmitSchema = hostApplicationDraftSchema.extend({
  motivation: z.string().trim().min(40).max(2000),
  province: z.string().trim().min(2).max(100),
  district: z.string().trim().min(2).max(100),
  municipality: z.string().trim().min(2).max(150),
  city: z.string().trim().min(2).max(150),
  accommodationType: z.enum(ListingType),
  maxGuests: z.coerce.number().int().min(1).max(50),
  languagesSpoken: z.array(z.string().trim().min(1).max(50)).min(1).max(12),
  hostingExperience: z.string().trim().min(10).max(2000),
  availabilityNotes: z.string().trim().min(10).max(1000),
  houseRulesAccepted: z
    .boolean()
    .refine(Boolean, "House rules must be accepted"),
  safetyAccepted: z
    .boolean()
    .refine(Boolean, "Safety guidelines must be accepted"),
  communityRulesAccepted: z
    .boolean()
    .refine(Boolean, "Community guidelines must be accepted"),
  emergencyContactReady: z
    .boolean()
    .refine(Boolean, "Emergency-contact readiness is required"),
});

export const rejectionSchema = z.object({
  reason: z.string().trim().min(10).max(1000),
});

export type HostApplicationDraft = z.infer<typeof hostApplicationDraftSchema>;
