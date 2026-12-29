-- CreateEnum
CREATE TYPE "FeedbackStatus" AS ENUM ('Pending', 'Reviewed', 'Resolved', 'Rejected');

-- CreateTable
CREATE TABLE "Feedback" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "rating" INTEGER NOT NULL,
    "category" VARCHAR(80) NOT NULL,
    "subject" VARCHAR(120) NOT NULL,
    "message" VARCHAR(1000) NOT NULL,
    "status" "FeedbackStatus" NOT NULL DEFAULT 'Pending',
    "isPublic" BOOLEAN NOT NULL DEFAULT false,
    "adminNotes" VARCHAR(500),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Feedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Feedback_userId_createdAt_idx" ON "Feedback"("userId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Feedback_status_createdAt_idx" ON "Feedback"("status", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Feedback_isPublic_status_createdAt_idx" ON "Feedback"("isPublic", "status", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Feedback_category_rating_idx" ON "Feedback"("category", "rating");

-- AddForeignKey
ALTER TABLE "Feedback" ADD CONSTRAINT "Feedback_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddCheckConstraint (PostgreSQL CHECK constraint not directly expressible in Prisma schema)
ALTER TABLE "Feedback" ADD CONSTRAINT "Feedback_rating_chk"
CHECK ("rating" >= 1 AND "rating" <= 5);
