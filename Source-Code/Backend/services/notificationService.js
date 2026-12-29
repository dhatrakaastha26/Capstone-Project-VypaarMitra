import prisma from "../config/prisma.js";

export const NOTIFICATION_TYPES = [
    "BusinessVerified",
    "BusinessRejected",
    "IdeaEvaluated",
    "MarketAnalysisReady",
    "SchemeAlert",
    "System"
];

export const buildNotificationPayload = ({
    userId,
    type,
    title,
    message,
    relatedEntityType = null,
    relatedEntityId = null
}) => {
    if (!userId || !NOTIFICATION_TYPES.includes(type)) {
        return { error: "Invalid notification recipient or type." };
    }

    const cleanTitle = String(title || "").trim().slice(0, 120);
    const cleanMessage = String(message || "").trim().slice(0, 500);

    if (!cleanTitle || !cleanMessage) {
        return { error: "Notification title and message are required." };
    }

    return {
        data: {
            userId,
            type,
            title: cleanTitle,
            message: cleanMessage,
            relatedEntityType: relatedEntityType
                ? String(relatedEntityType).trim().slice(0, 40)
                : null,
            relatedEntityId: relatedEntityId || null
        }
    };
};

// Pure helper checking if an existing unread notification already represents the same event
export const isDuplicateNotification = (existingList, candidate) =>
    existingList.some(
        (n) =>
            n.userId === candidate.userId &&
            n.type === candidate.type &&
            (n.relatedEntityType || null) === (candidate.relatedEntityType || null) &&
            (n.relatedEntityId || null) === (candidate.relatedEntityId || null) &&
            n.isRead === false
    );

// Create a notification while skipping duplicate unread alerts for retries
export const createNotificationIfNotExists = async (client, input) => {
    const built = buildNotificationPayload(input);
    if (built.error) {
        return { created: false, error: built.error };
    }

    const { data } = built;

    if (data.relatedEntityType && data.relatedEntityId) {
        const existing = await client.notification.findFirst({
            where: {
                userId: data.userId,
                type: data.type,
                relatedEntityType: data.relatedEntityType,
                relatedEntityId: data.relatedEntityId,
                isRead: false
            },
            select: { id: true }
        });

        if (existing) {
            return { created: false, skippedDuplicate: true, notificationId: existing.id };
        }
    }

    const notification = await client.notification.create({ data });
    return { created: true, notification };
};

// Non-throwing wrapper so notification failures NEVER fail a completed business operation
export const createNotificationSafely = async (input) => {
    try {
        return await createNotificationIfNotExists(prisma, input);
    } catch (error) {
        console.error("Notification creation skipped:", error.message);
        return { created: false, reason: "error" };
    }
};

export const getUnreadNotificationCount = async (userId) =>
    prisma.notification.count({
        where: {
            userId,
            isRead: false
        }
    });
