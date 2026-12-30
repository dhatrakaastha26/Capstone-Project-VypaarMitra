import test from "node:test";
import assert from "node:assert/strict";

// Ensure zero paid API calls during automated tests
process.env.EMBEDDING_PROVIDER = "local-hash";

import { pool } from "../config/prisma.js";
import {
    clearEmbeddingCache,
    cosineSimilarity,
    generateEmbedding
} from "../services/embeddingService.js";
import {
    buildSourceReferences,
    formatRagContextBlock,
    searchVerifiedKnowledgeChunks
} from "../services/ragService.js";

test("Deterministic local-hash embeddings produce higher similarity for relevant text", async () => {
    clearEmbeddingCache();
    const q = await generateEmbedding("PMEGP dairy farming subsidy loan rural business");
    const relevant = await generateEmbedding("PMEGP subsidy loan for dairy farming and rural micro enterprise");
    const irrelevant = await generateEmbedding("quantum astrophysics telescope orbital mechanics");

    const simRel = cosineSimilarity(q, relevant);
    const simIrr = cosineSimilarity(q, irrelevant);
    assert.ok(simRel > simIrr, `Expected relevant (${simRel}) > irrelevant (${simIrr})`);
});

test("RAG search enforces verified, active, non-expired, and privacy filters in SQL", async () => {
    const originalQuery = pool.query.bind(pool);
    const capturedQueries = [];

    pool.query = async (sql, params) => {
        capturedQueries.push({ sql, params });
        return {
            rows: [
                {
                    chunkId: "c1",
                    documentId: "d1",
                    versionId: "v1",
                    chunkIndex: 0,
                    pageNumber: 3,
                    sectionTitle: "Subsidy Rates",
                    content: "Rural applicants receive 35% margin money subsidy under PMEGP.",
                    documentTitle: "PMEGP Official Guidelines",
                    category: "GovernmentSchemes",
                    documentLanguage: "English",
                    officialSourceUrl: "https://www.kviconline.gov.in/",
                    verifiedAt: new Date("2026-01-15T00:00:00Z"),
                    currentVersionNumber: 1,
                    similarity: 0.88
                }
            ]
        };
    };

    try {
        // Multilingual query (Hindi) retrieving verified English document without language lock
        const res = await searchVerifiedKnowledgeChunks({
            query: "ग्रामीण डेयरी व्यवसाय सब्सिडी योजना",
            userId: "11111111-1111-4111-8111-111111111111",
            limit: 5,
            minSimilarity: 0.2
        });

        assert.equal(res.chunks.length, 1);
        assert.equal(res.chunks[0].pageNumber, 3);
        assert.equal(res.chunks[0].documentTitle, "PMEGP Official Guidelines");

        const executedSql = capturedQueries[0].sql;
        assert.match(executedSql, /d\."processingStatus" = 'Processed'/);
        assert.match(executedSql, /d\."verificationStatus" = 'Verified'/);
        assert.match(executedSql, /d\."lifecycleStatus" = 'Active'/);
        assert.match(executedSql, /d\."expiresAt" IS NULL OR d\."expiresAt" > NOW\(\)/);
        assert.match(executedSql, /d\."isPrivate" = false OR d\."ownerId" = \$\d+::uuid/);

        const refs = buildSourceReferences(res.chunks);
        assert.equal(refs[0].officialSourceUrl, "https://www.kviconline.gov.in/");
        assert.equal(refs[0].pageNumber, 3);

        const ctx = formatRagContextBlock(res.chunks);
        assert.match(ctx, /PMEGP Official Guidelines \| Page 3/);
    } finally {
        pool.query = originalQuery;
    }
});

test("RAG search returns empty chunks and limitation message when no verified documents match", async () => {
    const originalQuery = pool.query.bind(pool);
    pool.query = async () => ({ rows: [] });

    try {
        const res = await searchVerifiedKnowledgeChunks({
            query: "nonexistent scheme xyz",
            userId: null
        });
        assert.equal(res.chunks.length, 0);
        assert.match(res.limitations, /No verified, active knowledge base documents matched/);
    } finally {
        pool.query = originalQuery;
    }
});
