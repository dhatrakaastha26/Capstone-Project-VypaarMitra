-- ============================================================
-- Vyapaar Mitra: RAG Knowledge Base & Government Scheme Eligibility
-- NOTE: Requires Neon PostgreSQL pgvector extension (vector 0.8.x).
-- Do NOT run against production without explicit approval.
-- ============================================================

-- 1. Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. New Enums
CREATE TYPE "DocumentCategory" AS ENUM (
  'Government Schemes',
  'Government Policies',
  'Business Registration',
  'Rural Entrepreneurship',
  'Agriculture and Dairy',
  'Small-Scale Manufacturing',
  'Financial Guidance',
  'Business Operations',
  'Other'
);

CREATE TYPE "DocumentProcessingStatus" AS ENUM (
  'Pending',
  'Processing',
  'Processed',
  'Failed'
);

CREATE TYPE "DocumentVerificationStatus" AS ENUM (
  'Pending',
  'Verified',
  'Rejected'
);

CREATE TYPE "DocumentLifecycleStatus" AS ENUM (
  'Active',
  'Expired',
  'Inactive'
);

CREATE TYPE "SchemeStatus" AS ENUM (
  'Draft',
  'Verified',
  'Active',
  'Inactive',
  'Expired'
);

CREATE TYPE "SchemeLevel" AS ENUM (
  'Central',
  'State',
  'District'
);

CREATE TYPE "EligibilityStatus" AS ENUM (
  'Potentially Eligible',
  'Not Eligible',
  'More Information Required',
  'Scheme Information Unverified',
  'Scheme Expired or Inactive'
);

CREATE TYPE "EligibilityRuleOperator" AS ENUM (
  'EQ',
  'NEQ',
  'GT',
  'GTE',
  'LT',
  'LTE',
  'BETWEEN',
  'IN',
  'NOT_IN',
  'CONTAINS',
  'IS_TRUE',
  'IS_FALSE',
  'EXISTS'
);

-- 3. Additive columns on existing "Scheme" table (non-destructive)
ALTER TABLE "Scheme"
  ADD COLUMN IF NOT EXISTS "department" VARCHAR(180),
  ADD COLUMN IF NOT EXISTS "schemeLevel" "SchemeLevel" NOT NULL DEFAULT 'Central',
  ADD COLUMN IF NOT EXISTS "applicableDistricts" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "targetBeneficiaries" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "financialAssistance" TEXT,
  ADD COLUMN IF NOT EXISTS "applicationProcedure" TEXT,
  ADD COLUMN IF NOT EXISTS "minAge" INTEGER,
  ADD COLUMN IF NOT EXISTS "maxAge" INTEGER,
  ADD COLUMN IF NOT EXISTS "maxAnnualIncome" DECIMAL(14, 2),
  ADD COLUMN IF NOT EXISTS "minInvestment" DECIMAL(14, 2),
  ADD COLUMN IF NOT EXISTS "maxInvestment" DECIMAL(14, 2),
  ADD COLUMN IF NOT EXISTS "allowedSocialCategories" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "allowedGenders" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "requiresRegistration" BOOLEAN,
  ADD COLUMN IF NOT EXISTS "requiredBusinessStages" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  ADD COLUMN IF NOT EXISTS "publicationDate" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "lastVerifiedDate" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "validFrom" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "validUntil" TIMESTAMP(3),
  ADD COLUMN IF NOT EXISTS "status" "SchemeStatus" NOT NULL DEFAULT 'Active',
  ADD COLUMN IF NOT EXISTS "schemeVersion" INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS "ruleVersion" INTEGER NOT NULL DEFAULT 1;

