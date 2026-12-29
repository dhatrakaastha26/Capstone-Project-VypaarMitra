
import express from "express";

import {
    getPendingBusinesses,
    updateBusinessVerification,
    getAllBusinesses
} from "../controllers/businessController.js";

import {
    getDashboardStats,
    getAllUsers,
    updateUserStatus
} from "../controllers/adminController.js";

import {
    getAllFeedbackAdmin,
    updateFeedbackStatusAdmin,
    updateFeedbackVisibilityAdmin
} from "../controllers/feedbackController.js";

import {
    protect,
    adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// ADMIN DASHBOARD STATISTICS
router.get(
    "/dashboard-stats",
    protect,
    adminOnly,
    getDashboardStats
);

// GET ALL REGISTERED CUSTOMERS
router.get(
    "/users",
    protect,
    adminOnly,
    getAllUsers
);

// ACTIVATE OR DEACTIVATE A CUSTOMER ACCOUNT
router.patch(
    "/users/:id/status",
    protect,
    adminOnly,
    updateUserStatus
);

// GET ALL BUSINESSES
router.get(
    "/businesses",
    protect,
    adminOnly,
    getAllBusinesses
);

// GET PENDING BUSINESS REGISTRATIONS
router.get(
    "/businesses/pending",
    protect,
    adminOnly,
    getPendingBusinesses
);

// APPROVE OR REJECT A BUSINESS
router.put(
    "/businesses/:id/verification",
    protect,
    adminOnly,
    updateBusinessVerification
);

// ADMIN FEEDBACK MODERATION
router.get("/feedback", protect, adminOnly, getAllFeedbackAdmin);
router.patch("/feedback/:id/status", protect, adminOnly, updateFeedbackStatusAdmin);
router.patch("/feedback/:id/visibility", protect, adminOnly, updateFeedbackVisibilityAdmin);

export default router;
