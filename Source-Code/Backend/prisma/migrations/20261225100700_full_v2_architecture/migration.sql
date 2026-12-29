-- CreateEnum
CREATE TYPE "SupportedLanguage" AS ENUM ('English', 'Marathi', 'Hindi', 'Gujarati', 'Tamil', 'Telugu');

-- CreateEnum
CREATE TYPE "OnboardingJourney" AS ENUM ('ExistingBusiness', 'HasIdea', 'NeedIdea');

-- CreateEnum
CREATE TYPE "BusinessIdeaSource" AS ENUM ('Manual', 'AIGenerated');

-- CreateEnum
CREATE TYPE "BusinessIdeaStatus" AS ENUM ('Draft', 'Saved', 'Evaluated', 'Refined', 'ReadyToStart', 'Converted', 'Archived');

-- CreateEnum
CREATE TYPE "AdvisorType" AS ENUM ('BusinessAdvisor', 'IdeaGenerator', 'IdeaEvaluator', 'MarketAnalyst');

-- CreateEnum
CREATE TYPE "AIMessageRole" AS ENUM ('user', 'assistant');

-- CreateEnum
CREATE TYPE "MemoryCategory" AS ENUM ('User Profile Memory', 'Goals and Planning Memory', 'Conversation Memory', 'Decision and Preference Memory', 'Progress and Task Memory', 'Business Context Memory');

-- CreateEnum
CREATE TYPE "MemorySource" AS ENUM ('UserConfirmed', 'UserEdited', 'AIInferred');

-- CreateEnum
CREATE TYPE "MemoryConfidence" AS ENUM ('High', 'Medium', 'Low');

-- CreateEnum
CREATE TYPE "MarketTargetType" AS ENUM ('Business', 'Idea');

