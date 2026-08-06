import "server-only";
import { VerificationStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";

export const profileInclude = {
  languages: {
    include: { language: true },
    orderBy: { language: { name: "asc" as const } },
  },
  interests: {
    include: { interest: true },
    orderBy: { interest: { name: "asc" as const } },
  },
  socialLinks: { orderBy: { platform: "asc" as const } },
  travelPreference: true,
  hostPreference: true,
  privacy: true,
} as const;

export async function getPrivateProfile(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      username: true,
      email: true,
      image: true,
      role: true,
      status: true,
      emailVerified: true,
      lastSeenAt: true,
      createdAt: true,
      deletedAt: true,
      profile: { include: profileInclude },
      verifications: {
        where: { status: VerificationStatus.APPROVED },
        select: { id: true, type: true, reviewedAt: true },
      },
    },
  });
}

export async function getPublicProfileRecord(username: string) {
  return prisma.user.findUnique({
    where: { username },
    select: {
      id: true,
      name: true,
      username: true,
      image: true,
      role: true,
      status: true,
      lastSeenAt: true,
      createdAt: true,
      deletedAt: true,
      profile: { include: profileInclude },
      verifications: {
        where: { status: VerificationStatus.APPROVED },
        select: { type: true },
      },
    },
  });
}

export async function ensureProfile(userId: string) {
  return prisma.profile.upsert({
    where: { userId },
    update: {},
    create: { userId, privacy: { create: {} } },
    include: profileInclude,
  });
}
