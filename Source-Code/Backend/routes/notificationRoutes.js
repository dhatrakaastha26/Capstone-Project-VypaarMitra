import express from "express";
import {
    listNotifications,
    getUnreadCount,
    markAllNotificationsRead,
    markNotificationRead,
    deleteNotification
} from "../controllers/notificationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Static routes MUST be placed before /:id
router.get("/unread-count", protect, getUnreadCount);
router.patch("/read-all", protect, markAllNotificationsRead);

router.get("/", protect, listNotifications);
router.patch("/:id/read", protect, markNotificationRead);
router.delete("/:id", protect, deleteNotification);

export default router;
