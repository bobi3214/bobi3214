CREATE TYPE "ListingType" AS ENUM ('FAMILY_HOME', 'HOMESTAY', 'APARTMENT', 'GUEST_ROOM', 'SHARED_ROOM', 'VILLAGE_HOUSE', 'FARM_STAY', 'TREKKING_LODGE', 'ECO_LODGE', 'COMMUNITY_HOMESTAY');
CREATE TYPE "ListingAvailabilityStatus" AS ENUM ('ACCEPTING_GUESTS', 'TEMPORARILY_UNAVAILABLE', 'SEASONAL', 'CLOSED');

ALTER TABLE "Listing" ADD COLUMN "accessibility" TEXT, ADD COLUMN "availabilityStatus" "ListingAvailabilityStatus" NOT NULL DEFAULT 'CLOSED', ADD COLUMN "availableFrom" DATE, ADD COLUMN "availableUntil" DATE, ADD COLUMN "district" TEXT, ADD COLUMN "emergencyNotes" TEXT, ADD COLUMN "familyFriendly" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "fireExtinguisher" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "firstAidAvailable" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "generalArea" TEXT, ADD COLUMN "municipality" TEXT, ADD COLUMN "nearbyAttractionsSummary" TEXT, ADD COLUMN "nearestAirport" TEXT, ADD COLUMN "nearestBusStation" TEXT, ADD COLUMN "pickupAvailable" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "privateHostNotes" TEXT, ADD COLUMN "province" TEXT, ADD COLUMN "publicTransportAvailable" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "slug" TEXT, ADD COLUMN "summary" TEXT, ADD COLUMN "timezone" TEXT NOT NULL DEFAULT 'Asia/Kathmandu', ADD COLUMN "transportationInfo" TEXT, ADD COLUMN "type" "ListingType" NOT NULL DEFAULT 'FAMILY_HOME', ADD COLUMN "walkingInstructions" TEXT, ADD COLUMN "womenFriendly" BOOLEAN NOT NULL DEFAULT false, ALTER COLUMN "country" SET DEFAULT 'Nepal';

UPDATE "Listing" SET "slug" = lower(regexp_replace("title", '[^a-zA-Z0-9]+', '-', 'g')) || '-' || lower("id");
UPDATE "Listing" SET "province" = CASE WHEN "city" = 'Pokhara' THEN 'Gandaki Province' ELSE 'Bagmati Province' END,
"district" = CASE WHEN "city" = 'Pokhara' THEN 'Kaski' ELSE "city" END;
ALTER TABLE "Listing" ALTER COLUMN "slug" SET NOT NULL;

ALTER TABLE "ListingPhoto" ADD COLUMN "isCover" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "storageKey" TEXT;
UPDATE "ListingPhoto" SET "isCover" = true WHERE "sortOrder" = 0;

CREATE TABLE "ListingLanguage" ("listingId" TEXT NOT NULL, "languageId" TEXT NOT NULL, CONSTRAINT "ListingLanguage_pkey" PRIMARY KEY ("listingId", "languageId"));
CREATE TABLE "NearbyAttraction" ("id" TEXT NOT NULL, "listingId" TEXT NOT NULL, "name" TEXT NOT NULL, "type" TEXT NOT NULL, "distance" TEXT, CONSTRAINT "NearbyAttraction_pkey" PRIMARY KEY ("id"));
CREATE INDEX "ListingLanguage_languageId_idx" ON "ListingLanguage"("languageId");
CREATE INDEX "NearbyAttraction_listingId_idx" ON "NearbyAttraction"("listingId");
CREATE UNIQUE INDEX "Listing_slug_key" ON "Listing"("slug");
CREATE INDEX "Listing_province_district_city_idx" ON "Listing"("province", "district", "city");
ALTER TABLE "ListingLanguage" ADD CONSTRAINT "ListingLanguage_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ListingLanguage" ADD CONSTRAINT "ListingLanguage_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "Language"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "NearbyAttraction" ADD CONSTRAINT "NearbyAttraction_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE CASCADE ON UPDATE CASCADE;
