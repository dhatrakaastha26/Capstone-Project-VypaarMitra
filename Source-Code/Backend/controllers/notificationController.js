import prisma from "../config/prisma.js";
import { isValidUUID, parsePagination } from "../utils/validators.js";
import { formatNotification } from "../utils/mappers.js";
import { getUnreadNotificationCount } from "../services/notificationService.js";
import { handlePrismaError } from "../utils/prismaError.js";

// GET /api/notifications (paginated list + accurate unreadCount)
export const listNotifications = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ success: false, message: pagination.error });
        }

        const where = { userId: req.user.id };

        if (req.query.isRead !== undefined) {
            if (req.query.isRead !== "true" && req.query.isRead !== "false") {
                return res.status(400).json({
                    success: false,
                    message: "isRead filter must be 'true' or 'false'."
                });
            }
            where.isRead = req.query.isRead === "true";
        }

        const [fetched, unreadCount] = await Promise.all([
            prisma.notification.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip: pagination.skip,
                take: pagination.enabled ? pagination.take + 1 : pagination.take
            }),
            getUnreadNotificationCount(req.user.id)
        ]);

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const notifications = (
            hasMore ? fetched.slice(0, pagination.take) : fetched
        ).map(formatNotification);

        const response = {
            success: true,
            count: notifications.length,
            unreadCount,
            notifications
        };

        if (pagination.enabled) {
            response.pagination = {
                page: pagination.page,
                limit: pagination.limit,
                hasMore
            };
        }

        return res.status(200).json(response);

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch notifications.",
            "List Notifications Error"
        );
    }
};

// GET /api/notifications/unread-count
export const getUnreadCount = async (req, res) => {
    try {
        const unreadCount = await getUnreadNotificationCount(req.user.id);
        return res.status(200).json({
            success: true,
            unreadCount
        });
    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch unread notification count.",
            "Unread Count Error"
        );
    }
};

// PATCH /api/notifications/read-all
export const markAllNotificationsRead = async (req, res) => {
    try {
        const result = await prisma.notification.updateMany({
            where: {
                userId: req.user.id,
                isRead: false
            },
            data: {
                isRead: true,
                readAt: new Date()
            }
        });

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read.",
            updatedCount: result.count,
            unreadCount: 0
        });
    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to mark notifications as read.",
            "Mark All Read Error"
        );
    }
};

// PATCH /api/notifications/:id/read
export const markNotificationRead = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid notification ID." });
        }

        const existing = await prisma.notification.findFirst({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (!existing) {
            return res.status(404).json({
                success: false,
                message: "Notification not found or access denied."
            });
        }

        const updated = existing.isRead
            ? existing
            : await prisma.notification.update({
                  where: { id: existing.id, userId: req.user.id },
                  data: { isRead: true, readAt: new Date() }
              });

        return res.status(200).json({
            success: true,
            message: "Notification marked as read.",
            notification: formatNotification(updated)
        });
    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to update notification.",
            "Mark Notification Read Error"
        );
    }
};

// DELETE /api/notifications/:id
export const deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid notification ID." });
        }

        const result = await prisma.notification.deleteMany({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (result.count === 0) {
            return res.status(404).json({
                success: false,
                message: "Notification not found or access denied."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully."
        });
    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to delete notification.",
            "Delete Notification Error"
        );
    }
};
