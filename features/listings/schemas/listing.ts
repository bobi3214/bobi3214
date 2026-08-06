import { z } from "zod";
import {
  ListingAvailabilityStatus,
  ListingStatus,
  ListingType,
} from "@/generated/prisma/enums";
import { NEPAL_PROVINCES } from "@/features/profiles/constants/profile";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => v || null);
const idList = z
  .array(z.string().min(1))
  .max(40)
  .refine((v) => new Set(v).size === v.length, "Duplicates are not allowed");

export const listingSchema = z
  .object({
    title: z.string().trim().min(8).max(120),
    summary: optionalText(220),
    description: z.string().trim().min(50).max(5000),
    type: z.enum(ListingType),
    status: z
      .enum(ListingStatus)
      .refine(
        (v) =>
          v === ListingStatus.DRAFT ||
          v === ListingStatus.PUBLISHED ||
          v === ListingStatus.PAUSED,
        "Unsupported listing status",
      ),
    country: z.literal("Nepal").default("Nepal"),
    province: z.enum(NEPAL_PROVINCES),
    district: z.string().trim().min(2).max(80),
    municipality: optionalText(100),
    city: z.string().trim().min(2).max(80),
    generalArea: optionalText(120),
    region: optionalText(40),
    tourismTags: z.array(z.string().trim().min(2).max(40)).max(11).default([]),
    approximateLatitude: z.number().min(26).max(31).optional().nullable(),
    approximateLongitude: z.number().min(80).max(89).optional().nullable(),
    capacity: z.number().int().min(1).max(30),
    maximumGuests: z.number().int().min(1).max(30),
    bedrooms: z.number().int().min(0).max(30).optional().nullable(),
    beds: z.number().int().min(0).max(50).optional().nullable(),
    bathrooms: z.number().min(0).max(20).optional().nullable(),
    accessibility: optionalText(1000),
    emergencyNotes: optionalText(1000),
    privateHostNotes: optionalText(1000),
    transportationInfo: optionalText(1200),
    nearestAirport: optionalText(120),
    nearestBusStation: optionalText(120),
    walkingInstructions: optionalText(1000),
    publicTransportAvailable: z.boolean(),
    pickupAvailable: z.boolean(),
    firstAidAvailable: z.boolean(),
    fireExtinguisher: z.boolean(),
    womenFriendly: z.boolean(),
    familyFriendly: z.boolean(),
    trekkingGuideAvailable: z.boolean().default(false),
    localGuideAvailable: z.boolean().default(false),
    amenityIds: idList,
    languageIds: idList.max(12),
    rules: z.array(z.string().trim().min(2).max(240)).max(20),
    attractions: z
      .array(
        z
          .object({
            name: z.string().trim().min(2).max(120),
            type: z.string().trim().min(2).max(60),
            distance: optionalText(80),
          })
          .strict(),
      )
      .max(20),
  })
  .strict()
  .refine((v) => v.maximumGuests <= v.capacity, {
    message: "Maximum guests cannot exceed capacity",
    path: ["maximumGuests"],
  });

export const availabilitySchema = z
  .object({
    status: z.enum(ListingAvailabilityStatus),
    availableFrom: z.iso.date().optional().nullable(),
    availableUntil: z.iso.date().optional().nullable(),
  })
  .strict()
  .refine(
    (v) =>
      !v.availableFrom ||
      !v.availableUntil ||
      v.availableFrom <= v.availableUntil,
    { message: "End date must follow start date", path: ["availableUntil"] },
  );

export const listingQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(24).default(12),
  province: z.string().optional(),
  city: z.string().optional(),
  type: z.enum(ListingType).optional(),
});
