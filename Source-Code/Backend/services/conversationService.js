import prisma from "../config/prisma.js";
import {
    findMessageInConversation,
    verifyCrossRecordOwnership
} from "./ownershipService.js";

export const RECENT_MESSAGE_WINDOW = 8;
export const SUMMARY_KEEP_RECENT = 6;
export const SUMMARY_TRIGGER_MIN_NEW_MESSAGES = 6;
export const MAX_SUMMARY_LENGTH = 1500;

export const createConversationRecord = async ({
    ownerId,
    advisorType,
    title,
    language = "English",
    businessId = null,
    ideaId = null
}) => {
    const refCheck = await verifyCrossRecordOwnership({
        ownerId,
        businessId,
        ideaId
    });
    if (refCheck.error) {
        return refCheck;
    }

    const conversation = await prisma.aIConversation.create({
        data: {
            ownerId,
            advisorType,
            title: String(title || `${advisorType} Conversation`).trim().slice(0, 120),
            language,
            businessId,
            ideaId
        }
    });

    return { conversation };
};

// Load rolling summary + bounded recent messages in chronological order
export const loadConversationContext = async (
    conversationId,
    ownerId,
    windowSize = RECENT_MESSAGE_WINDOW
) => {
    const cap = Math.max(1, Math.min(Number(windowSize) || RECENT_MESSAGE_WINDOW, 12));

    const conversation = await prisma.aIConversation.findFirst({
        where: {
            id: conversationId,
            ownerId
        },
        select: {
            id: true,
            advisorType: true,
            businessId: true,
            ideaId: true,
            title: true,
            language: true,
            isArchived: true,
            summary: true,
            summaryUpToMessageId: true,
            summaryUpdatedAt: true
        }
    });

    if (!conversation) {
        return null;
    }

    const newestFirst = await prisma.aIMessage.findMany({
        where: { conversationId: conversation.id },
        select: {
            id: true,
            role: true,
            content: true,
            language: true,
            createdAt: true
        },
        orderBy: { createdAt: "desc" },
        take: cap
    });

    return {
        conversation,
        recentMessages: newestFirst.reverse()
    };
};

export const saveConversationTurn = async ({
    conversationId,
    userContent,
    assistantContent,
    language,
    tokenCount = null,
    contextMeta = null
}) => {
    const now = new Date();
    return prisma.$transaction(async (tx) => {
        const userMsg = await tx.aIMessage.create({
            data: {
                conversationId,
                role: "user",
                content: userContent,
                language
            },
            select: { id: true, createdAt: true }
        });

        const assistantMsg = await tx.aIMessage.create({
            data: {
                conversationId,
                role: "assistant",
                content: assistantContent,
                language,
                tokenCount,
                contextMeta,
                createdAt: new Date(userMsg.createdAt.getTime() + 1)
            },
            select: { id: true, createdAt: true }
        });

        await tx.aIConversation.update({
            where: { id: conversationId },
            data: { lastMessageAt: now },
            select: { id: true }
        });

        return { userMsg, assistantMsg };
    });
};

// Pure helper validating that a candidate summary cursor message belongs to this exact conversation
export const isValidSummaryCursor = (message, conversationId) =>
    Boolean(message && message.id && message.conversationId === conversationId);

// Reusable validation for loading & checking a conversation for any of the 4 advisor types.
// Blocks archived conversations from receiving new messages.
export const prepareAdvisorConversation = async ({
    conversationId,
    ownerId,
    advisorType,
    businessId = null,
    ideaId = null,
    loadFn = loadConversationContext
}) => {
    const convContext = await loadFn(conversationId, ownerId);
    if (!convContext) {
        return { status: 404, error: "Conversation not found or access denied." };
    }
    if (convContext.conversation.isArchived) {
        return {
            status: 400,
            error: "Archived conversations cannot receive new messages. Unarchive it first."
        };
    }
    if (convContext.conversation.advisorType !== advisorType) {
        return {
            status: 400,
            error: "This conversation belongs to a different advisor type."
        };
    }
    if (
        businessId &&
        convContext.conversation.businessId &&
        convContext.conversation.businessId !== businessId
    ) {
        return {
            status: 400,
            error: "This conversation is linked to a different business."
        };
    }
    if (
        ideaId &&
        convContext.conversation.ideaId &&
        convContext.conversation.ideaId !== ideaId
    ) {
        return {
            status: 400,
            error: "This conversation is linked to a different business idea."
        };
    }
    return { convContext };
};

