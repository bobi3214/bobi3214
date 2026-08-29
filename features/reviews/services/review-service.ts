import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import {
  NotificationType,
  ReviewType,
  ReviewVisibility,
  TripStatus,
} from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";
import { createNotification } from "@/features/notifications/services/notification-service";
import type { ReviewBody, ReviewUpdate } from "../schemas/review";
import { canEditReview, categoriesFor, reviewIdentity } from "./review-policy";

export class ReviewError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
const publicReviewSelect = {
  id: true,
  overallRating: true,
  comment: true,
  recommend: true,
  type: true,
  visibility: true,
  editedAt: true,
  createdAt: true,
  reviewer: {
    select: {
      name: true,
      username: true,
      image: true,
      profile: { select: { profilePhoto: true } },
    },
  },
  reviewee: { select: { name: true, username: true } },
  listing: { select: { title: true, slug: true } },
  ratings: {
    select: { category: true, rating: true },
    orderBy: { category: "asc" as const },
  },
} satisfies Prisma.ReviewSelect;

async function recalculate(
  tx: Prisma.TransactionClient,
  listingId: string | null,
  revieweeId: string,
  type: ReviewType,
) {
  const where = {
    revieweeId,
    type,
    visibility: ReviewVisibility.PUBLISHED,
    deletedAt: null,
    trip: { is: { status: TripStatus.COMPLETED } },
  };
  const userStats = await tx.review.aggregate({
    where,
    _avg: { overallRating: true },
    _count: { _all: true },
  });
  await tx.profile.updateMany({
    where: { userId: revieweeId },
    data:
      type === ReviewType.TRAVELER_TO_HOST
        ? {
            hostRating: userStats._avg.overallRating,
            hostReviewCount: userStats._count._all,
          }
        : {
            travelerRating: userStats._avg.overallRating,
            travelerReviewCount: userStats._count._all,
          },
  });
  if (listingId) {
    const listingStats = await tx.review.aggregate({
      where: {
        listingId,
        visibility: ReviewVisibility.PUBLISHED,
        deletedAt: null,
        trip: { is: { status: TripStatus.COMPLETED } },
      },
      _avg: { overallRating: true },
      _count: { _all: true },
    });
    await tx.listing.update({
      where: { id: listingId },
      data: {
        averageRating: listingStats._avg.overallRating,
        reviewCount: listingStats._count._all,
      },
    });
  }
}
function validateCategories(type: ReviewType, ratings: ReviewBody["ratings"]) {
  const expected = new Set(categoriesFor(type));
  const actual = new Set(ratings.map((r) => r.category));
  if (
    actual.size !== ratings.length ||
    actual.size !== expected.size ||
    [...actual].some((x) => !expected.has(x))
  )
    throw new ReviewError(
      "INVALID_CATEGORIES",
      "Submit every rating category shown for this review type",
      422,
    );
}
export async function getReviewEligibility(tripId: string, userId: string) {
  const trip = await prisma.trip.findUnique({
    where: { id: tripId },
    select: {
      id: true,
      status: true,
      travelerId: true,
      hostId: true,
      listingId: true,
      reviews: { where: { reviewerId: userId }, select: { id: true } },
    },
  });
  if (!trip) throw new ReviewError("NOT_FOUND", "Trip not found", 404);
  const identity = reviewIdentity(trip, userId);
  if (!identity)
    throw new ReviewError("FORBIDDEN", "This trip does not belong to you", 403);
  const eligible =
    trip.status === TripStatus.COMPLETED && trip.reviews.length === 0;
  return {
    eligible,
    reason:
      trip.status !== TripStatus.COMPLETED
        ? "TRIP_NOT_COMPLETED"
        : trip.reviews.length
          ? "ALREADY_REVIEWED"
          : null,
    type: identity.type,
    categories: categoriesFor(identity.type),
  };
}
export async function createReview(userId: string, input: ReviewBody) {
  const trip = await prisma.trip.findUnique({
    where: { id: input.tripId },
    select: {
      id: true,
      status: true,
      travelerId: true,
      hostId: true,
      listingId: true,
    },
  });
  if (!trip) throw new ReviewError("NOT_FOUND", "Trip not found", 404);
  const identity = reviewIdentity(trip, userId);
  if (!identity)
    throw new ReviewError("FORBIDDEN", "This trip does not belong to you", 403);
  if (trip.status !== TripStatus.COMPLETED)
    throw new ReviewError(
      "TRIP_NOT_COMPLETED",
      "Reviews are available only after a completed stay",
      409,
    );
  validateCategories(identity.type, input.ratings);
  try {
    const review = await prisma.$transaction(async (tx) => {
      const created = await tx.review.create({
        data: {
          tripId: trip.id,
          listingId: trip.listingId,
          reviewerId: userId,
          revieweeId: identity.revieweeId,
          type: identity.type,
          overallRating: input.overallRating,
          comment: input.comment,
          privateFeedback: input.privateFeedback,
          recommend: input.recommend,
          ratings: { create: input.ratings },
        },
        select: publicReviewSelect,
      });
      await recalculate(tx, trip.listingId, identity.revieweeId, identity.type);
      return created;
    });
    await createNotification({
      recipientId: identity.revieweeId,
      type: NotificationType.REVIEW_RECEIVED,
      title: "You received a new review",
      message: "A verified stay review was added to your Atithi profile.",
      actionUrl: `/reviews/${review.id}`,
      relatedEntityType: "Review",
      relatedEntityId: review.id,
      tripId: trip.id,
    });
    return review;
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "P2002"
    )
      throw new ReviewError(
        "ALREADY_REVIEWED",
        "You already reviewed this stay",
        409,
      );
    throw error;
  }
}
export async function getReview(id: string) {
  return prisma.review.findFirst({
    where: {
      id,
      visibility: ReviewVisibility.PUBLISHED,
      deletedAt: null,
      trip: { is: { status: TripStatus.COMPLETED } },
    },
    select: publicReviewSelect,
  });
}
export async function updateReview(
  id: string,
  userId: string,
  input: ReviewUpdate,
) {
  const existing = await prisma.review.findFirst({
    where: { id, reviewerId: userId, deletedAt: null },
    select: {
      id: true,
      type: true,
      createdAt: true,
      listingId: true,
      revieweeId: true,
    },
  });
  if (!existing) throw new ReviewError("NOT_FOUND", "Review not found", 404);
  if (!canEditReview(existing.createdAt))
    throw new ReviewError(
      "EDIT_WINDOW_CLOSED",
      "Reviews can be edited for 48 hours",
      409,
    );
  validateCategories(existing.type, input.ratings);
  return prisma.$transaction(async (tx) => {
    const review = await tx.review.update({
      where: { id },
      data: {
        overallRating: input.overallRating,
        comment: input.comment,
        privateFeedback: input.privateFeedback,
        recommend: input.recommend,
        editedAt: new Date(),
        ratings: { deleteMany: {}, create: input.ratings },
      },
      select: publicReviewSelect,
    });
    await recalculate(
      tx,
      existing.listingId,
      existing.revieweeId,
      existing.type,
    );
    return review;
  });
}
export async function deleteReview(id: string, userId: string) {
  const existing = await prisma.review.findFirst({
    where: { id, reviewerId: userId, deletedAt: null },
    select: { id: true, type: true, listingId: true, revieweeId: true },
  });
  if (!existing) throw new ReviewError("NOT_FOUND", "Review not found", 404);
  await prisma.$transaction(async (tx) => {
    await tx.review.update({
      where: { id },
      data: { deletedAt: new Date(), visibility: ReviewVisibility.REMOVED },
    });
    await recalculate(
      tx,
      existing.listingId,
      existing.revieweeId,
      existing.type,
    );
  });
}
export async function listUserReviews(
  userId: string,
  input: { page: number; pageSize: number; rating?: number; sort: string },
) {
  const where = {
    revieweeId: userId,
    visibility: ReviewVisibility.PUBLISHED,
    deletedAt: null,
    trip: { is: { status: TripStatus.COMPLETED } },
    ...(input.rating ? { overallRating: input.rating } : {}),
  };
  const orderBy =
    input.sort === "oldest"
      ? { createdAt: "asc" as const }
      : input.sort === "highest"
        ? { overallRating: "desc" as const }
        : input.sort === "lowest"
          ? { overallRating: "asc" as const }
          : { createdAt: "desc" as const };
  const [items, total, stats] = await prisma.$transaction([
    prisma.review.findMany({
      where,
      select: publicReviewSelect,
      orderBy,
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
    }),
    prisma.review.count({ where }),
    prisma.review.aggregate({ where, _avg: { overallRating: true } }),
  ]);
  return {
    items,
    summary: { average: stats._avg.overallRating, count: total },
    pagination: { ...input, total, pages: Math.ceil(total / input.pageSize) },
  };
}
export async function listListingReviews(
  listingId: string,
  input: { page: number; pageSize: number; rating?: number; sort: string },
) {
  const listing = await prisma.listing.findFirst({
    where: {
      OR: [{ id: listingId }, { slug: listingId }],
      status: "PUBLISHED",
      deletedAt: null,
    },
    select: { id: true },
  });
  if (!listing) throw new ReviewError("NOT_FOUND", "Listing not found", 404);
  const where = {
    listingId: listing.id,
    visibility: ReviewVisibility.PUBLISHED,
    deletedAt: null,
    trip: { is: { status: TripStatus.COMPLETED } },
    ...(input.rating ? { overallRating: input.rating } : {}),
  };
  const [items, total, stats] = await prisma.$transaction([
    prisma.review.findMany({
      where,
      select: publicReviewSelect,
      orderBy: { createdAt: "desc" },
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
    }),
    prisma.review.count({ where }),
    prisma.review.aggregate({ where, _avg: { overallRating: true } }),
  ]);
  return {
    items,
    summary: { average: stats._avg.overallRating, count: total },
    pagination: { ...input, total, pages: Math.ceil(total / input.pageSize) },
  };
}
export async function listMyReviews(userId: string) {
  return prisma.review.findMany({
    where: {
      OR: [{ reviewerId: userId }, { revieweeId: userId }],
      deletedAt: null,
      trip: { is: { status: TripStatus.COMPLETED } },
    },
    select: { ...publicReviewSelect, reviewerId: true, revieweeId: true },
    orderBy: { createdAt: "desc" },
  });
}
