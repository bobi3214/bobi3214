ALTER TABLE "Report" ADD COLUMN "resolvedById" TEXT;
ALTER TABLE "AuditLog" ADD COLUMN "previousValue" JSONB, ADD COLUMN "newValue" JSONB, ADD COLUMN "reason" TEXT;
CREATE TABLE "ModerationNote" ("id" TEXT NOT NULL, "authorId" TEXT NOT NULL, "entityType" TEXT NOT NULL, "entityId" TEXT NOT NULL, "note" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "ModerationNote_pkey" PRIMARY KEY ("id"));
CREATE INDEX "Report_resolvedById_idx" ON "Report"("resolvedById");
CREATE INDEX "ModerationNote_entityType_entityId_createdAt_idx" ON "ModerationNote"("entityType", "entityId", "createdAt");
CREATE INDEX "ModerationNote_authorId_createdAt_idx" ON "ModerationNote"("authorId", "createdAt");
ALTER TABLE "Report" ADD CONSTRAINT "Report_resolvedById_fkey" FOREIGN KEY ("resolvedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "ModerationNote" ADD CONSTRAINT "ModerationNote_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
