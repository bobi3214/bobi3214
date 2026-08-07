-- CreateEnum
CREATE TYPE "StayRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'DECLINED', 'CANCELLED_BY_TRAVELER', 'CANCELLED_BY_HOST', 'COMPLETED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "TripStatus" AS ENUM ('UPCOMING', 'ACTIVE', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TripPurpose" AS ENUM ('TREKKING', 'CULTURAL_EXCHANGE', 'VOLUNTEERING', 'BACKPACKING', 'FESTIVAL_VISIT', 'STUDY', 'RESEARCH', 'PHOTOGRAPHY', 'BUSINESS_TRAVEL', 'FAMILY_VISIT');

-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "NotificationType" ADD VALUE 'TRIP_REMINDER';
ALTER TYPE "NotificationType" ADD VALUE 'REVIEW_REMINDER';

-- AlterTable
ALTER TABLE "Notification" ADD COLUMN     "stayRequestId" TEXT,
ADD COLUMN     "tripId" TEXT;

-- CreateTable
CREATE TABLE "StayRequest" (
    "id" TEXT NOT NULL,
    "listingId" TEXT NOT NULL,
    "travelerId" TEXT NOT NULL,
    "hostId" TEXT NOT NULL,
    "arrivalDate" DATE NOT NULL,
    "departureDate" DATE NOT NULL,
    "guestCount" INTEGER NOT NULL,
    "introduction" TEXT NOT NULL,
    "purpose" "TripPurpose" NOT NULL,
    "expectedArrivalTime" TEXT,
    "travelerNotes" TEXT,
    "hostQuestion" TEXT,
    "travelerResponse" TEXT,
    "cancellationReason" TEXT,
    "status" "StayRequestStatus" NOT NULL DEFAULT 'PENDING',
    "decidedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StayRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StayRequestHistory" (
    "id" TEXT NOT NULL,
    "stayRequestId" TEXT NOT NULL,
    "fromStatus" "StayRequestStatus",
    "toStatus" "StayRequestStatus" NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StayRequestHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Trip" (
    "id" TEXT NOT NULL,
    "stayRequestId" TEXT NOT NULL,
    "listingId" TEXT NOT NULL,
    "travelerId" TEXT NOT NULL,
    "hostId" TEXT NOT NULL,
    "arrivalDate" DATE NOT NULL,
    "departureDate" DATE NOT NULL,
    "guestCount" INTEGER NOT NULL,
    "purpose" "TripPurpose" NOT NULL,
    "status" "TripStatus" NOT NULL DEFAULT 'UPCOMING',
    "cancellationReason" TEXT,
    "approvedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Trip_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripGuest" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "userId" TEXT,
    "name" TEXT NOT NULL,
    "ageGroup" TEXT,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TripGuest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TripStatusHistory" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "fromStatus" "TripStatus",
    "toStatus" "TripStatus" NOT NULL,
    "actorId" TEXT NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TripStatusHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StayRequest_travelerId_status_createdAt_idx" ON "StayRequest"("travelerId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "StayRequest_hostId_status_createdAt_idx" ON "StayRequest"("hostId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "StayRequest_listingId_arrivalDate_departureDate_idx" ON "StayRequest"("listingId", "arrivalDate", "departureDate");

-- CreateIndex
CREATE INDEX "StayRequest_status_arrivalDate_idx" ON "StayRequest"("status", "arrivalDate");

-- CreateIndex
CREATE INDEX "StayRequestHistory_stayRequestId_createdAt_idx" ON "StayRequestHistory"("stayRequestId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Trip_stayRequestId_key" ON "Trip"("stayRequestId");

-- CreateIndex
CREATE INDEX "Trip_travelerId_status_arrivalDate_idx" ON "Trip"("travelerId", "status", "arrivalDate");

-- CreateIndex
CREATE INDEX "Trip_hostId_status_arrivalDate_idx" ON "Trip"("hostId", "status", "arrivalDate");

-- CreateIndex
CREATE INDEX "Trip_listingId_arrivalDate_departureDate_idx" ON "Trip"("listingId", "arrivalDate", "departureDate");

-- CreateIndex
CREATE INDEX "TripGuest_tripId_idx" ON "TripGuest"("tripId");

-- CreateIndex
CREATE INDEX "TripGuest_userId_idx" ON "TripGuest"("userId");

-- CreateIndex
CREATE INDEX "TripStatusHistory_tripId_createdAt_idx" ON "TripStatusHistory"("tripId", "createdAt");

-- CreateIndex
CREATE INDEX "Notification_stayRequestId_idx" ON "Notification"("stayRequestId");

-- CreateIndex
CREATE INDEX "Notification_tripId_idx" ON "Notification"("tripId");

-- AddForeignKey
ALTER TABLE "StayRequest" ADD CONSTRAINT "StayRequest_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StayRequest" ADD CONSTRAINT "StayRequest_travelerId_fkey" FOREIGN KEY ("travelerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StayRequest" ADD CONSTRAINT "StayRequest_hostId_fkey" FOREIGN KEY ("hostId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StayRequestHistory" ADD CONSTRAINT "StayRequestHistory_stayRequestId_fkey" FOREIGN KEY ("stayRequestId") REFERENCES "StayRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_stayRequestId_fkey" FOREIGN KEY ("stayRequestId") REFERENCES "StayRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_travelerId_fkey" FOREIGN KEY ("travelerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Trip" ADD CONSTRAINT "Trip_hostId_fkey" FOREIGN KEY ("hostId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripGuest" ADD CONSTRAINT "TripGuest_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripGuest" ADD CONSTRAINT "TripGuest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TripStatusHistory" ADD CONSTRAINT "TripStatusHistory_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_stayRequestId_fkey" FOREIGN KEY ("stayRequestId") REFERENCES "StayRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;
