ALTER TYPE "ReviewVisibility" ADD VALUE IF NOT EXISTS 'REMOVED';

CREATE TYPE "ReviewRatingCategory" AS ENUM ('COMMUNICATION', 'HOSPITALITY', 'ACCURACY', 'CLEANLINESS', 'SAFETY', 'LOCATION_EXPERIENCE', 'RESPECTFULNESS', 'HOUSE_RULE_COMPLIANCE');

ALTER TABLE "Profile"
  ADD COLUMN "hostRating" DECIMAL(3,2),
  ADD COLUMN "hostReviewCount" INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN "travelerRating" DECIMAL(3,2),
  ADD COLUMN "travelerReviewCount" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "Listing"
  ADD COLUMN "averageRating" DECIMAL(3,2),
  ADD COLUMN "reviewCount" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "Review" RENAME COLUMN "rating" TO "overallRating";
ALTER TABLE "Review" ALTER COLUMN "bookingId" DROP NOT NULL;
ALTER TABLE "Review"
  ADD COLUMN "tripId" TEXT,
  ADD COLUMN "listingId" TEXT,
  ADD COLUMN "privateFeedback" TEXT,
  ADD COLUMN "recommend" BOOLEAN,
  ADD COLUMN "editedAt" TIMESTAMP(3),
  ADD COLUMN "deletedAt" TIMESTAMP(3);

ALTER TABLE "Report" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE TABLE "ReviewRating" (
  "id" TEXT NOT NULL,
  "reviewId" TEXT NOT NULL,
  "category" "ReviewRatingCategory" NOT NULL,
  "rating" INTEGER NOT NULL,
  CONSTRAINT "ReviewRating_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Review_tripId_reviewerId_type_key" ON "Review"("tripId", "reviewerId", "type");
CREATE INDEX "Review_revieweeId_visibility_createdAt_idx" ON "Review"("revieweeId", "visibility", "createdAt");
CREATE INDEX "Review_reviewerId_createdAt_idx" ON "Review"("reviewerId", "createdAt");
CREATE INDEX "Review_listingId_visibility_createdAt_idx" ON "Review"("listingId", "visibility", "createdAt");
CREATE INDEX "Review_tripId_idx" ON "Review"("tripId");
CREATE UNIQUE INDEX "ReviewRating_reviewId_category_key" ON "ReviewRating"("reviewId", "category");
CREATE INDEX "ReviewRating_category_idx" ON "ReviewRating"("category");

ALTER TABLE "Review" ADD CONSTRAINT "Review_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Review" ADD CONSTRAINT "Review_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ReviewRating" ADD CONSTRAINT "ReviewRating_reviewId_fkey" FOREIGN KEY ("reviewId") REFERENCES "Review"("id") ON DELETE CASCADE ON UPDATE CASCADE;

UPDATE "Profile" p SET "hostRating" = x.avg, "hostReviewCount" = x.count FROM (SELECT "revieweeId", AVG("overallRating")::DECIMAL(3,2) avg, COUNT(*)::INTEGER count FROM "Review" WHERE "type"='TRAVELER_TO_HOST' AND "visibility"='PUBLISHED' GROUP BY "revieweeId") x WHERE p."userId"=x."revieweeId";