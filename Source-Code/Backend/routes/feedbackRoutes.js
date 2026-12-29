import express from "express";
import {
    submitFeedback,
    getMyFeedback,
    getPublicFeedback
} from "../controllers/feedbackController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public — latest admin-approved feedback ONLY (no personal info)
router.get("/public", getPublicFeedback);

// Customer — submit and view own feedback
router.post("/", protect, submitFeedback);
router.get("/my", protect, getMyFeedback);

export default router;
