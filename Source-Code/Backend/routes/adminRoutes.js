
import express from "express";

import {
    getPendingBusinesses,
    updateBusinessVerification
} from "../controllers/businessController.js";

import {
    protect,
    adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all pending business registrations
router.get(
    "/businesses/pending",
    protect,
    adminOnly,
    getPendingBusinesses
);

// Approve or reject a business
router.put(
    "/businesses/:id/verification",
    protect,
    adminOnly,
    updateBusinessVerification
);

export default router;
