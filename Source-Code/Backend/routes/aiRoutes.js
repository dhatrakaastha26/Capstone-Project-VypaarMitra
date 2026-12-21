
import express from "express";
import { askBusinessAdvisor } from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Ask AI Business Advisor
router.post("/ask", protect, askBusinessAdvisor);

export default router;
