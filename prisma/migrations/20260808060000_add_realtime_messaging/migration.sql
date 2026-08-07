-- Extend conversations with listing, stay request, trip, and deterministic direct context.
ALTER TABLE "Conversation"
ADD COLUMN "listingId" TEXT,
ADD COLUMN "stayRequestId" TEXT,
ADD COLUMN "tripId" TEXT,
ADD COLUMN "directKey" TEXT;

ALTER TABLE "ConversationParticipant"
ADD COLUMN "lastReadAt" TIMESTAMP(3),
ADD COLUMN "archivedAt" TIMESTAMP(3);

-- Preserve existing messages while introducing Prisma's required updatedAt field.
ALTER TABLE "Message" ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE "Message" ALTER COLUMN "updatedAt" DROP DEFAULT;

CREATE UNIQUE INDEX "Conversation_stayRequestId_key" ON "Conversation"("stayRequestId");
CREATE UNIQUE INDEX "Conversation_tripId_key" ON "Conversation"("tripId");
CREATE UNIQUE INDEX "Conversation_directKey_key" ON "Conversation"("directKey");
CREATE INDEX "Conversation_listingId_idx" ON "Conversation"("listingId");
CREATE INDEX "Conversation_updatedAt_idx" ON "Conversation"("updatedAt");
CREATE INDEX "MessageRead_messageId_idx" ON "MessageRead"("messageId");

ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_listingId_fkey" FOREIGN KEY ("listingId") REFERENCES "Listing"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_stayRequestId_fkey" FOREIGN KEY ("stayRequestId") REFERENCES "StayRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE SET NULL ON UPDATE CASCADE;
