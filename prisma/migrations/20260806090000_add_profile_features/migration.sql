CREATE TYPE "ProfileVisibility" AS ENUM ('PUBLIC', 'MEMBERS_ONLY', 'PRIVATE');
CREATE TYPE "LanguageProficiency" AS ENUM ('BASIC', 'CONVERSATIONAL', 'FLUENT', 'NATIVE');
CREATE TYPE "ProfileAvailability" AS ENUM ('AVAILABLE', 'MAYBE', 'NOT_AVAILABLE', 'TRAVELING');

ALTER TABLE "HostPreference" ADD COLUMN "accessibilityDetails" TEXT, ADD COLUMN "drinkingRules" TEXT, ADD COLUMN "guestGenderPreference" TEXT, ADD COLUMN "houseRules" TEXT, ADD COLUMN "minimumNoticeDays" INTEGER, ADD COLUMN "notes" TEXT, ADD COLUMN "petRules" TEXT, ADD COLUMN "preferredGuestCount" INTEGER;
ALTER TABLE "Profile" ADD COLUMN "availability" "ProfileAvailability" NOT NULL DEFAULT 'NOT_AVAILABLE', ADD COLUMN "availableFrom" DATE, ADD COLUMN "availableUntil" DATE, ADD COLUMN "timezone" TEXT, ADD COLUMN "website" TEXT;
ALTER TABLE "SocialLink" ADD COLUMN "visibility" "ProfileVisibility" NOT NULL DEFAULT 'PUBLIC';
ALTER TABLE "TravelPreference" ADD COLUMN "communicationStyle" TEXT, ADD COLUMN "drinkingPreference" TEXT, ADD COLUMN "maximumStayDays" INTEGER, ADD COLUMN "notes" TEXT, ADD COLUMN "petComfort" TEXT, ADD COLUMN "preferredActivities" TEXT, ADD COLUMN "smokingPreference" TEXT, ADD COLUMN "travelCompanions" TEXT, ADD COLUMN "tripPace" TEXT;

ALTER TABLE "UserLanguage" RENAME COLUMN "proficiency" TO "legacyProficiency";
ALTER TABLE "UserLanguage" ADD COLUMN "isNative" BOOLEAN NOT NULL DEFAULT false, ADD COLUMN "proficiency" "LanguageProficiency" NOT NULL DEFAULT 'CONVERSATIONAL';
UPDATE "UserLanguage" SET "proficiency" = CASE WHEN lower(coalesce("legacyProficiency", '')) LIKE '%native%' THEN 'NATIVE'::"LanguageProficiency" WHEN lower(coalesce("legacyProficiency", '')) LIKE '%fluent%' THEN 'FLUENT'::"LanguageProficiency" WHEN lower(coalesce("legacyProficiency", '')) LIKE '%basic%' THEN 'BASIC'::"LanguageProficiency" ELSE 'CONVERSATIONAL'::"LanguageProficiency" END, "isNative" = lower(coalesce("legacyProficiency", '')) LIKE '%native%';
ALTER TABLE "UserLanguage" DROP COLUMN "legacyProficiency";

CREATE TABLE "ProfilePrivacy" ("id" TEXT NOT NULL, "profileId" TEXT NOT NULL, "discoverability" "ProfileVisibility" NOT NULL DEFAULT 'PUBLIC', "fullName" "ProfileVisibility" NOT NULL DEFAULT 'PUBLIC', "city" "ProfileVisibility" NOT NULL DEFAULT 'PUBLIC', "country" "ProfileVisibility" NOT NULL DEFAULT 'PUBLIC', "age" "ProfileVisibility" NOT NULL DEFAULT 'PRIVATE', "phone" "ProfileVisibility" NOT NULL DEFAULT 'PRIVATE', "occupation" "ProfileVisibility" NOT NULL DEFAULT 'PUBLIC', "education" "ProfileVisibility" NOT NULL DEFAULT 'PUBLIC', "lastActive" "ProfileVisibility" NOT NULL DEFAULT 'MEMBERS_ONLY', "languages" "ProfileVisibility" NOT NULL DEFAULT 'PUBLIC', "interests" "ProfileVisibility" NOT NULL DEFAULT 'PUBLIC', "socialLinks" "ProfileVisibility" NOT NULL DEFAULT 'PUBLIC', "travelPreferences" "ProfileVisibility" NOT NULL DEFAULT 'MEMBERS_ONLY', "hostingPreferences" "ProfileVisibility" NOT NULL DEFAULT 'PUBLIC', "availability" "ProfileVisibility" NOT NULL DEFAULT 'PUBLIC', "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "ProfilePrivacy_pkey" PRIMARY KEY ("id"));
CREATE UNIQUE INDEX "ProfilePrivacy_profileId_key" ON "ProfilePrivacy"("profileId");
ALTER TABLE "ProfilePrivacy" ADD CONSTRAINT "ProfilePrivacy_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