-- CreateEnum
CREATE TYPE "MarketDataAvailability" AS ENUM ('LiveData', 'CachedData', 'PartialData', 'Unavailable');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('BusinessVerified', 'BusinessRejected', 'IdeaEvaluated', 'MarketAnalysisReady', 'SchemeAlert', 'System');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "onboardingCompletedAt" TIMESTAMP(3),
ADD COLUMN     "onboardingJourney" "OnboardingJourney",
ADD COLUMN     "preferredLanguage" "SupportedLanguage" NOT NULL DEFAULT 'English',
ADD COLUMN     "tokenVersion" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Scheme" ADD COLUMN     "requiredDocuments" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "PasswordResetToken" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "tokenHash" VARCHAR(128) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "usedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BusinessIdea" (
    "id" UUID NOT NULL,
    "ownerId" UUID NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "category" TEXT NOT NULL,
    "businessType" "BusinessType",
    "description" VARCHAR(2000),
    "estimatedBudget" DECIMAL(12,2),
    "village" TEXT,
    "taluka" TEXT,
    "district" TEXT,
    "state" TEXT,
    "pincode" VARCHAR(6),
    "source" "BusinessIdeaSource" NOT NULL,
    "status" "BusinessIdeaStatus" NOT NULL DEFAULT 'Draft',
    "convertedBusinessId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BusinessIdea_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IdeaEvaluation" (
    "id" UUID NOT NULL,
    "ideaId" UUID NOT NULL,
    "ownerId" UUID NOT NULL,
    "conversationId" UUID,
    "language" "SupportedLanguage" NOT NULL,
    "overallScore" INTEGER,
    "strengths" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "weaknesses" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "risks" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "improvementSuggestions" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "summary" TEXT NOT NULL,
    "modelName" VARCHAR(100),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IdeaEvaluation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MarketAnalysis" (
    "id" UUID NOT NULL,
    "ownerId" UUID NOT NULL,
    "targetType" "MarketTargetType" NOT NULL,
    "businessId" UUID,
    "ideaId" UUID,
    "category" TEXT NOT NULL,
    "village" TEXT,
    "taluka" TEXT,
    "district" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "pincode" VARCHAR(6),
    "language" "SupportedLanguage" NOT NULL,
    "dataAvailability" "MarketDataAvailability" NOT NULL,
    "providerName" VARCHAR(100),
    "sourceUrl" VARCHAR(2000),
    "sourceFetchedAt" TIMESTAMP(3),
    "marketMetrics" JSONB,
    "aiSummary" TEXT,
    "limitations" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MarketAnalysis_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AIConversation" (
    "id" UUID NOT NULL,
    "ownerId" UUID NOT NULL,
    "advisorType" "AdvisorType" NOT NULL,
    "businessId" UUID,
    "ideaId" UUID,
    "title" VARCHAR(120) NOT NULL,
    "language" "SupportedLanguage" NOT NULL DEFAULT 'English',
    "isArchived" BOOLEAN NOT NULL DEFAULT false,
    "summary" VARCHAR(1500),
    "summaryUpToMessageId" UUID,
    "summaryUpdatedAt" TIMESTAMP(3),
    "lastMessageAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AIConversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AIMessage" (
    "id" UUID NOT NULL,
    "conversationId" UUID NOT NULL,
    "role" "AIMessageRole" NOT NULL,
    "content" TEXT NOT NULL,
    "language" "SupportedLanguage",
    "tokenCount" INTEGER,
    "contextMeta" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AIMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserMemory" (
    "id" UUID NOT NULL,
    "ownerId" UUID NOT NULL,
    "category" "MemoryCategory" NOT NULL,
    "label" VARCHAR(80) NOT NULL,
    "content" VARCHAR(500) NOT NULL,
    "source" "MemorySource" NOT NULL,
    "confidence" "MemoryConfidence" NOT NULL DEFAULT 'Medium',
    "sourceAdvisor" "AdvisorType",
    "sourceConversationId" UUID,
    "businessId" UUID,
    "ideaId" UUID,
    "lastUsedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserMemory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" VARCHAR(120) NOT NULL,
    "message" VARCHAR(500) NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "relatedEntityType" VARCHAR(40),
    "relatedEntityId" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PasswordResetToken_tokenHash_key" ON "PasswordResetToken"("tokenHash");

-- CreateIndex
CREATE INDEX "PasswordResetToken_userId_expiresAt_idx" ON "PasswordResetToken"("userId", "expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "BusinessIdea_convertedBusinessId_key" ON "BusinessIdea"("convertedBusinessId");

-- CreateIndex
CREATE INDEX "BusinessIdea_ownerId_status_updatedAt_idx" ON "BusinessIdea"("ownerId", "status", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "IdeaEvaluation_ideaId_createdAt_idx" ON "IdeaEvaluation"("ideaId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "IdeaEvaluation_ownerId_createdAt_idx" ON "IdeaEvaluation"("ownerId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "MarketAnalysis_businessId_createdAt_idx" ON "MarketAnalysis"("businessId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "MarketAnalysis_ideaId_createdAt_idx" ON "MarketAnalysis"("ideaId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "MarketAnalysis_ownerId_createdAt_idx" ON "MarketAnalysis"("ownerId", "createdAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "AIConversation_summaryUpToMessageId_key" ON "AIConversation"("summaryUpToMessageId");

-- CreateIndex
CREATE INDEX "AIConversation_ownerId_advisorType_isArchived_lastMessageAt_idx" ON "AIConversation"("ownerId", "advisorType", "isArchived", "lastMessageAt" DESC);

-- CreateIndex
CREATE INDEX "AIMessage_conversationId_createdAt_idx" ON "AIMessage"("conversationId", "createdAt");

-- CreateIndex
CREATE INDEX "UserMemory_ownerId_category_updatedAt_idx" ON "UserMemory"("ownerId", "category", "updatedAt" DESC);

-- CreateIndex
CREATE INDEX "Notification_userId_isRead_createdAt_idx" ON "Notification"("userId", "isRead", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "PasswordResetToken" ADD CONSTRAINT "PasswordResetToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessIdea" ADD CONSTRAINT "BusinessIdea_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BusinessIdea" ADD CONSTRAINT "BusinessIdea_convertedBusinessId_fkey" FOREIGN KEY ("convertedBusinessId") REFERENCES "Business"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeaEvaluation" ADD CONSTRAINT "IdeaEvaluation_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "BusinessIdea"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeaEvaluation" ADD CONSTRAINT "IdeaEvaluation_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "IdeaEvaluation" ADD CONSTRAINT "IdeaEvaluation_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "AIConversation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketAnalysis" ADD CONSTRAINT "MarketAnalysis_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketAnalysis" ADD CONSTRAINT "MarketAnalysis_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MarketAnalysis" ADD CONSTRAINT "MarketAnalysis_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "BusinessIdea"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIConversation" ADD CONSTRAINT "AIConversation_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIConversation" ADD CONSTRAINT "AIConversation_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIConversation" ADD CONSTRAINT "AIConversation_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "BusinessIdea"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIConversation" ADD CONSTRAINT "AIConversation_summaryUpToMessageId_fkey" FOREIGN KEY ("summaryUpToMessageId") REFERENCES "AIMessage"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIMessage" ADD CONSTRAINT "AIMessage_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "AIConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMemory" ADD CONSTRAINT "UserMemory_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMemory" ADD CONSTRAINT "UserMemory_sourceConversationId_fkey" FOREIGN KEY ("sourceConversationId") REFERENCES "AIConversation"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMemory" ADD CONSTRAINT "UserMemory_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserMemory" ADD CONSTRAINT "UserMemory_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "BusinessIdea"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddCheckConstraint (PostgreSQL CHECK constraints not directly expressible in Prisma schema)
ALTER TABLE "MarketAnalysis" ADD CONSTRAINT "MarketAnalysis_target_xor_chk"
CHECK (
  ("targetType" = 'Business' AND "businessId" IS NOT NULL AND "ideaId" IS NULL)
  OR ("targetType" = 'Idea' AND "ideaId" IS NOT NULL AND "businessId" IS NULL)
);

-- AddCheckConstraint
ALTER TABLE "UserMemory" ADD CONSTRAINT "UserMemory_source_confidence_chk"
CHECK (
  ("source" IN ('UserConfirmed', 'UserEdited') AND "confidence" = 'High')
  OR "source" = 'AIInferred'
);

-- AddCheckConstraint
ALTER TABLE "IdeaEvaluation" ADD CONSTRAINT "IdeaEvaluation_score_chk"
CHECK ("overallScore" IS NULL OR ("overallScore" >= 0 AND "overallScore" <= 100));

-- AddCheckConstraint
ALTER TABLE "BusinessIdea" ADD CONSTRAINT "BusinessIdea_budget_chk"
CHECK ("estimatedBudget" IS NULL OR "estimatedBudget" >= 0);
