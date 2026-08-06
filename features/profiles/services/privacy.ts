import type { ProfileVisibility, UserRole } from "@/generated/prisma/enums";
import { canSeeVisibility } from "../permissions/profile";

type Privacy = Record<string, ProfileVisibility>;
export function projectPublicProfile<T extends Record<string, unknown>>(
  record: T,
  privacy: Privacy,
  viewer?: { id: string; role: UserRole } | null,
) {
  const owner = viewer?.id === record.userId;
  const admin = viewer?.role === "ADMIN";
  const authenticated = Boolean(viewer);
  const result: Record<string, unknown> = {
    id: record.id,
    username: record.username,
    role: record.role,
    avatar: record.avatar,
    coverPhoto: record.coverPhoto,
    bio: record.bio,
    joinedAt: record.joinedAt,
    verifications: record.verifications,
  };
  const fields: Record<string, string> = {
    displayName: "fullName",
    city: "city",
    country: "country",
    province: "province",
    district: "district",
    age: "age",
    phone: "phone",
    occupation: "occupation",
    education: "education",
    lastSeenAt: "lastActive",
    languages: "languages",
    interests: "interests",
    socialLinks: "socialLinks",
    travelPreference: "travelPreferences",
    hostPreference: "hostingPreferences",
    availability: "availability",
    culturalInterests: "culturalInterests",
    trekkingExperience: "trekkingExperience",
  };
  for (const [field, setting] of Object.entries(fields))
    if (canSeeVisibility(privacy[setting], authenticated, owner, admin))
      result[field] = record[field];
  return result;
}
