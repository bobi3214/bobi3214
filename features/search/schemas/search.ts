import { z } from "zod";
import { ListingType } from "@/generated/prisma/enums";
import { NEPAL_PROVINCES } from "@/features/profiles/constants/profile";
import { SEARCH_RADII, SEARCH_SORTS, TOURISM_TAGS } from "../constants";

const csv = z.preprocess(
  (value) =>
    typeof value === "string"
      ? value
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean)
      : value,
  z.array(z.string().min(1).max(80)).max(20).default([]),
);
const flag = z.preprocess(
  (value) =>
    value === "true" || value === true
      ? true
      : value === "false" || value === false
        ? false
        : value,
  z.boolean().optional(),
);

const searchQueryBaseSchema = z.object({
  q: z.string().trim().max(100).default(""),
  province: z.enum(NEPAL_PROVINCES).optional(),
  district: z.string().trim().max(80).optional(),
  municipality: z.string().trim().max(100).optional(),
  city: z.string().trim().max(80).optional(),
  village: z.string().trim().max(100).optional(),
  region: z.string().trim().max(40).optional(),
  types: csv.pipe(z.array(z.enum(ListingType)).max(10)),
  tourism: csv.pipe(z.array(z.enum(TOURISM_TAGS)).max(11)),
  amenities: csv,
  languages: csv,
  guests: z.coerce.number().int().min(1).max(30).optional(),
  bedrooms: z.coerce.number().int().min(0).max(30).optional(),
  beds: z.coerce.number().int().min(0).max(50).optional(),
  bathrooms: z.coerce.number().min(0).max(20).optional(),
  availableOn: z.iso.date().optional(),
  verifiedHost: flag,
  womenFriendly: flag,
  familyFriendly: flag,
  trekkingGuide: flag,
  localGuide: flag,
  latitude: z.coerce.number().min(26).max(31).optional(),
  longitude: z.coerce.number().min(80).max(89).optional(),
  radius: z.coerce
    .number()
    .refine((value) => SEARCH_RADII.includes(value as never))
    .optional(),
  sort: z.enum(SEARCH_SORTS).default("relevance"),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  pageSize: z.coerce.number().int().min(1).max(24).default(12),
});

export const searchQuerySchema = searchQueryBaseSchema.refine(
  (value) =>
    (!value.radius &&
      value.latitude === undefined &&
      value.longitude === undefined) ||
    (value.radius &&
      value.latitude !== undefined &&
      value.longitude !== undefined),
  { message: "Latitude, longitude, and radius must be supplied together" },
);

export const savedSearchSchema = z
  .object({
    name: z.string().trim().min(1).max(80),
    query: searchQueryBaseSchema
      .omit({ page: true, pageSize: true })
      .partial()
      .default({}),
  })
  .strict();

export const recentSearchSchema = z
  .object({
    label: z.string().trim().min(1).max(120),
    query: searchQueryBaseSchema
      .omit({ page: true, pageSize: true })
      .partial()
      .default({}),
  })
  .strict();

export type SearchQuery = z.infer<typeof searchQuerySchema>;
