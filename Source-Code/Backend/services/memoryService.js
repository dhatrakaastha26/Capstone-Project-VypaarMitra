import prisma from "../config/prisma.js";
import { verifyCrossRecordOwnership } from "./ownershipService.js";

export const MAX_RETRIEVED_MEMORIES = 8;
export const MAX_MEMORY_CONTENT_LENGTH = 500;
export const MAX_MEMORY_LABEL_LENGTH = 80;

const SENSITIVE_OR_FINANCIAL_PATTERNS = [
    /\bpassword\b/i,
    /\bpasscode\b/i,
    /\breset\s*token\b/i,
    /\bapi\s*key\b/i,
    /\bjwt\b/i,
    /\bsecret\b/i,
    /\botp\b/i,
    /\bpin\s*(code|number)?\s*(is|:)/i,
    /\bbank\s*account\b/i,
    /\baccount\s*number\b/i,
    /\bifsc\b/i,
    /\bcvv\b/i,
    /\bcard\s*number\b/i,
    /\baadhaar\b/i,
    /\bpan\s*card\b/i,
    // Guard against storing authoritative financial snapshots in long-term AI memory
    /\btotal\s+(income|expenses?|revenue|profit|loss|sales)\b/i,
    /\b(net|monthly|daily|annual)\s+(income|expenses?|profit|loss|revenue)\b/i,
    /\b(bank|account|cash)\s+balance\b/i,
    /(₹|\brs\.?\s*)\s*\d+/i
];

export const isDisallowedMemoryContent = (label = "", content = "") => {
    const combined = `${label} ${content}`;
    return SENSITIVE_OR_FINANCIAL_PATTERNS.some((pattern) => pattern.test(combined));
};

// Enforce invariant: UserConfirmed & UserEdited MUST always have confidence = High
export const resolveMemoryProvenance = (source, requestedConfidence) => {
    if (!["UserConfirmed", "UserEdited", "AIInferred"].includes(source)) {
        return { error: "Invalid memory source." };
    }

    if (source === "UserConfirmed" || source === "UserEdited") {
        return { source, confidence: "High" };
    }

    const confidence = requestedConfidence || "Medium";
    if (!["High", "Medium", "Low"].includes(confidence)) {
        return { error: "Invalid memory confidence." };
    }

    return { source, confidence };
};

const SOURCE_RANK = {
    UserConfirmed: 3,
    UserEdited: 2,
    AIInferred: 1
};

const CONFIDENCE_RANK = {
    High: 3,
    Medium: 2,
    Low: 1
};

// Pure helper: prioritize UserConfirmed/UserEdited over AIInferred, cap at MAX_RETRIEVED_MEMORIES (8)
export const rankAndLimitMemories = (memories, limit = MAX_RETRIEVED_MEMORIES) => {
    const cap = Math.max(1, Math.min(Number(limit) || MAX_RETRIEVED_MEMORIES, MAX_RETRIEVED_MEMORIES));
    return [...memories]
        .sort((a, b) => {
            const srcDiff = (SOURCE_RANK[b.source] || 0) - (SOURCE_RANK[a.source] || 0);
            if (srcDiff !== 0) return srcDiff;
            const confDiff =
                (CONFIDENCE_RANK[b.confidence] || 0) - (CONFIDENCE_RANK[a.confidence] || 0);
            if (confDiff !== 0) return confDiff;
            return new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime();
        })
        .slice(0, cap);
};

// Retrieve up to 8 relevant shared memories across advisors for the current context
export const getRelevantMemories = async ({
    ownerId,
    businessId = null,
    ideaId = null,
    limit = MAX_RETRIEVED_MEMORIES
}) => {
    const scopeFilters = [{ businessId: null, ideaId: null }];
    if (businessId) scopeFilters.push({ businessId });
    if (ideaId) scopeFilters.push({ ideaId });

    const candidates = await prisma.userMemory.findMany({
        where: {
            ownerId,
            OR: scopeFilters
        },
        select: {
            id: true,
            category: true,
            label: true,
            content: true,
            source: true,
            confidence: true,
            sourceAdvisor: true,
            businessId: true,
            ideaId: true,
            updatedAt: true
        },
        orderBy: { updatedAt: "desc" },
        take: 24
    });

    return rankAndLimitMemories(candidates, limit);
};

// Conservative, zero-extra-LLM-call extractor for explicit stable user goals/preferences
const EXTRACTION_RULES = [
    {
        category: "GoalsAndPlanning",
        label: "Stated Goal",
        regex: /\b(?:my goal is to|i want to|i aim to|i plan to)\s+([^.!?\n]{8,180})/i,
        confidence: "Medium"
    },
    {
        category: "DecisionAndPreference",
        label: "User Preference",
        regex: /\b(?:i prefer|i always prefer|i would rather)\s+([^.!?\n]{8,180})/i,
        confidence: "Medium"
    },
    {
        category: "BusinessContext",
        label: "Business Focus",
        regex: /\b(?:my target customers are|we mainly sell|my shop focuses on)\s+([^.!?\n]{8,180})/i,
        confidence: "Low"
    }
];

