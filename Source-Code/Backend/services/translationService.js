import crypto from "node:crypto";
import generateAIResponse from "./geminiService.js";
import { LANGUAGE_SCRIPTS, normalizeLanguage } from "../utils/languages.js";

const MAX_CACHE_ENTRIES = 1000;
const MAX_BATCH_ITEMS = 40;
const MAX_ITEM_LENGTH = 2000;

// In-memory LRU cache keyed by `${language}:${sha256(text)}` (zero DB writes / zero Neon CU)
const translationCache = new Map();

const cacheKey = (targetLanguage, text) =>
    `${targetLanguage}:${crypto.createHash("sha256").update(text).digest("hex")}`;

const setCache = (key, value) => {
    if (translationCache.has(key)) {
        translationCache.delete(key);
    } else if (translationCache.size >= MAX_CACHE_ENTRIES) {
        const oldest = translationCache.keys().next().value;
        translationCache.delete(oldest);
    }
    translationCache.set(key, value);
};

const getCache = (key) => {
    if (!translationCache.has(key)) return undefined;
    const val = translationCache.get(key);
    // Refresh recency
    translationCache.delete(key);
    translationCache.set(key, val);
    return val;
};

// Skip values that must never be sent to AI translation (numbers, currency, dates, URLs, UUIDs)
const shouldSkipTranslation = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return true;
    if (/^https?:\/\/\S+$/i.test(trimmed)) return true;
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) return true;
    if (/^[\d\s₹$,.%+\-/():]+$/.test(trimmed)) return true;
    return false;
};

export const getTranslationCacheStats = () => ({ size: translationCache.size, max: MAX_CACHE_ENTRIES });

export const translateTexts = async (texts, rawTargetLanguage) => {
    const targetLanguage = normalizeLanguage(rawTargetLanguage);
    if (!targetLanguage) {
        const err = new Error("Unsupported target language.");
        err.status = 400;
        throw err;
    }

    if (!Array.isArray(texts) || texts.length === 0) {
        const err = new Error("texts must be a non-empty array of strings.");
        err.status = 400;
        throw err;
    }

    if (texts.length > MAX_BATCH_ITEMS) {
        const err = new Error(`Maximum ${MAX_BATCH_ITEMS} texts allowed per translation batch.`);
        err.status = 400;
        throw err;
    }

    const sanitized = texts.map((t) => (typeof t === "string" ? t.slice(0, MAX_ITEM_LENGTH) : ""));

    if (targetLanguage === "English") {
        return {
            targetLanguage,
            translations: sanitized,
            cacheHits: sanitized.length,
            translatedCount: 0
        };
    }

    const results = new Array(sanitized.length);
    const pendingIndices = [];
    const pendingTexts = [];
    let cacheHits = 0;

    for (let i = 0; i < sanitized.length; i++) {
        const item = sanitized[i];
        if (shouldSkipTranslation(item)) {
            results[i] = item;
            cacheHits += 1;
            continue;
        }
        const key = cacheKey(targetLanguage, item.trim());
        const cached = getCache(key);
        if (cached !== undefined) {
            results[i] = cached;
            cacheHits += 1;
        } else {
            pendingIndices.push(i);
            pendingTexts.push(item.trim());
        }
    }

    if (pendingTexts.length > 0) {
        const scriptHint = LANGUAGE_SCRIPTS[targetLanguage];
        const prompt = `Translate EVERY string in the JSON array below into ${targetLanguage} (${scriptHint}).

STRICT RULES:
1. Return ONLY a valid JSON array of strings of the EXACT SAME length (${pendingTexts.length}). No markdown, no explanations.
2. Preserve numbers, currency values (e.g. ₹10,000), percentages, dates, URLs, emails, and technical IDs unchanged.
3. Preserve proper business/person/place names naturally without mangling them.
4. Keep wording simple, natural, and easy for rural Indian entrepreneurs to understand.

INPUT JSON ARRAY:
${JSON.stringify(pendingTexts)}`;

        const raw = await generateAIResponse(prompt, targetLanguage, {
            temperature: 0.2,
            maxCompletionTokens: 2000,
            systemPrompt: `You are a precise UI translator converting text into ${targetLanguage} (${scriptHint}). Output ONLY a raw JSON array of translated strings.`
        });

        const cleaned = String(raw || "")
            .trim()
            .replace(/^```(?:json)?\s*/i, "")
            .replace(/\s*```$/, "");

        let parsed;
        try {
            parsed = JSON.parse(cleaned);
        } catch {
            const err = new Error("Translation service returned an invalid response.");
            err.status = 503;
            throw err;
        }

        if (!Array.isArray(parsed) || parsed.length !== pendingTexts.length) {
            const err = new Error("Translation service returned mismatched item count.");
            err.status = 503;
            throw err;
        }

        for (let j = 0; j < pendingIndices.length; j++) {
            const original = pendingTexts[j];
            const translated = typeof parsed[j] === "string" && parsed[j].trim() ? parsed[j].trim() : null;
            if (!translated) {
                const err = new Error("Translation service returned an empty translation.");
                err.status = 503;
                throw err;
            }
            setCache(cacheKey(targetLanguage, original), translated);
            results[pendingIndices[j]] = translated;
        }
    }

    return {
        targetLanguage,
        translations: results,
        cacheHits,
        translatedCount: pendingTexts.length
    };
};
