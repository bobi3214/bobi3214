import "server-only";
import { TripStatus } from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";

export async function getTrustSummary(username: string) {
  const user = await prisma.user.findFirst({
    where: { username, status: "ACTIVE", deletedAt: null },
    select: {
      id: true,
      createdAt: true,
      emailVerified: true,
      hostApplication: { select: { status: true } },
      verifications: { where: { status: "APPROVED" }, select: { type: true } },
      _count: {
        select: {
          travelerTrips: { where: { status: "COMPLETED" } },
          hostedTrips: { where: { status: "COMPLETED" } },
        },
      },
    },
  });
  if (!user) return null;
  const reviewGroups = await prisma.review.groupBy({
    by: ["type"],
    where: {
      revieweeId: user.id,
      visibility: "PUBLISHED",
      deletedAt: null,
      trip: { status: TripStatus.COMPLETED },
    },
    _avg: { overallRating: true },
    _count: { _all: true },
  });
  const host = reviewGroups.find((group) => group.type === "TRAVELER_TO_HOST");
  const traveler = reviewGroups.find(
    (group) => group.type === "HOST_TO_TRAVELER",
  );
  return {
    memberSince: user.createdAt,
    emailVerified: Boolean(user.emailVerified),
    verificationTypes: user.verifications.map(
      (verification) => verification.type,
    ),
    approvedHost: user.hostApplication?.status === "APPROVED",
    completedTrips: user._count.travelerTrips + user._count.hostedTrips,
    hostRating: host?._avg.overallRating ?? null,
    hostReviewCount: host?._count._all ?? 0,
    travelerRating: traveler?._avg.overallRating ?? null,
    travelerReviewCount: traveler?._count._all ?? 0,
  };
}