export const extractInferredMemoryCandidates = ({ userMessage = "", advisorType = null }) => {
    if (typeof userMessage !== "string") return [];
    const trimmed = userMessage.trim();
    if (trimmed.length < 15 || trimmed.endsWith("?")) return [];

    const results = [];
    for (const rule of EXTRACTION_RULES) {
        const match = trimmed.match(rule.regex);
        if (!match?.[0]) continue;
        const snippet = match[0].trim().slice(0, MAX_MEMORY_CONTENT_LENGTH);
        if (isDisallowedMemoryContent(rule.label, snippet)) continue;
        results.push({
            category: rule.category,
            label: rule.label,
            content: snippet,
            source: "AIInferred",
            confidence: rule.confidence,
            sourceAdvisor: advisorType || null
        });
    }

    return results.slice(0, 2);
};

// Never breaks main AI response if extraction or saving fails
export const saveInferredMemoriesSafely = async ({
    ownerId,
    userMessage,
    advisorType,
    sourceConversationId = null,
    businessId = null,
    ideaId = null
}) => {
    try {
        const candidates = extractInferredMemoryCandidates({ userMessage, advisorType });
        if (candidates.length === 0) return [];

        const created = [];
        for (const candidate of candidates) {
            // Simple duplicate check by owner + label + content
            const existing = await prisma.userMemory.findFirst({
                where: {
                    ownerId,
                    category: candidate.category,
                    content: candidate.content
                },
                select: { id: true }
            });
            if (existing) continue;

            const saved = await prisma.userMemory.create({
                data: {
                    ownerId,
                    category: candidate.category,
                    label: candidate.label,
                    content: candidate.content,
                    source: "AIInferred",
                    confidence: candidate.confidence,
                    sourceAdvisor: candidate.sourceAdvisor,
                    sourceConversationId,
                    businessId,
                    ideaId
                }
            });
            created.push(saved);
        }
        return created;
    } catch (error) {
        console.error("Optional memory extraction skipped:", error.message);
        return [];
    }
};

export const createUserMemoryRecord = async ({
    ownerId,
    category,
    label,
    content,
    sourceAdvisor = null,
    sourceConversationId = null,
    businessId = null,
    ideaId = null
}) => {
    if (isDisallowedMemoryContent(label, content)) {
        return {
            error: "Passwords, secrets, tokens, and authoritative financial figures cannot be stored in memory.",
            status: 400
        };
    }

    const refCheck = await verifyCrossRecordOwnership({
        ownerId,
        businessId,
        ideaId,
        conversationId: sourceConversationId
    });
    if (refCheck.error) {
        return refCheck;
    }

    const provenance = resolveMemoryProvenance("UserConfirmed");
    const memory = await prisma.userMemory.create({
        data: {
            ownerId,
            category,
            label,
            content,
            source: provenance.source,
            confidence: provenance.confidence,
            sourceAdvisor,
            sourceConversationId,
            businessId,
            ideaId
        }
    });

    return { memory };
};

export const updateUserMemoryRecord = async ({ memoryId, ownerId, updates }) => {
    if (isDisallowedMemoryContent(updates.label || "", updates.content || "")) {
        return {
            error: "Passwords, secrets, tokens, and authoritative financial figures cannot be stored in memory.",
            status: 400
        };
    }

    const refCheck = await verifyCrossRecordOwnership({
        ownerId,
        businessId: updates.businessId,
        ideaId: updates.ideaId
    });
    if (refCheck.error) {
        return refCheck;
    }

    const provenance = resolveMemoryProvenance("UserEdited");
    const memory = await prisma.userMemory.update({
        where: {
            id: memoryId,
            ownerId
        },
        data: {
            ...updates,
            source: provenance.source,
            confidence: provenance.confidence
        }
    });

    return { memory };
};

export const confirmUserMemoryRecord = async ({ memoryId, ownerId }) => {
    const provenance = resolveMemoryProvenance("UserConfirmed");
    return prisma.userMemory.update({
        where: {
            id: memoryId,
            ownerId
        },
        data: {
            source: provenance.source,
            confidence: provenance.confidence
        }
    });
};

// Hard delete (no tombstone or MemoryHistory table)
export const deleteUserMemoryRecord = async ({ memoryId, ownerId }) =>
    prisma.userMemory.deleteMany({
        where: {
            id: memoryId,
            ownerId
        }
    });
