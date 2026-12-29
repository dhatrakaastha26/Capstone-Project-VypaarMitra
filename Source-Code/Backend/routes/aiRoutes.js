import express from "express";
import {
    askBusinessAdvisor,
    createConversation,
    listConversations,
    getConversationById,
    getConversationMessages,
    sendConversationMessage,
    updateConversation,
    deleteConversation,
    translateContent,
    listMemories,
    getMemoryById,
    createMemory,
    updateMemory,
    confirmMemory,
    deleteMemory
} from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";
import { aiRateLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

// Existing AI Business Advisor endpoint (backward-compatible)
router.post("/ask", protect, aiRateLimiter, askBusinessAdvisor);

// Conversation management routes (static segments before parameterized)
router.post("/conversations", protect, createConversation);
router.get("/conversations", protect, listConversations);
router.get("/conversations/:id/messages", protect, getConversationMessages);
router.post("/conversations/:id/messages", protect, aiRateLimiter, sendConversationMessage);
router.get("/conversations/:id", protect, getConversationById);
router.patch("/conversations/:id", protect, updateConversation);
router.delete("/conversations/:id", protect, deleteConversation);

// Controlled dynamic display translation (in-memory cached)
router.post("/translate", protect, aiRateLimiter, translateContent);

// Shared user memory routes (static segments before parameterized)
router.get("/memories", protect, listMemories);
router.post("/memories", protect, createMemory);
router.get("/memories/:id", protect, getMemoryById);
router.put("/memories/:id", protect, updateMemory);
router.post("/memories/:id/confirm", protect, confirmMemory);
router.delete("/memories/:id", protect, deleteMemory);

export default router;
