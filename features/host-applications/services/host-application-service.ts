import "server-only";
import {
  HostApplicationStatus,
  NotificationType,
  Prisma,
  UserRole,
} from "@/generated/prisma/client";
import { prisma } from "@/lib/database/prisma";
import { serverEnv } from "@/lib/env/server";
import { emitNotificationsSince } from "@/features/notifications/services/notification-service";
import {
  hostApplicationSubmitSchema,
  type HostApplicationDraft,
} from "../schemas/host-application";
import {
  applicationEligibility,
  canEditApplication,
  canReviewApplication,
} from "./policy";

export class HostApplicationError extends Error {
  constructor(
    public code: string,
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

const selectApplication = {
  id: true,
  userId: true,
  status: true,
  motivation: true,
  province: true,
  district: true,
  municipality: true,
  city: true,
  country: true,
  timezone: true,
  accommodationType: true,
  maxGuests: true,
  languagesSpoken: true,
  hostingExperience: true,
  availabilityNotes: true,
  houseRulesAccepted: true,
  safetyAccepted: true,
  communityRulesAccepted: true,
  emergencyContactReady: true,
  identityVerificationStatus: true,
  submittedAt: true,
  reviewedAt: true,
  rejectionReason: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.HostApplicationSelect;

async function eligibleUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      status: true,
      deletedAt: true,
      emailVerified: true,
    },
  });
  const eligibility = applicationEligibility(user);
  if (!eligibility.allowed)
    throw new HostApplicationError(
      eligibility.reason,
      "This account is not eligible to apply",
      eligibility.reason === "UNAUTHENTICATED" ? 401 : 403,
    );
  return user;
}

export const getHostApplication = (userId: string) =>
  prisma.hostApplication.findUnique({
    where: { userId },
    select: selectApplication,
  });

export async function saveHostApplication(
  userId: string,
  data: HostApplicationDraft,
) {
  await eligibleUser(userId);
  const current = await prisma.hostApplication.findUnique({
    where: { userId },
    select: { status: true },
  });
  if (current && !canEditApplication(current.status))
    throw new HostApplicationError(
      "APPLICATION_LOCKED",
      "Submitted applications cannot be edited",
      409,
    );
  return prisma.hostApplication.upsert({
    where: { userId },
    create: { userId, ...data },
    update: {
      ...data,
      status: HostApplicationStatus.DRAFT,
      submittedAt: null,
      reviewedAt: null,
      reviewedById: null,
      rejectionReason: null,
    },
    select: selectApplication,
  });
}

