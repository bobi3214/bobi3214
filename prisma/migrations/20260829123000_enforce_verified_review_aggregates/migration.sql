DROP INDEX IF EXISTS "Review_revieweeId_createdAt_idx";
DROP INDEX IF EXISTS "Review_reviewerId_idx";

UPDATE "Profile" SET "hostRating" = NULL, "hostReviewCount" = 0, "travelerRating" = NULL, "travelerReviewCount" = 0;
UPDATE "Profile" p SET "hostRating" = x.avg, "hostReviewCount" = x.count FROM (
  SELECT r."revieweeId", AVG(r."overallRating")::DECIMAL(3,2) avg, COUNT(*)::INTEGER count
  FROM "Review" r JOIN "Trip" t ON t."id" = r."tripId"
  WHERE r."type" = 'TRAVELER_TO_HOST' AND r."visibility" = 'PUBLISHED' AND r."deletedAt" IS NULL AND t."status" = 'COMPLETED'
  GROUP BY r."revieweeId"
) x WHERE p."userId" = x."revieweeId";
UPDATE "Profile" p SET "travelerRating" = x.avg, "travelerReviewCount" = x.count FROM (
  SELECT r."revieweeId", AVG(r."overallRating")::DECIMAL(3,2) avg, COUNT(*)::INTEGER count
  FROM "Review" r JOIN "Trip" t ON t."id" = r."tripId"
  WHERE r."type" = 'HOST_TO_TRAVELER' AND r."visibility" = 'PUBLISHED' AND r."deletedAt" IS NULL AND t."status" = 'COMPLETED'
  GROUP BY r."revieweeId"
) x WHERE p."userId" = x."revieweeId";

UPDATE "Listing" SET "averageRating" = NULL, "reviewCount" = 0;
UPDATE "Listing" l SET "averageRating" = x.avg, "reviewCount" = x.count FROM (
  SELECT r."listingId", AVG(r."overallRating")::DECIMAL(3,2) avg, COUNT(*)::INTEGER count
  FROM "Review" r JOIN "Trip" t ON t."id" = r."tripId"
  WHERE r."visibility" = 'PUBLISHED' AND r."deletedAt" IS NULL AND t."status" = 'COMPLETED'
  GROUP BY r."listingId"
) x WHERE l."id" = x."listingId";