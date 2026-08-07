ALTER TYPE "NotificationType" ADD VALUE 'STAY_REQUEST_CREATED';
ALTER TYPE "NotificationType" ADD VALUE 'STAY_REQUEST_APPROVED';
ALTER TYPE "NotificationType" ADD VALUE 'STAY_REQUEST_DECLINED';
ALTER TYPE "NotificationType" ADD VALUE 'STAY_REQUEST_CANCELLED';
ALTER TYPE "NotificationType" ADD VALUE 'TRIP_UPCOMING';
ALTER TYPE "NotificationType" ADD VALUE 'TRIP_CANCELLED';
ALTER TYPE "NotificationType" ADD VALUE 'TRIP_COMPLETED';
ALTER TYPE "NotificationType" ADD VALUE 'MESSAGE_RECEIVED';
ALTER TYPE "NotificationType" ADD VALUE 'PROFILE_REMINDER';

ALTER TABLE "Notification"
ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN "relatedEntityType" TEXT,
ADD COLUMN "metadata" JSONB,
ADD COLUMN "expiresAt" TIMESTAMP(3);
ALTER TABLE "Notification" ALTER COLUMN "updatedAt" DROP DEFAULT;

CREATE TABLE "NotificationPreference" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "inAppEnabled" BOOLEAN NOT NULL DEFAULT true,
  "emailEnabled" BOOLEAN NOT NULL DEFAULT true,
  "stayRequestNotifications" BOOLEAN NOT NULL DEFAULT true,
  "messageNotifications" BOOLEAN NOT NULL DEFAULT true,
  "tripNotifications" BOOLEAN NOT NULL DEFAULT true,
  "hostNotifications" BOOLEAN NOT NULL DEFAULT true,
  "reviewNotifications" BOOLEAN NOT NULL DEFAULT true,
  "systemNotifications" BOOLEAN NOT NULL DEFAULT true,
  "emailStayRequests" BOOLEAN NOT NULL DEFAULT true,
  "emailMessages" BOOLEAN NOT NULL DEFAULT false,
  "emailTrips" BOOLEAN NOT NULL DEFAULT true,
  "emailHostUpdates" BOOLEAN NOT NULL DEFAULT true,
  "emailReviewReminders" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "NotificationPreference_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "NotificationPreference_userId_key" ON "NotificationPreference"("userId");
ALTER TABLE "NotificationPreference" ADD CONSTRAINT "NotificationPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
