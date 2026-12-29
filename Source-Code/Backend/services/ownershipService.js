import prisma from "../config/prisma.js";
import { isValidUUID } from "../utils/validators.js";

export const findOwnedActiveBusiness = async (
    businessId,
    ownerId,
    select = { id: true }
) => {
    if (!isValidUUID(businessId) || !isValidUUID(ownerId)) {
        return null;
    }

    return prisma.business.findFirst({
        where: {
            id: businessId,
            ownerId,
            isActive: true
        },
        select
    });
};

export const findOwnedIdea = async (
    ideaId,
    ownerId,
    { includeArchived = false, select = { id: true, status: true } } = {}
) => {
    if (!isValidUUID(ideaId) || !isValidUUID(ownerId)) {
        return null;
    }

    return prisma.businessIdea.findFirst({
        where: {
            id: ideaId,
            ownerId,
            ...(!includeArchived && { status: { not: "Archived" } })
        },
        select
    });
};

export const findOwnedConversation = async (
    conversationId,
    ownerId,
    select = { id: true, advisorType: true, businessId: true, ideaId: true }
) => {
    if (!isValidUUID(conversationId) || !isValidUUID(ownerId)) {
        return null;
    }

    return prisma.aIConversation.findFirst({
        where: {
            id: conversationId,
            ownerId
        },
        select
    });
};

export const findMessageInConversation = async (
    messageId,
    conversationId,
    select = { id: true, conversationId: true }
) => {
    if (!isValidUUID(messageId) || !isValidUUID(conversationId)) {
        return null;
    }

    return prisma.aIMessage.findFirst({
        where: {
            id: messageId,
            conversationId
        },
        select
    });
};

export const findOwnedMemory = async (
    memoryId,
    ownerId,
    select = { id: true, source: true, confidence: true }
) => {
    if (!isValidUUID(memoryId) || !isValidUUID(ownerId)) {
        return null;
    }

    return prisma.userMemory.findFirst({
        where: {
            id: memoryId,
            ownerId
        },
        select
    });
};

// Validates any optional cross-record references belong to the same owner
export const verifyCrossRecordOwnership = async ({
    ownerId,
    businessId,
    ideaId,
    conversationId
}) => {
    if (businessId !== undefined && businessId !== null) {
        const business = await findOwnedActiveBusiness(businessId, ownerId);
        if (!business) {
            return { error: "Business not found or access denied.", status: 404 };
        }
    }

    if (ideaId !== undefined && ideaId !== null) {
        const idea = await findOwnedIdea(ideaId, ownerId, { includeArchived: true });
        if (!idea) {
            return { error: "Business idea not found or access denied.", status: 404 };
        }
    }

    if (conversationId !== undefined && conversationId !== null) {
        const conversation = await findOwnedConversation(conversationId, ownerId);
        if (!conversation) {
            return { error: "Conversation not found or access denied.", status: 404 };
        }
    }

    return { ok: true };
};
