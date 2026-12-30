import crypto from "node:crypto";
import { GoogleGenAI } from "@google/genai";

export const DEFAULT_EMBEDDING_MODEL = process.env.EMBEDDING_MODEL || "gemini-embedding-001";
export const DEFAULT_EMBEDDING_VERSION = process.env.EMBEDDING_VERSION || "v1";
export const DEFAULT_EMBEDDING_DIMENSION = Number.parseInt(
    process.env.EMBEDDING_DIMENSION || "768",
    10
);

const MAX_QUERY_CACHE = 500;
const queryEmbeddingCache = new Map();

let geminiClient = null;
const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey) {
        throw new Error(
            "GEMINI_API_KEY is not configured. Set GEMINI_API_KEY in .env to generate embeddings."
        );
    }
    if (!geminiClient) {
        geminiClient = new GoogleGenAI({ apiKey });
    }
    return geminiClient;
};

export const normalizeVector = (values, dimension = DEFAULT_EMBEDDING_DIMENSION) => {
    if (!Array.isArray(values) || values.length !== dimension) {
        throw new Error(
            `Embedding vector dimension mismatch: expected ${dimension}, got ${Array.isArray(values) ? values.length : "non-array"}.`
        );
    }
    let normSq = 0;
    const cleaned = new Array(dimension);
    for (let i = 0; i < dimension; i += 1) {
        const num = Number(values[i]);
        if (!Number.isFinite(num)) {
            throw new Error("Embedding vector contains non-finite numbers.");
        }
        cleaned[i] = num;
        normSq += num * num;
    }
    const norm = Math.sqrt(normSq);
    if (norm === 0) return cleaned;
    return cleaned.map((v) => v / norm);
};

export const toPgVectorLiteral = (vector, dimension = DEFAULT_EMBEDDING_DIMENSION) => {
    const normalized = normalizeVector(vector, dimension);
    return `[${normalized.map((v) => Number(v).toFixed(8)).join(",")}]`;
};

export const cosineSimilarity = (vecA, vecB) => {
    if (!Array.isArray(vecA) || !Array.isArray(vecB) || vecA.length !== vecB.length) {
        return 0;
    }
    let dot = 0;
    let magA = 0;
    let magB = 0;
    for (let i = 0; i < vecA.length; i += 1) {
        dot += vecA[i] * vecB[i];
        magA += vecA[i] * vecA[i];
        magB += vecB[i] * vecB[i];
    }
    const denom = Math.sqrt(magA) * Math.sqrt(magB);
    return denom === 0 ? 0 : dot / denom;
};

/**
 * Deterministic token-hashed vector used ONLY when EMBEDDING_PROVIDER=local-hash (automated tests).
 */
export const generateDeterministicTestEmbedding = (
    text,
    dimension = DEFAULT_EMBEDDING_DIMENSION
) => {
    const vec = new Array(dimension).fill(0);
    const tokens = String(text || "")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s]/gu, " ")
        .split(/\s+/)
        .filter((t) => t.length >= 2);

    if (tokens.length === 0) {
        vec[0] = 1;
        return vec;
    }

    for (const token of tokens) {
        const digest = crypto.createHash("sha256").update(token).digest();
        const idx = digest.readUInt16BE(0) % dimension;
        const sign = digest[2] % 2 === 0 ? 1 : -1;
        vec[idx] += sign;
    }

    return normalizeVector(vec, dimension);
};

const getActiveProvider = () => {
    if (process.env.EMBEDDING_PROVIDER === "local-hash") {
        return "local-hash";
    }
    return "gemini";
};

export const getEmbeddingMetadata = () => ({
    provider: getActiveProvider(),
    model: getActiveProvider() === "local-hash" ? "local-hash-test" : DEFAULT_EMBEDDING_MODEL,
    version: DEFAULT_EMBEDDING_VERSION,
    dimension: DEFAULT_EMBEDDING_DIMENSION
});

/**
 * Generate an embedding for a single text (with optional query LRU cache).
 */
export const generateEmbedding = async (
    text,
    { taskType = "RETRIEVAL_QUERY", useCache = true } = {}
) => {
    const cleanText = String(text || "").trim();
    if (!cleanText) {
        throw new Error("Cannot generate embedding for empty text.");
    }

    const meta = getEmbeddingMetadata();
    const cacheKey = `${meta.model}:${meta.version}:${taskType}:${cleanText}`;

    if (useCache && queryEmbeddingCache.has(cacheKey)) {
        const cached = queryEmbeddingCache.get(cacheKey);
        queryEmbeddingCache.delete(cacheKey);
        queryEmbeddingCache.set(cacheKey, cached);
        return cached;
    }

    let vector;
    if (meta.provider === "local-hash") {
        vector = generateDeterministicTestEmbedding(cleanText, meta.dimension);
    } else {
        const client = getGeminiClient();
        const response = await client.models.embedContent({
            model: meta.model,
            contents: cleanText,
            config: {
                taskType,
                outputDimensionality: meta.dimension
            }
        });
        const rawValues =
            response?.embeddings?.[0]?.values ||
            response?.embedding?.values;
        vector = normalizeVector(rawValues, meta.dimension);
    }

    if (useCache) {
        if (queryEmbeddingCache.size >= MAX_QUERY_CACHE) {
            const oldestKey = queryEmbeddingCache.keys().next().value;
            queryEmbeddingCache.delete(oldestKey);
        }
        queryEmbeddingCache.set(cacheKey, vector);
    }

    return vector;
};

/**
 * Generate embeddings for an array of document chunks in bounded batches.
 */
export const generateChunkEmbeddings = async (texts, { batchSize = 20 } = {}) => {
    const results = [];
    for (let i = 0; i < texts.length; i += batchSize) {
        const batch = texts.slice(i, i + batchSize);
        const batchVectors = await Promise.all(
            batch.map((txt) =>
                generateEmbedding(txt, {
                    taskType: "RETRIEVAL_DOCUMENT",
                    useCache: false
                })
            )
        );
        results.push(...batchVectors);
    }
    return results;
};

export const clearEmbeddingCache = () => queryEmbeddingCache.clear();
