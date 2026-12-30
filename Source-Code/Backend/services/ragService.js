import { pool } from "../config/prisma.js";
import generateAIResponse from "./geminiService.js";
import {
    generateEmbedding,
    getEmbeddingMetadata,
    toPgVectorLiteral
} from "./embeddingService.js";

/**
 * Retrieve verified, active, non-expired document chunks using pgvector cosine similarity.
 * Enforces strict privacy isolation: private documents are only visible to their ownerId.
 */
export const searchVerifiedKnowledgeChunks = async ({
    query,
    userId = null,
    language = null,
    category = null,
    limit = 5,
    minSimilarity = 0.25
}) => {
    const cleanQuery = String(query || "").trim();
    if (!cleanQuery) {
        return { chunks: [], limitations: "Empty query." };
    }

    const embedMeta = getEmbeddingMetadata();
    const queryVector = await generateEmbedding(cleanQuery, {
        taskType: "RETRIEVAL_QUERY",
        useCache: true
    });
    const vectorLiteral = toPgVectorLiteral(queryVector, embedMeta.dimension);
    const safeLimit = Math.min(Math.max(1, Number(limit) || 5), 10);

    const params = [vectorLiteral, embedMeta.model, safeLimit];
    const extraFilters = [];

    if (category) {
        params.push(category);
        extraFilters.push(`d."category" = $${params.length}::"DocumentCategory"`);
    }

    if (language) {
        params.push(language);
        extraFilters.push(`d."language" = $${params.length}::"SupportedLanguage"`);
    }

    if (userId) {
        params.push(userId);
        extraFilters.push(`(d."isPrivate" = false OR d."ownerId" = $${params.length}::uuid)`);
    } else {
        extraFilters.push(`d."isPrivate" = false`);
    }

    const whereExtra = extraFilters.length > 0 ? `AND ${extraFilters.join(" AND ")}` : "";

    const sql = `
        SELECT
            c."id" AS "chunkId",
            c."documentId",
            c."versionId",
            c."chunkIndex",
            c."pageNumber",
            c."sectionTitle",
            c."content",
            d."title" AS "documentTitle",
            d."category"::text AS "category",
            d."language"::text AS "documentLanguage",
            d."officialSourceUrl",
            d."verifiedAt",
            d."currentVersionNumber",
            1 - (c."embedding" <=> $1::vector) AS "similarity"
        FROM "DocumentChunk" c
        INNER JOIN "KnowledgeDocument" d ON d."id" = c."documentId"
        WHERE c."isActive" = true
          AND c."embedding" IS NOT NULL
          AND c."embeddingModel" = $2
          AND d."processingStatus" = 'Processed'
          AND d."verificationStatus" = 'Verified'
          AND d."lifecycleStatus" = 'Active'
          AND (d."expiresAt" IS NULL OR d."expiresAt" > NOW())
          ${whereExtra}
        ORDER BY c."embedding" <=> $1::vector ASC
        LIMIT $3
    `;

    const result = await pool.query(sql, params);
    const filtered = (result.rows || [])
        .map((row) => ({
            ...row,
            similarity: Number(row.similarity || 0)
        }))
        .filter((row) => row.similarity >= minSimilarity);

    return {
        chunks: filtered,
        limitations:
            filtered.length === 0
                ? "No verified, active knowledge base documents matched this query."
                : null
    };
};

/**
 * Format retrieved chunks into compact, source-attributed context for Groq LLM.
 */
export const formatRagContextBlock = (chunks = []) => {
    if (!Array.isArray(chunks) || chunks.length === 0) {
        return "";
    }

    const blocks = chunks.map((c, idx) => {
        const sourceLine = [
            `Source [${idx + 1}]: ${c.documentTitle}`,
            c.pageNumber ? `Page ${c.pageNumber}` : null,
            c.sectionTitle ? `Section: ${c.sectionTitle}` : null,
            c.officialSourceUrl ? `URL: ${c.officialSourceUrl}` : null
        ]
            .filter(Boolean)
            .join(" | ");
        return `${sourceLine}\n${c.content}`;
    });

    return `VERIFIED KNOWLEDGE BASE EXCERPTS (authoritative; cite as [1], [2], etc. with page & official URL if provided):\n\n${blocks.join("\n\n---\n\n")}`;
};

export const buildSourceReferences = (chunks = []) => {
    const seen = new Set();
    const refs = [];
    for (let i = 0; i < chunks.length; i += 1) {
        const c = chunks[i];
        const key = `${c.documentId}:${c.pageNumber || 0}`;
        if (seen.has(key)) continue;
        seen.add(key);
        refs.push({
            index: i + 1,
            documentId: c.documentId,
            title: c.documentTitle,
            category: c.category,
            language: c.documentLanguage,
            pageNumber: c.pageNumber || null,
            sectionTitle: c.sectionTitle || null,
            officialSourceUrl: c.officialSourceUrl || null,
            verifiedAt: c.verifiedAt || null,
            similarity: Number((c.similarity || 0).toFixed(3))
        });
    }
    return refs;
};

/**
 * Answer a user query using verified RAG chunks + Groq AI.
 * Never fabricates scheme benefits, eligibility criteria, deadlines, or official URLs.
 */
export const answerWithVerifiedRag = async ({
    question,
    userId = null,
    language = "English",
    category = null,
    limit = 5,
    extraContext = ""
}) => {
    let retrieval = { chunks: [], limitations: null };
    let retrievalError = null;

    try {
        retrieval = await searchVerifiedKnowledgeChunks({
            query: question,
            userId,
            category,
            limit
        });
    } catch (err) {
        retrievalError = err.message;
        retrieval = {
            chunks: [],
            limitations: "Knowledge base retrieval is currently unavailable."
        };
    }

    const sources = buildSourceReferences(retrieval.chunks);

    if (retrieval.chunks.length === 0) {
        const fallbackPrompt = `The user asked: "${question}".
No verified, active knowledge base documents matched this query${retrievalError ? ` (Reason: ${retrievalError})` : ""}.
${extraContext ? `\nADDITIONAL CONTEXT:\n${extraContext}\n` : ""}
Respond in ${language}. Clearly inform the user that no verified official document in the Vyapaar Mitra Knowledge Base currently covers this specific question, and do NOT invent any scheme benefits, eligibility criteria, deadlines, or URLs.`;

        const answer = await generateAIResponse(fallbackPrompt, language, {
            advisorType: "BusinessAdvisor",
            temperature: 0.2,
            maxCompletionTokens: 600
        });

        return {
            answer,
            sources: [],
            hasVerifiedSources: false,
            limitations: retrieval.limitations
        };
    }

    const ragBlock = formatRagContextBlock(retrieval.chunks);
    const prompt = `${ragBlock}
${extraContext ? `\nADDITIONAL CONTEXT:\n${extraContext}\n` : ""}
USER QUESTION:
${question}

STRICT GROUNDING RULES:
1. Answer using ONLY the verified knowledge base excerpts above and the supplied context.
2. Cite sources inline like [1], [2] and mention page numbers and official URLs when available in the excerpts.
3. Never invent scheme benefits, eligibility criteria, application deadlines, or official URLs.
4. If the excerpts do not contain enough detail to answer part of the question, state that limitation clearly.
5. Never guarantee government approval.`;

    const answer = await generateAIResponse(prompt, language, {
        advisorType: "BusinessAdvisor",
        temperature: 0.3,
        maxCompletionTokens: 1000
    });

    return {
        answer,
        sources,
        hasVerifiedSources: true,
        limitations: null
    };
};
