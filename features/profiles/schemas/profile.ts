import { z } from "zod";
import {
  Gender,
  LanguageProficiency,
  ProfileAvailability,
  ProfileVisibility,
  TravelStyle,
  TrekkingExperience,
} from "@/generated/prisma/enums";
import {
  ALLOWED_IMAGE_TYPES,
  AVATAR_MAX_BYTES,
  COVER_MAX_BYTES,
  MAX_INTERESTS,
  MAX_LANGUAGES,
  MAX_SOCIAL_LINKS,
  socialPlatforms,
  NEPAL_PROVINCES,
} from "../constants/profile";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => v || null);
const safeUrl = z
  .string()
  .trim()
  .url()
  .max(500)
  .refine(
    (value) => ["http:", "https:"].includes(new URL(value).protocol),
    "Use an http or https URL",
  );
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3)
  .max(30)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Use lowercase letters, numbers, and single hyphens",
  );

export const profileUpdateSchema = z
  .object({
    displayName: z.string().trim().min(2).max(80),
    username: usernameSchema,
    bio: optionalText(600),
    phone: optionalText(30).refine(
      (v) =>
        !v || /^(?:(?:\+977)?(?:97|98)\d{8})$/.test(v.replace(/[ -]/g, "")),
      "Use a Nepal mobile number beginning with 97 or 98",
    ),
    occupation: optionalText(100),
    education: optionalText(140),
    gender: z.enum(Gender).optional().nullable(),
    birthDate: z.iso.date().optional().nullable(),
    country: z.literal("Nepal").default("Nepal"),
    province: z.enum(NEPAL_PROVINCES).optional().nullable(),
    district: optionalText(80),
    municipality: optionalText(100),
    city: optionalText(80),
    wardNumber: z.number().int().min(1).max(35).optional().nullable(),
    generalArea: optionalText(120),
    timezone: z.literal("Asia/Kathmandu").default("Asia/Kathmandu"),
    website: safeUrl
      .optional()
      .nullable()
      .or(z.literal("").transform(() => null)),
  })
  .strict();

export const languageUpdateSchema = z
  .object({
    languages: z
      .array(
        z
          .object({
            languageId: z.string().min(1),
            proficiency: z.enum(LanguageProficiency),
            isNative: z.boolean().default(false),
          })
          .strict(),
      )
      .max(MAX_LANGUAGES)
      .refine(
        (items) =>
          new Set(items.map((x) => x.languageId)).size === items.length,
        "Duplicate languages are not allowed",
      ),
  })
  .strict();
export const interestUpdateSchema = z
  .object({
    interestIds: z
      .array(z.string().min(1))
      .max(MAX_INTERESTS)
      .refine(
        (items) => new Set(items).size === items.length,
        "Duplicate interests are not allowed",
      ),
  })
  .strict();
export const socialLinksSchema = z
  .object({
    links: z
      .array(
        z
          .object({
            platform: z.enum(socialPlatforms),
            url: safeUrl,
            visibility: z.enum(ProfileVisibility),
          })
          .strict(),
      )
      .max(MAX_SOCIAL_LINKS)
      .refine(
        (items) => new Set(items.map((x) => x.platform)).size === items.length,
        "Duplicate platforms are not allowed",
      ),
  })
  .strict();

export const preferencesSchema = z
  .object({
    travel: z
      .object({
        preferredDestinations: optionalText(300),
        preferredProvinces: optionalText(300),
        geographyPreference: optionalText(100),
        urbanRuralPreference: optionalText(100),
        trekkingInterest: z.boolean(),
        trekkingExperience: z.enum(TrekkingExperience).optional().nullable(),
        travelStyle: z.enum(TravelStyle).optional().nullable(),
        tripPace: optionalText(100),
        preferredActivities: optionalText(300),
        smokingPreference: optionalText(100),
        drinkingPreference: optionalText(100),
        petComfort: optionalText(100),
        accessibilityNeeds: optionalText(500),
        dietaryNeeds: optionalText(300),
        communicationStyle: optionalText(150),
        preferredLanguage: optionalText(80),
        culturalExchange: z.boolean(),
        villageStayInterest: z.boolean(),
        festivalExperience: z.boolean(),
        travelCompanions: optionalText(100),
        maximumStayDays: z.number().int().min(1).max(365).optional().nullable(),
        notes: optionalText(1000),
      })
      .strict(),
    hosting: z
      .object({
        hostingStatus: z.enum(["NOT_HOSTING", "MAYBE", "ACCEPTING_GUESTS"]),
        acceptsChildren: z.boolean(),
        acceptsPets: z.boolean(),
        acceptsSmokers: z.boolean(),
        acceptsSoloTravelers: z.boolean(),
        acceptsCouples: z.boolean(),
        acceptsInternational: z.boolean(),
        acceptsDomestic: z.boolean(),
        acceptsTrekkers: z.boolean(),
        acceptsVolunteers: z.boolean(),
        acceptsStudents: z.boolean(),
        foodSharingAvailable: z.boolean(),
        kitchenAccess: z.boolean(),
        culturalGuidance: z.boolean(),
        trekkingGuidance: z.boolean(),
        festivalParticipation: z.boolean(),
        minimumStay: z.number().int().min(1).max(365).optional().nullable(),
        maximumStay: z.number().int().min(1).max(365).optional().nullable(),
        minimumNoticeDays: z
          .number()
          .int()
          .min(0)
          .max(365)
          .optional()
          .nullable(),
        preferredGuestCount: z
          .number()
          .int()
          .min(1)
          .max(20)
          .optional()
          .nullable(),
        preferredGuests: optionalText(300),
        drinkingRules: optionalText(300),
        petRules: optionalText(300),
        accessibilityDetails: optionalText(500),
        guestGenderPreference: optionalText(100),
        houseRules: optionalText(1000),
        notes: optionalText(1000),
      })
      .strict()
      .optional(),
    availability: z
      .object({
        status: z.enum(ProfileAvailability),
        note: optionalText(300),
        startDate: z.iso.date().optional().nullable(),
        endDate: z.iso.date().optional().nullable(),
      })
      .strict()
      .refine((v) => !v.startDate || !v.endDate || v.startDate <= v.endDate, {
        message: "End date must be after start date",
        path: ["endDate"],
      }),
  })
  .strict();

const visibility = z.enum(ProfileVisibility);
export const privacySchema = z
  .object({
    discoverability: visibility,
    fullName: visibility,
    city: visibility,
    country: visibility,
    province: visibility,
    district: visibility,
    ward: visibility,
    birthDate: visibility,
    age: visibility,
    phone: visibility,
    occupation: visibility,
    education: visibility,
    lastActive: visibility,
    languages: visibility,
    interests: visibility,
    socialLinks: visibility,
    travelPreferences: visibility,
    hostingPreferences: visibility,
    availability: visibility,
    culturalInterests: visibility,
    trekkingExperience: visibility,
  })
  .strict();

export const imageMetadataSchema = (kind: "avatar" | "cover") =>
  z
    .object({
      type: z.enum(ALLOWED_IMAGE_TYPES),
      size: z
        .number()
        .int()
        .positive()
        .max(kind === "avatar" ? AVATAR_MAX_BYTES : COVER_MAX_BYTES),
      extension: z.enum(["jpg", "jpeg", "png", "webp"]),
    })
    .strict();