async function approveInTransaction(
  applicationId: string,
  reviewerId: string | null,
) {
  const since = new Date();
  const result = await prisma.$transaction(
    async (tx) => {
      const application = await tx.hostApplication.findUnique({
        where: { id: applicationId },
        include: { user: { include: { profile: true } } },
      });
      if (!application || !canReviewApplication(application.status))
        throw new HostApplicationError(
          "NOT_REVIEWABLE",
          "Application is not awaiting review",
          409,
        );
      if (reviewerId && application.userId === reviewerId)
        throw new HostApplicationError(
          "SELF_REVIEW_FORBIDDEN",
          "You cannot approve your own application",
          403,
        );
      const eligibility = applicationEligibility(application.user);
      if (!eligibility.allowed)
        throw new HostApplicationError(
          eligibility.reason,
          "Applicant is no longer eligible",
          409,
        );
      const approved = await tx.hostApplication.update({
        where: { id: application.id },
        data: {
          status: HostApplicationStatus.APPROVED,
          reviewedAt: new Date(),
          reviewedById: reviewerId,
          rejectionReason: null,
        },
        select: selectApplication,
      });
      await tx.user.update({
        where: { id: application.userId },
        data: { role: UserRole.HOST },
      });
      const profile =
        application.user.profile ??
        (await tx.profile.create({ data: { userId: application.userId } }));
      await tx.hostPreference.upsert({
        where: { profileId: profile.id },
        create: { profileId: profile.id },
        update: {},
      });
      await tx.notification.create({
        data: {
          recipientId: application.userId,
          type: NotificationType.HOST_APPLICATION_APPROVED,
          title: "Host application approved",
          message:
            "Welcome to Atithi hosting. Complete onboarding to create your first listing.",
          relatedEntityId: application.id,
          url: "/host/onboarding",
        },
      });
      await tx.auditLog.create({
        data: {
          actorId: reviewerId,
          action: "HOST_APPLICATION_APPROVED",
          entityType: "HostApplication",
          entityId: application.id,
          metadata: { applicantId: application.userId },
        },
      });
      return approved;
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
  );
  await emitNotificationsSince([result.userId], since);
  return result;
}

export async function submitHostApplication(userId: string) {
  await eligibleUser(userId);
  const current = await prisma.hostApplication.findUnique({
    where: { userId },
  });
  if (!current || !canEditApplication(current.status))
    throw new HostApplicationError(
      "NOT_SUBMITTABLE",
      "Save a valid draft before submitting",
      409,
    );
  const parsed = hostApplicationSubmitSchema.safeParse(current);
  if (!parsed.success)
    throw new HostApplicationError(
      "INCOMPLETE_APPLICATION",
      "Complete every required field and acknowledgement",
      422,
    );
  const since = new Date();
  const submitted = await prisma.$transaction(async (tx) => {
    const application = await tx.hostApplication.update({
      where: { id: current.id },
      data: {
        status: HostApplicationStatus.SUBMITTED,
        submittedAt: new Date(),
        reviewedAt: null,
        reviewedById: null,
        rejectionReason: null,
      },
      select: selectApplication,
    });
    await tx.notification.create({
      data: {
        recipientId: userId,
        type: NotificationType.HOST_APPLICATION_SUBMITTED,
        title: "Host application submitted",
        message: "Your application is ready for review.",
        relatedEntityId: current.id,
        url: "/become-a-host/status",
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: "HOST_APPLICATION_SUBMITTED",
        entityType: "HostApplication",
        entityId: current.id,
      },
    });
    return application;
  });
  await emitNotificationsSince([userId], since);
  if (
    serverEnv.NODE_ENV === "development" &&
    serverEnv.HOST_APPLICATION_AUTO_APPROVE
  )
    return approveInTransaction(submitted.id, null);
  return submitted;
}

export async function withdrawHostApplication(userId: string) {
  const current = await prisma.hostApplication.findUnique({
    where: { userId },
  });
  if (!current || !canReviewApplication(current.status))
    throw new HostApplicationError(
      "NOT_WITHDRAWABLE",
      "Only a submitted application can be withdrawn",
      409,
    );
  const since = new Date();
  const result = await prisma.$transaction(async (tx) => {
    const application = await tx.hostApplication.update({
      where: { id: current.id },
      data: { status: HostApplicationStatus.WITHDRAWN },
      select: selectApplication,
    });
    await tx.notification.create({
      data: {
        recipientId: userId,
        type: NotificationType.HOST_APPLICATION_WITHDRAWN,
        title: "Host application withdrawn",
        message: "Your host application has been withdrawn.",
        relatedEntityId: current.id,
        url: "/become-a-host/status",
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: userId,
        action: "HOST_APPLICATION_WITHDRAWN",
        entityType: "HostApplication",
        entityId: current.id,
      },
    });
    return application;
  });
  await emitNotificationsSince([userId], since);
  return result;
}

export async function approveHostApplication(
  applicationId: string,
  adminId: string,
) {
  return approveInTransaction(applicationId, adminId);
}

export async function rejectHostApplication(
  applicationId: string,
  adminId: string,
  reason: string,
) {
  const since = new Date();
  const result = await prisma.$transaction(async (tx) => {
    const application = await tx.hostApplication.findUnique({
      where: { id: applicationId },
    });
    if (!application || !canReviewApplication(application.status))
      throw new HostApplicationError(
        "NOT_REVIEWABLE",
        "Application is not awaiting review",
        409,
      );
    if (application.userId === adminId)
      throw new HostApplicationError(
        "SELF_REVIEW_FORBIDDEN",
        "You cannot review your own application",
        403,
      );
    const rejected = await tx.hostApplication.update({
      where: { id: applicationId },
      data: {
        status: HostApplicationStatus.REJECTED,
        reviewedAt: new Date(),
        reviewedById: adminId,
        rejectionReason: reason,
      },
      select: selectApplication,
    });
    await tx.notification.create({
      data: {
        recipientId: application.userId,
        type: NotificationType.HOST_APPLICATION_REJECTED,
        title: "Host application update",
        message:
          "Your application was not approved. Review the reason before applying again.",
        relatedEntityId: application.id,
        url: "/become-a-host/status",
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: adminId,
        action: "HOST_APPLICATION_REJECTED",
        entityType: "HostApplication",
        entityId: application.id,
        metadata: { applicantId: application.userId },
      },
    });
    return rejected;
  });
  await emitNotificationsSince([result.userId], since);
  return result;
}
