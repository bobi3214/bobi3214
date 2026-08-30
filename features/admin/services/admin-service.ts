import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/database/prisma";
import { emitNotificationsSince } from "@/features/notifications/services/notification-service";
import {
  assertNotSelf,
  listingStatusFor,
  reviewVisibilityFor,
  reportStatusFor,
} from "./policy";
const safeUser = {
  id: true,
  name: true,
  email: true,
  image: true,
  username: true,
  role: true,
  status: true,
  emailVerified: true,
  createdAt: true,
  updatedAt: true,
  deletedAt: true,
} as const;
export async function dashboard() {
  const [users, hosts, listings, trips, reports, reviews, verifications] =
    await Promise.all([
      prisma.user.count({ where: { deletedAt: null } }),
      prisma.user.count({ where: { role: "HOST", deletedAt: null } }),
      prisma.listing.count(),
      prisma.trip.count(),
      prisma.report.count({
        where: { status: { in: ["OPEN", "UNDER_REVIEW"] } },
      }),
      prisma.review.count({
        where: { visibility: "PUBLISHED", deletedAt: null },
      }),
      prisma.verification.count({ where: { status: "PENDING" } }),
    ]);
  return { users, hosts, listings, trips, reports, reviews, verifications };
}
export async function collection(kind: string, q?: string, status?: string) {
  const take = 100;
  switch (kind) {
    case "users":
      return prisma.user.findMany({
        where: {
          deletedAt: null,
          ...(status ? { status: status as never } : {}),
          ...(q
            ? {
                OR: [
                  { email: { contains: q, mode: "insensitive" } },
                  { name: { contains: q, mode: "insensitive" } },
                ],
              }
            : {}),
        },
        select: safeUser,
        orderBy: { createdAt: "desc" },
        take,
      });
    case "host-applications":
      return prisma.hostApplication.findMany({
        where: status ? { status: status as never } : {},
        include: {
          user: { select: safeUser },
          reviewedBy: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
        take,
      });
    case "listings":
      return prisma.listing.findMany({
        where: status ? { status: status as never } : {},
        select: {
          id: true,
          title: true,
          slug: true,
          status: true,
          city: true,
          province: true,
          createdAt: true,
          updatedAt: true,
          deletedAt: true,
          host: { select: safeUser },
        },
        orderBy: { createdAt: "desc" },
        take,
      });
    case "reviews":
      return prisma.review.findMany({
        where: status ? { visibility: status as never } : {},
        select: {
          id: true,
          type: true,
          overallRating: true,
          comment: true,
          visibility: true,
          isReported: true,
          createdAt: true,
          reviewer: { select: safeUser },
          reviewee: { select: safeUser },
          listing: { select: { id: true, title: true } },
        },
        orderBy: { createdAt: "desc" },
        take,
      });
    case "reports":
      return prisma.report.findMany({
        where: status ? { status: status as never } : {},
        include: {
          reporter: { select: safeUser },
          assignedAdmin: { select: { id: true, name: true, email: true } },
          targetUser: { select: safeUser },
          targetListing: { select: { id: true, title: true, status: true } },
          targetReview: {
            select: { id: true, comment: true, visibility: true },
          },
          targetMessage: {
            select: { id: true, content: true, createdAt: true },
          },
        },
        orderBy: { createdAt: "desc" },
        take,
      });
    case "trips":
      return prisma.trip.findMany({
        include: {
          traveler: { select: safeUser },
          host: { select: safeUser },
          listing: { select: { id: true, title: true } },
        },
        orderBy: { createdAt: "desc" },
        take,
      });
    case "verifications":
      return prisma.verification.findMany({
        include: {
          user: { select: safeUser },
          reviewedBy: { select: { id: true, name: true, email: true } },
        },
        orderBy: { submittedAt: "desc" },
        take,
      });
    case "audit-log":
      return prisma.auditLog.findMany({
        include: { actor: { select: { id: true, name: true, email: true } } },
        orderBy: { createdAt: "desc" },
        take,
      });
    default:
      throw Object.assign(new Error("Unknown admin collection"), {
        status: 404,
      });
  }
}
export async function detail(kind: string, id: string) {
  const rows = await collection(kind);
  const row = (rows as Array<{ id: string }>).find((x) => x.id === id);
  if (!row) throw Object.assign(new Error("Record not found"), { status: 404 });
  return row;
}
async function recalcReview(reviewId: string, tx: Prisma.TransactionClient) {
  const review = await tx.review.findUnique({
    where: { id: reviewId },
    select: { revieweeId: true, listingId: true, type: true },
  });
  if (!review) return;
  const received = await tx.review.findMany({
    where: {
      revieweeId: review.revieweeId,
      type: review.type,
      visibility: "PUBLISHED",
      deletedAt: null,
      trip: { status: "COMPLETED" },
    },
    select: { overallRating: true },
  });
  const receivedAverage = received.length
    ? received.reduce((sum, item) => sum + item.overallRating, 0) /
      received.length
    : null;
  await tx.profile.updateMany({
    where: { userId: review.revieweeId },
    data:
      review.type === "HOST_TO_TRAVELER"
        ? {
            travelerRating: receivedAverage,
            travelerReviewCount: received.length,
          }
        : { hostRating: receivedAverage, hostReviewCount: received.length },
  });
  if (review.listingId) {
    const listingReviews = await tx.review.findMany({
      where: {
        listingId: review.listingId,
        type: "TRAVELER_TO_HOST",
        visibility: "PUBLISHED",
        deletedAt: null,
        trip: { status: "COMPLETED" },
      },
      select: { overallRating: true },
    });
    const average = listingReviews.length
      ? listingReviews.reduce((sum, item) => sum + item.overallRating, 0) /
        listingReviews.length
      : null;
    await tx.listing.update({
      where: { id: review.listingId },
      data: { averageRating: average, reviewCount: listingReviews.length },
    });
  }
}
export async function moderate(
  kind: string,
  id: string,
  actorId: string,
  input: { action: string; reason: string; internalNote?: string },
) {
  const started = new Date();
  if (kind === "users") {
    assertNotSelf(actorId, id);
    const current = await prisma.user.findUnique({
      where: { id },
      select: { status: true, deletedAt: true },
    });
    if (!current)
      throw Object.assign(new Error("User not found"), { status: 404 });
    const next = input.action === "SUSPEND" ? "SUSPENDED" : "ACTIVE";
    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id },
        data: { status: next, sessionVersion: { increment: 1 } },
      });
      await tx.auditLog.create({
        data: {
          actorId,
          action: `USER_${input.action}`,
          entityType: "User",
          entityId: id,
          reason: input.reason,
          previousValue: { status: current.status },
          newValue: { status: next },
        },
      });
      if (input.internalNote)
        await tx.moderationNote.create({
          data: {
            authorId: actorId,
            entityType: "User",
            entityId: id,
            note: input.internalNote,
          },
        });
      await tx.notification.create({
        data: {
          recipientId: id,
          type: "SYSTEM",
          title: "Account status updated",
          message: `Your account is now ${next.toLowerCase()}.`,
          relatedEntityType: "User",
          relatedEntityId: id,
        },
      });
    });
    await emitNotificationsSince([id], started);
    return { status: next };
  }
  if (kind === "listings") {
    const current = await prisma.listing.findUnique({
      where: { id },
      select: { status: true, hostId: true },
    });
    if (!current)
      throw Object.assign(new Error("Listing not found"), { status: 404 });
    const next =
      listingStatusFor[input.action as keyof typeof listingStatusFor];
    if (!next) throw new Error("Invalid action");
    await prisma.$transaction(async (tx) => {
      await tx.listing.update({
        where: { id },
        data: {
          status: next,
          ...(input.action === "REMOVE"
            ? { deletedAt: new Date() }
            : { deletedAt: null }),
        },
      });
      await tx.auditLog.create({
        data: {
          actorId,
          action: `LISTING_${input.action}`,
          entityType: "Listing",
          entityId: id,
          reason: input.reason,
          previousValue: { status: current.status },
          newValue: { status: next },
        },
      });
      if (input.internalNote)
        await tx.moderationNote.create({
          data: {
            authorId: actorId,
            entityType: "Listing",
            entityId: id,
            note: input.internalNote,
          },
        });
      await tx.notification.create({
        data: {
          recipientId: current.hostId,
          type: "SYSTEM",
          title: "Listing moderation update",
          message: `Your listing status is now ${next.toLowerCase().replaceAll("_", " ")}.`,
          url: `/listings/${id}`,
          relatedEntityType: "Listing",
          relatedEntityId: id,
        },
      });
    });
    await emitNotificationsSince([current.hostId], started);
    return { status: next };
  }
  if (kind === "reviews") {
    const current = await prisma.review.findUnique({
      where: { id },
      select: { visibility: true, reviewerId: true },
    });
    if (!current)
      throw Object.assign(new Error("Review not found"), { status: 404 });
    const next =
      reviewVisibilityFor[input.action as keyof typeof reviewVisibilityFor];
    if (!next) throw new Error("Invalid action");
    await prisma.$transaction(async (tx) => {
      await tx.review.update({
        where: { id },
        data: {
          visibility: next,
          ...(input.action === "REMOVE"
            ? { deletedAt: new Date() }
            : { deletedAt: null }),
        },
      });
      await recalcReview(id, tx);
      await tx.auditLog.create({
        data: {
          actorId,
          action: `REVIEW_${input.action}`,
          entityType: "Review",
          entityId: id,
          reason: input.reason,
          previousValue: { visibility: current.visibility },
          newValue: { visibility: next },
        },
      });
      if (input.internalNote)
        await tx.moderationNote.create({
          data: {
            authorId: actorId,
            entityType: "Review",
            entityId: id,
            note: input.internalNote,
          },
        });
      await tx.notification.create({
        data: {
          recipientId: current.reviewerId,
          type: "SYSTEM",
          title: "Review moderation update",
          message: `Your review is now ${next.toLowerCase().replaceAll("_", " ")}.`,
          relatedEntityType: "Review",
          relatedEntityId: id,
        },
      });
    });
    await emitNotificationsSince([current.reviewerId], started);
    return { status: next };
  }
  if (kind === "reports") {
    const next = reportStatusFor[input.action as keyof typeof reportStatusFor];
    if (!next) throw new Error("Invalid action");
    const current = await prisma.report.findUnique({
      where: { id },
      select: { status: true, reporterId: true },
    });
    if (!current)
      throw Object.assign(new Error("Report not found"), { status: 404 });
    await prisma.$transaction(async (tx) => {
      await tx.report.update({
        where: { id },
        data: {
          status: next,
          assignedAdminId: actorId,
          resolvedById:
            next === "RESOLVED" || next === "DISMISSED" ? actorId : null,
          resolutionNotes: input.reason,
          resolvedAt:
            next === "RESOLVED" || next === "DISMISSED" ? new Date() : null,
        },
      });
      await tx.auditLog.create({
        data: {
          actorId,
          action: `REPORT_${input.action}`,
          entityType: "Report",
          entityId: id,
          reason: input.reason,
          previousValue: { status: current.status },
          newValue: { status: next },
        },
      });
      if (input.internalNote)
        await tx.moderationNote.create({
          data: {
            authorId: actorId,
            entityType: "Report",
            entityId: id,
            note: input.internalNote,
          },
        });
      await tx.notification.create({
        data: {
          recipientId: current.reporterId,
          type: "SYSTEM",
          title: "Report status updated",
          message: `Your report is now ${next.toLowerCase().replaceAll("_", " ")}.`,
          relatedEntityType: "Report",
          relatedEntityId: id,
        },
      });
    });
    await emitNotificationsSince([current.reporterId], started);
    return { status: next };
  }
  if (kind === "verifications") {
    const current = await prisma.verification.findUnique({
      where: { id },
      select: { status: true, userId: true },
    });
    if (!current)
      throw Object.assign(new Error("Verification not found"), { status: 404 });
    const next = input.action === "APPROVE" ? "APPROVED" : "REJECTED";
    await prisma.$transaction(async (tx) => {
      await tx.verification.update({
        where: { id },
        data: {
          status: next,
          reviewedById: actorId,
          reviewNotes: input.reason,
          reviewedAt: new Date(),
        },
      });
      await tx.auditLog.create({
        data: {
          actorId,
          action: `VERIFICATION_${input.action}`,
          entityType: "Verification",
          entityId: id,
          reason: input.reason,
          previousValue: { status: current.status },
          newValue: { status: next },
        },
      });
      await tx.notification.create({
        data: {
          recipientId: current.userId,
          type: "VERIFICATION_UPDATE",
          title: "Verification updated",
          message: `Your verification is now ${next.toLowerCase()}.`,
          relatedEntityType: "Verification",
          relatedEntityId: id,
        },
      });
    });
    await emitNotificationsSince([current.userId], started);
    return { status: next };
  }
  throw Object.assign(new Error("Unsupported moderation target"), {
    status: 404,
  });
}
export async function analytics(days = 30) {
  const from = new Date(Date.now() - days * 86400000);
  const [users, listings, trips, reviews, reports, applications] =
    await Promise.all([
      prisma.user.count({
        where: { createdAt: { gte: from }, deletedAt: null },
      }),
      prisma.listing.count({ where: { createdAt: { gte: from } } }),
      prisma.trip.count({ where: { createdAt: { gte: from } } }),
      prisma.review.count({ where: { createdAt: { gte: from } } }),
      prisma.report.count({ where: { createdAt: { gte: from } } }),
      prisma.hostApplication.count({ where: { createdAt: { gte: from } } }),
    ]);
  return { from, days, users, listings, trips, reviews, reports, applications };
}
