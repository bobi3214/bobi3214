import "server-only";
import { prisma } from "@/lib/database/prisma";
import { summarizeReviews } from "../algorithms/sentiment";
export async function listingReviewSummary(slug: string) {
  const listing = await prisma.listing.findFirst({
    where: { slug, status: "PUBLISHED", deletedAt: null },
    select: { id: true },
  });
  if (!listing) return null;
  const reviews = await prisma.review.findMany({
    where: {
      listingId: listing.id,
      visibility: "PUBLISHED",
      deletedAt: null,
      trip: { status: "COMPLETED" },
    },
    take: 100,
    orderBy: { createdAt: "desc" },
    select: { overallRating: true, comment: true },
  });
  return summarizeReviews(reviews);
}
export async function hostReviewSummary(username: string) {
  const user = await prisma.user.findFirst({
    where: { username, status: "ACTIVE", deletedAt: null },
    select: { id: true },
  });
  if (!user) return null;
  const reviews = await prisma.review.findMany({
    where: {
      revieweeId: user.id,
      visibility: "PUBLISHED",
      deletedAt: null,
      trip: { status: "COMPLETED" },
    },
    take: 100,
    orderBy: { createdAt: "desc" },
    select: { overallRating: true, comment: true },
  });
  return summarizeReviews(reviews);
}
