
import express from "express";

import {
    getPendingBusinesses,
    updateBusinessVerification,
    getAllBusinesses
} from "../controllers/businessController.js";

import {
    getDashboardStats,
    getAllUsers
} from "../controllers/adminController.js";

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

export default router;
