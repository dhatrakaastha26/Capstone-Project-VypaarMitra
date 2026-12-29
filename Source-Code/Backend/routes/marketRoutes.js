import express from "express";
import {
    analyzeMarket,
    listMarketAnalyses,
    getMarketAnalysisById
} from "../controllers/marketController.js";
import { protect } from "../middleware/authMiddleware.js";
import { aiRateLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

router.post("/analyze", protect, aiRateLimiter, analyzeMarket);
router.get("/analyses", protect, listMarketAnalyses);
router.get("/analyses/:id", protect, getMarketAnalysisById);

export default router;
