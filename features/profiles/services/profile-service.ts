import "server-only";
import { Prisma, UserRole } from "@/generated/prisma/client";
import {
  getPrivateProfile,
  getPublicProfileRecord,
} from "../repositories/profile-repository";
import { calculateProfileCompletion } from "./completion";
import {
  canSeeVisibility,
  isPublicProfileAvailable,
} from "../permissions/profile";
import { projectPublicProfile } from "./privacy";

export async function privateProfile(userId: string) {
  const user = await getPrivateProfile(userId);
  if (!user) return null;
  const p = user.profile;
  const completion = calculateProfileCompletion({
    ...p,
    profilePhoto: p?.profilePhoto ?? user.image,
    languages: p?.languages,
    interests: p?.interests,
    verifications: user.verifications,
    isHost: user.role === UserRole.HOST || user.role === UserRole.ADMIN,
  });
  return { ...user, completion };
}

export async function publicProfile(
  username: string,
  viewer?: { id: string; role: UserRole } | null,
) {
  const user = await getPublicProfileRecord(username);
  if (
    !user ||
    !isPublicProfileAvailable(user.status, user.deletedAt) ||
    !user.profile?.privacy ||
    !canSeeVisibility(
      user.profile.privacy.discoverability,
      Boolean(viewer),
      viewer?.id === user.id,
      viewer?.role === UserRole.ADMIN,
    )
  )
    return null;
  const p = user.profile;
  const age = p.birthDate
    ? Math.floor((Date.now() - p.birthDate.getTime()) / 31557600000)
    : null;
  return projectPublicProfile(
    {
      id: user.id,
      userId: user.id,
      username: user.username,
      role: user.role,
      avatar: p.profilePhoto ?? user.image,
      coverPhoto: p.coverPhoto,
      displayName: user.name,
      bio: p.bio,
      phone: p.phone,
      country: p.country,
      province: p.province,
      district: p.district,
      city: p.city,
      wardNumber: p.wardNumber,
      generalArea: p.generalArea,
      occupation: p.occupation,
      education: p.education,
      age,
      lastSeenAt: user.lastSeenAt,
      joinedAt: user.createdAt,
      languages: p.languages,
      interests: p.interests,
      socialLinks: p.socialLinks.filter((link) =>
        canSeeVisibility(
          link.visibility,
          Boolean(viewer),
          viewer?.id === user.id,
          viewer?.role === UserRole.ADMIN,
        ),
      ),
      travelPreference: p.travelPreference,
      hostPreference: p.hostPreference,
      availability: {
        status: p.availability,
        note: p.availabilityNote,
        startDate: p.availableFrom,
        endDate: p.availableUntil,
      },
      culturalInterests: {
        culturalExchangeInterest: p.culturalExchangeInterest,
        localCustomsFamiliarity: p.localCustomsFamiliarity,
        festivalParticipation: p.festivalParticipation,
        foodSharingInterest: p.foodSharingInterest,
        villageTourismInterest: p.villageTourismInterest,
        localGuideAvailable: p.localGuideAvailable,
        trekkingRouteFamiliarity: p.trekkingRouteFamiliarity,
        communityVolunteering: p.communityVolunteering,
      },
      trekkingExperience: p.travelPreference?.trekkingExperience,
      verifications: user.verifications,
    },
    p.privacy as unknown as Record<
      string,
      import("@/generated/prisma/enums").ProfileVisibility
    >,
    viewer,
  );
}

export const isUsernameConflict = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError &&
  error.code === "P2002";
