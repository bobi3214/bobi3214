import "server-only";
import { ReportStatus, ReportType } from "@/generated/prisma/enums";
import { prisma } from "@/lib/database/prisma";

export class ReportError extends Error {
  constructor(
    public code: string,
    message: string,
    public status: number,
  ) {
    super(message);
  }
}
const targetField = {
  USER: "targetUserId",
  LISTING: "targetListingId",
  MESSAGE: "targetMessageId",
  REVIEW: "targetReviewId",
} as const;

async function validateTarget(
  reporterId: string,
  type: ReportType,
  targetId: string,
) {
  if (type === ReportType.USER) {
    if (targetId === reporterId)
      throw new ReportError(
        "INVALID_TARGET",
        "You cannot report yourself",
        409,
      );
    return prisma.user.findUnique({
      where: { id: targetId },
      select: { id: true },
    });
  }
  if (type === ReportType.LISTING)
    return prisma.listing.findUnique({
      where: { id: targetId },
      select: { id: true },
    });
  if (type === ReportType.MESSAGE) {
    const message = await prisma.message.findUnique({
      where: { id: targetId },
      select: {
        conversation: {
          select: {
            participants: {
              where: { userId: reporterId },
              select: { userId: true },
            },
          },
        },
      },
    });
    if (message && message.conversation.participants.length === 0)
      throw new ReportError("FORBIDDEN", "You cannot report this message", 403);
    return message;
  }
  const review = await prisma.review.findFirst({
    where: { id: targetId, deletedAt: null },
    select: { id: true, reviewerId: true },
  });
  if (review?.reviewerId === reporterId)
    throw new ReportError(
      "INVALID_TARGET",
      "You cannot report your own review",
      409,
    );
  return review;
}
export async function createReport(
  reporterId: string,
  input: {
    type: ReportType;
    targetId: string;
    reason: string;
    details?: string | null;
  },
) {
  const since = new Date(Date.now() - 60 * 60 * 1000);
  if (
    (await prisma.report.count({
      where: { reporterId, createdAt: { gte: since } },
    })) >= 10
  )
    throw new ReportError(
      "RATE_LIMITED",
      "Too many reports. Please try again later.",
      429,
    );
  if (!(await validateTarget(reporterId, input.type, input.targetId)))
    throw new ReportError("NOT_FOUND", "Report target not found", 404);
  const field = targetField[input.type];
  const targetWhere = { [field]: input.targetId };
  const duplicate = await prisma.report.findFirst({
    where: {
      reporterId,
      type: input.type,
      reason: input.reason,
      status: { in: [ReportStatus.OPEN, ReportStatus.UNDER_REVIEW] },
      ...targetWhere,
    },
    select: { id: true },
  });
  if (duplicate)
    throw new ReportError(
      "DUPLICATE_REPORT",
      "You already have an open report for this item",
      409,
    );
  return prisma.report.create({
    data: {
      reporterId,
      type: input.type,
      reason: input.reason,
      details: input.details,
      ...targetWhere,
    },
    select: {
      id: true,
      type: true,
      reason: true,
      status: true,
      createdAt: true,
    },
  });
}
export async function listMyReports(
  reporterId: string,
  input: { page: number; pageSize: number },
) {
  const where = { reporterId };
  const [items, total] = await prisma.$transaction([
    prisma.report.findMany({
      where,
      select: {
        id: true,
        type: true,
        reason: true,
        details: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        resolvedAt: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (input.page - 1) * input.pageSize,
      take: input.pageSize,
    }),
    prisma.report.count({ where }),
  ]);
  return {
    items,
    pagination: { ...input, total, pages: Math.ceil(total / input.pageSize) },
  };
}
