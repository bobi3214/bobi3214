-- CreateEnum
CREATE TYPE "HostApplicationStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'UNDER_REVIEW', 'APPROVED', 'REJECTED', 'WITHDRAWN');

-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'HOST_APPLICATION_SUBMITTED';
ALTER TYPE "NotificationType" ADD VALUE 'HOST_APPLICATION_APPROVED';
ALTER TYPE "NotificationType" ADD VALUE 'HOST_APPLICATION_REJECTED';
ALTER TYPE "NotificationType" ADD VALUE 'HOST_APPLICATION_WITHDRAWN';

-- CreateTable
CREATE TABLE "HostApplication" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "status" "HostApplicationStatus" NOT NULL DEFAULT 'DRAFT',
    "motivation" TEXT,
    "province" TEXT,
    "district" TEXT,
    "municipality" TEXT,
    "city" TEXT,
    "country" TEXT NOT NULL DEFAULT 'Nepal',
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kathmandu',
    "accommodationType" "ListingType",
    "maxGuests" INTEGER,
    "languagesSpoken" TEXT[],
    "hostingExperience" TEXT,
    "availabilityNotes" TEXT,
    "houseRulesAccepted" BOOLEAN NOT NULL DEFAULT false,
    "safetyAccepted" BOOLEAN NOT NULL DEFAULT false,
    "communityRulesAccepted" BOOLEAN NOT NULL DEFAULT false,
    "emergencyContactReady" BOOLEAN NOT NULL DEFAULT false,
    "identityVerificationStatus" TEXT,
    "submittedAt" TIMESTAMP(3),
    "reviewedAt" TIMESTAMP(3),
    "reviewedById" TEXT,
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "HostApplication_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "HostApplication_userId_key" ON "HostApplication"("userId");
CREATE INDEX "HostApplication_userId_idx" ON "HostApplication"("userId");
CREATE INDEX "HostApplication_status_idx" ON "HostApplication"("status");
CREATE INDEX "HostApplication_submittedAt_idx" ON "HostApplication"("submittedAt");

ALTER TABLE "HostApplication" ADD CONSTRAINT "HostApplication_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "HostApplication" ADD CONSTRAINT "HostApplication_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