-- 4. KnowledgeDocument table
CREATE TABLE "KnowledgeDocument" (
  "id" UUID NOT NULL,
  "title" VARCHAR(200) NOT NULL,
  "description" VARCHAR(1000),
  "category" "DocumentCategory" NOT NULL DEFAULT 'Government Schemes',
  "language" "SupportedLanguage" NOT NULL DEFAULT 'English',
  "officialSourceUrl" VARCHAR(2000),
  "publicationDate" TIMESTAMP(3),
  "expiresAt" TIMESTAMP(3),
  "processingStatus" "DocumentProcessingStatus" NOT NULL DEFAULT 'Pending',
  "verificationStatus" "DocumentVerificationStatus" NOT NULL DEFAULT 'Pending',
  "lifecycleStatus" "DocumentLifecycleStatus" NOT NULL DEFAULT 'Active',
  "ocrRequired" BOOLEAN NOT NULL DEFAULT false,
  "processingError" VARCHAR(1000),
  "currentVersionNumber" INTEGER NOT NULL DEFAULT 1,
  "contentHash" VARCHAR(64),
  "verifiedById" UUID,
  "verifiedAt" TIMESTAMP(3),
  "verificationNotes" VARCHAR(1000),
  "createdById" UUID NOT NULL,
  "updatedById" UUID,
  "isPrivate" BOOLEAN NOT NULL DEFAULT false,
  "ownerId" UUID,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "KnowledgeDocument_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "KnowledgeDocument_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT "KnowledgeDocument_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "KnowledgeDocument_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "KnowledgeDocument_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "KnowledgeDocument_status_idx" ON "KnowledgeDocument"("processingStatus", "verificationStatus", "lifecycleStatus");
CREATE INDEX "KnowledgeDocument_category_lang_idx" ON "KnowledgeDocument"("category", "language", "lifecycleStatus");
CREATE INDEX "KnowledgeDocument_private_owner_idx" ON "KnowledgeDocument"("isPrivate", "ownerId");
CREATE INDEX "KnowledgeDocument_createdAt_idx" ON "KnowledgeDocument"("createdAt" DESC);

-- 5. DocumentVersion table
CREATE TABLE "DocumentVersion" (
  "id" UUID NOT NULL,
  "documentId" UUID NOT NULL,
  "versionNumber" INTEGER NOT NULL,
  "originalFilename" VARCHAR(255) NOT NULL,
  "mimeType" VARCHAR(120) NOT NULL,
  "fileSizeBytes" INTEGER NOT NULL,
  "storageKey" VARCHAR(500) NOT NULL,
  "fileChecksum" VARCHAR(64) NOT NULL,
  "extractedText" TEXT,
  "pageCount" INTEGER,
  "ocrRequired" BOOLEAN NOT NULL DEFAULT false,
  "embeddingModel" VARCHAR(100),
  "embeddingDimension" INTEGER,
  "uploadedById" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "DocumentVersion_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "DocumentVersion_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "KnowledgeDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "DocumentVersion_uploadedById_fkey" FOREIGN KEY ("uploadedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "DocumentVersion_documentId_versionNumber_key" ON "DocumentVersion"("documentId", "versionNumber");
CREATE INDEX "DocumentVersion_fileChecksum_idx" ON "DocumentVersion"("fileChecksum");

-- 6. DocumentChunk table (pgvector 768-dim)
CREATE TABLE "DocumentChunk" (
  "id" UUID NOT NULL,
  "documentId" UUID NOT NULL,
  "versionId" UUID NOT NULL,
  "chunkIndex" INTEGER NOT NULL,
  "pageNumber" INTEGER,
  "sectionTitle" VARCHAR(200),
  "content" TEXT NOT NULL,
  "tokenEstimate" INTEGER,
  "metadata" JSONB,
  "embeddingModel" VARCHAR(100) NOT NULL,
  "embeddingVersion" VARCHAR(40),
  "embeddingDimension" INTEGER NOT NULL DEFAULT 768,
  "embedding" vector(768),
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "DocumentChunk_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "DocumentChunk_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "KnowledgeDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "DocumentChunk_versionId_fkey" FOREIGN KEY ("versionId") REFERENCES "DocumentVersion"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "DocumentChunk_documentId_isActive_idx" ON "DocumentChunk"("documentId", "isActive");
CREATE INDEX "DocumentChunk_versionId_idx" ON "DocumentChunk"("versionId");
CREATE INDEX "DocumentChunk_embedding_hnsw_idx" ON "DocumentChunk" USING hnsw ("embedding" vector_cosine_ops);

-- 7. DocumentAuditLog table
CREATE TABLE "DocumentAuditLog" (
  "id" UUID NOT NULL,
  "documentId" UUID NOT NULL,
  "actorId" UUID NOT NULL,
  "action" VARCHAR(60) NOT NULL,
  "details" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "DocumentAuditLog_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "DocumentAuditLog_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "KnowledgeDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "DocumentAuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE INDEX "DocumentAuditLog_documentId_createdAt_idx" ON "DocumentAuditLog"("documentId", "createdAt" DESC);

-- 8. SchemeDocument join table
CREATE TABLE "SchemeDocument" (
  "id" UUID NOT NULL,
  "schemeId" UUID NOT NULL,
  "documentId" UUID NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "SchemeDocument_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "SchemeDocument_schemeId_fkey" FOREIGN KEY ("schemeId") REFERENCES "Scheme"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "SchemeDocument_documentId_fkey" FOREIGN KEY ("documentId") REFERENCES "KnowledgeDocument"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "SchemeDocument_schemeId_documentId_key" ON "SchemeDocument"("schemeId", "documentId");

-- 9. SchemeEligibilityCondition table
CREATE TABLE "SchemeEligibilityCondition" (
  "id" UUID NOT NULL,
  "schemeId" UUID NOT NULL,
  "ruleVersion" INTEGER NOT NULL DEFAULT 1,
  "field" VARCHAR(60) NOT NULL,
  "operator" "EligibilityRuleOperator" NOT NULL,
  "valueJson" JSONB NOT NULL,
  "isMandatory" BOOLEAN NOT NULL DEFAULT true,
  "alternativeGroup" VARCHAR(60),
  "label" VARCHAR(250) NOT NULL,
  "orderIndex" INTEGER NOT NULL DEFAULT 0,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "SchemeEligibilityCondition_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "SchemeEligibilityCondition_schemeId_fkey" FOREIGN KEY ("schemeId") REFERENCES "Scheme"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "SchemeEligibilityCondition_schemeId_ruleVersion_orderIndex_idx"
  ON "SchemeEligibilityCondition"("schemeId", "ruleVersion", "orderIndex");

-- 10. EligibilityAssessment table
CREATE TABLE "EligibilityAssessment" (
  "id" UUID NOT NULL,
  "userId" UUID NOT NULL,
  "schemeId" UUID NOT NULL,
  "businessId" UUID,
  "ideaId" UUID,
  "schemeVersion" INTEGER NOT NULL,
  "ruleVersion" INTEGER NOT NULL,
  "status" "EligibilityStatus" NOT NULL,
  "profileSnapshot" JSONB NOT NULL,
  "matchedConditions" JSONB NOT NULL,
  "unmetConditions" JSONB NOT NULL,
  "missingFields" JSONB NOT NULL,
  "explanation" TEXT NOT NULL,
  "aiExplanation" TEXT,
  "language" "SupportedLanguage" NOT NULL DEFAULT 'English',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "EligibilityAssessment_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "EligibilityAssessment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "EligibilityAssessment_schemeId_fkey" FOREIGN KEY ("schemeId") REFERENCES "Scheme"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "EligibilityAssessment_businessId_fkey" FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT "EligibilityAssessment_ideaId_fkey" FOREIGN KEY ("ideaId") REFERENCES "BusinessIdea"("id") ON DELETE SET NULL ON UPDATE CASCADE
);

CREATE INDEX "EligibilityAssessment_userId_createdAt_idx" ON "EligibilityAssessment"("userId", "createdAt" DESC);
CREATE INDEX "EligibilityAssessment_schemeId_createdAt_idx" ON "EligibilityAssessment"("schemeId", "createdAt" DESC);