// Rolling summary update with strict cursor ownership + concurrency guard.
// Optional failure NEVER throws out to break the main AI response.
export const maybeUpdateConversationSummarySafely = async ({
    conversationId,
    ownerId,
    language = "English",
    summarizeFn
}) => {
    try {
        if (typeof summarizeFn !== "function") {
            return { updated: false, reason: "no_summarizer" };
        }

        const conv = await prisma.aIConversation.findFirst({
            where: { id: conversationId, ownerId },
            select: {
                id: true,
                summary: true,
                summaryUpToMessageId: true,
                summaryUpdatedAt: true
            }
        });

        if (!conv) {
            return { updated: false, reason: "not_found" };
        }

        let afterDate = null;
        if (conv.summaryUpToMessageId) {
            const cursor = await findMessageInConversation(
                conv.summaryUpToMessageId,
                conv.id,
                { id: true, conversationId: true, createdAt: true }
            );
            if (isValidSummaryCursor(cursor, conv.id)) {
                afterDate = cursor.createdAt;
            }
        }

        const pendingMessages = await prisma.aIMessage.findMany({
            where: {
                conversationId: conv.id,
                ...(afterDate && { createdAt: { gt: afterDate } })
            },
            select: {
                id: true,
                conversationId: true,
                role: true,
                content: true,
                createdAt: true
            },
            orderBy: { createdAt: "asc" },
            take: 30
        });

        // Keep most recent SUMMARY_KEEP_RECENT messages unsummarized
        const toSummarize = pendingMessages.slice(
            0,
            Math.max(0, pendingMessages.length - SUMMARY_KEEP_RECENT)
        );

        if (toSummarize.length < SUMMARY_TRIGGER_MIN_NEW_MESSAGES) {
            return { updated: false, reason: "below_threshold" };
        }

        const lastMsg = toSummarize[toSummarize.length - 1];
        if (!isValidSummaryCursor(lastMsg, conv.id)) {
            return { updated: false, reason: "invalid_cursor" };
        }

        // Re-verify cursor belongs to this conversation in DB
        const verifiedCursor = await findMessageInConversation(
            lastMsg.id,
            conv.id,
            { id: true, conversationId: true }
        );
        if (!isValidSummaryCursor(verifiedCursor, conv.id)) {
            return { updated: false, reason: "cursor_mismatch" };
        }

        const transcript = toSummarize
            .map((m) => `${m.role === "user" ? "User" : "Advisor"}: ${m.content.slice(0, 400)}`)
            .join("\n");

        const rawSummary = await summarizeFn({
            previousSummary: conv.summary || "",
            transcript,
            language
        });

        const nextSummary = String(rawSummary || "")
            .trim()
            .slice(0, MAX_SUMMARY_LENGTH);

        if (!nextSummary) {
            return { updated: false, reason: "empty_summary" };
        }

        // Concurrency guard: update only if no newer summary was written meanwhile
        const updated = await prisma.aIConversation.updateMany({
            where: {
                id: conv.id,
                ownerId,
                summaryUpdatedAt: conv.summaryUpdatedAt
            },
            data: {
                summary: nextSummary,
                summaryUpToMessageId: verifiedCursor.id,
                summaryUpdatedAt: new Date()
            }
        });

        return {
            updated: updated.count > 0,
            reason: updated.count > 0 ? "ok" : "stale_concurrency_skip"
        };
    } catch (error) {
        console.error("Optional rolling summary skipped:", error.message);
        return { updated: false, reason: "error" };
    }
};
