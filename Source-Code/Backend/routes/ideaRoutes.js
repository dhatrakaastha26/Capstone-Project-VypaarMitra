import express from "express";
import {
    createIdea,
    getMyIdeas,
    getIdeaById,
    updateIdea,
    generateIdeas,
    evaluateIdea,
    getIdeaEvaluations,
    archiveIdea,
    permanentlyDeleteIdea,
    convertIdeaToBusiness
} from "../controllers/ideaController.js";
import { protect } from "../middleware/authMiddleware.js";
import { aiRateLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

// Static routes MUST be placed before /:id
router.post("/generate", protect, aiRateLimiter, generateIdeas);

router.post("/", protect, createIdea);
router.get("/", protect, getMyIdeas);

router.get("/:id/evaluations", protect, getIdeaEvaluations);
router.post("/:id/evaluate", protect, aiRateLimiter, evaluateIdea);
router.post("/:id/convert-to-business", protect, convertIdeaToBusiness);
router.delete("/:id/permanent", protect, permanentlyDeleteIdea);

router.get("/:id", protect, getIdeaById);
router.put("/:id", protect, updateIdea);
router.delete("/:id", protect, archiveIdea);

export default router;
