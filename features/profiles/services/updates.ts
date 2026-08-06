import "server-only";
import { UserRole } from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";
import type { z } from "zod";
import { canEditHostingPreferences } from "../permissions/profile";
import type {
  interestUpdateSchema,
  languageUpdateSchema,
  preferencesSchema,
  privacySchema,
  profileUpdateSchema,
  socialLinksSchema,
} from "../schemas/profile";
import {
  normalizePlace,
  normalizeNepalPhone,
  normalizeSocialUrl,
  normalizeUsername,
} from "../utils/normalization";

export async function updateGeneralProfile(
  userId: string,
  input: z.infer<typeof profileUpdateSchema>,
) {
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: {
        name: input.displayName,
        username: normalizeUsername(input.username),
      },
      select: { id: true, name: true, username: true },
    });
    const profile = await tx.profile.upsert({
      where: { userId },
      create: { userId },
      update: {},
      select: { id: true },
    });
    await tx.profile.update({
      where: { id: profile.id },
      data: {
        bio: input.bio,
        phone: normalizeNepalPhone(input.phone),
        occupation: input.occupation,
        education: input.education,
        gender: input.gender,
        birthDate: input.birthDate ? new Date(input.birthDate) : null,
        country: input.country,
        province: normalizePlace(input.province),
        district: normalizePlace(input.district),
        municipality: normalizePlace(input.municipality),
        city: normalizePlace(input.city),
        wardNumber: input.wardNumber,
        generalArea: normalizePlace(input.generalArea),
        timezone: input.timezone,
        website: input.website,
      },
    });
    return user;
  });
}
export async function updateLanguages(
  userId: string,
  input: z.infer<typeof languageUpdateSchema>,
) {
  const p = await prisma.profile.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
  return prisma.$transaction(async (tx) => {
    await tx.userLanguage.deleteMany({ where: { profileId: p.id } });
    if (input.languages.length)
      await tx.userLanguage.createMany({
        data: input.languages.map((x) => ({ profileId: p.id, ...x })),
      });
  });
}
export async function updateInterests(
  userId: string,
  input: z.infer<typeof interestUpdateSchema>,
) {
  const p = await prisma.profile.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
  return prisma.$transaction(async (tx) => {
    await tx.userInterest.deleteMany({ where: { profileId: p.id } });
    if (input.interestIds.length)
      await tx.userInterest.createMany({
        data: input.interestIds.map((interestId) => ({
          profileId: p.id,
          interestId,
        })),
      });
  });
}
export async function updateSocialLinks(
  userId: string,
  input: z.infer<typeof socialLinksSchema>,
) {
  const p = await prisma.profile.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
  return prisma.$transaction(async (tx) => {
    await tx.socialLink.deleteMany({ where: { profileId: p.id } });
    if (input.links.length)
      await tx.socialLink.createMany({
        data: input.links.map((x) => ({
          ...x,
          url: normalizeSocialUrl(x.url),
          profileId: p.id,
        })),
      });
  });
}
export async function updatePrivacy(
  userId: string,
  input: z.infer<typeof privacySchema>,
) {
  const p = await prisma.profile.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
  return prisma.profilePrivacy.upsert({
    where: { profileId: p.id },
    create: { profileId: p.id, ...input },
    update: input,
  });
}
export async function updatePreferences(
  userId: string,
  role: UserRole,
  input: z.infer<typeof preferencesSchema>,
) {
  if (input.hosting && !canEditHostingPreferences(role))
    throw new Error("HOST_ROLE_REQUIRED");
  const p = await prisma.profile.upsert({
    where: { userId },
    create: { userId },
    update: {},
  });
  return prisma.$transaction(async (tx) => {
    await tx.travelPreference.upsert({
      where: { profileId: p.id },
      create: { profileId: p.id, ...input.travel },
      update: input.travel,
    });
    if (input.hosting) {
      const { hostingStatus, ...host } = input.hosting;
      await tx.profile.update({ where: { id: p.id }, data: { hostingStatus } });
      await tx.hostPreference.upsert({
        where: { profileId: p.id },
        create: { profileId: p.id, ...host },
        update: host,
      });
    }
    await tx.profile.update({
      where: { id: p.id },
      data: {
        availability: input.availability.status,
        availabilityNote: input.availability.note,
        availableFrom: input.availability.startDate
          ? new Date(input.availability.startDate)
          : null,
        availableUntil: input.availability.endDate
          ? new Date(input.availability.endDate)
          : null,
      },
    });
  });
}
