
import express from "express";

import {
    getRecommendedSchemesForUser,
    getAllSchemes,
    getSchemeById,
    addScheme,
    updateScheme,
    deleteScheme,
    searchSchemes,
    saveScheme,
    getSavedSchemes,
    removeSavedScheme,
    getAllSchemesAdmin,
    updateSchemeStatus,
    updateSchemeConditions,
    linkSchemeDocuments,
    checkSchemeEligibility,
    getEligibilityHistory,
    askSchemeRagAdvisor
} from "../controllers/schemeController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { aiRateLimiter } from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

// GET ALL ACTIVE SCHEMES
router.get("/", protect, getAllSchemes);

// ADMIN: LIST ALL SCHEMES (including Draft, Inactive, Expired)
router.get("/admin/all", protect, adminOnly, getAllSchemesAdmin);

// GET RECOMMENDED SCHEMES
router.get("/recommended", protect, getRecommendedSchemesForUser);

// SEARCH AND FILTER SCHEMES
router.get("/search", protect, searchSchemes);

// ELIGIBILITY HISTORY & RAG Q&A (static paths before /:id)
router.get("/eligibility/history", protect, getEligibilityHistory);
router.post("/rag/ask", protect, aiRateLimiter, askSchemeRagAdvisor);

// GET SAVED SCHEMES
router.get("/saved", protect, getSavedSchemes);

// SAVE SCHEME
router.post("/save/:id", protect, saveScheme);

// REMOVE SAVED SCHEME
router.delete("/saved/:id", protect, removeSavedScheme);

// DETERMINISTIC ELIGIBILITY CHECK FOR A SCHEME
router.post("/:id/check-eligibility", protect, checkSchemeEligibility);

// GET SINGLE SCHEME
router.get("/:id", protect, getSchemeById);

// ADD SCHEME (ADMIN ONLY)
router.post("/", protect, adminOnly, addScheme);

// UPDATE SCHEME (ADMIN ONLY)
router.put("/:id", protect, adminOnly, updateScheme);
router.patch("/:id/status", protect, adminOnly, updateSchemeStatus);
router.put("/:id/conditions", protect, adminOnly, updateSchemeConditions);
router.put("/:id/documents", protect, adminOnly, linkSchemeDocuments);

// DELETE SCHEME (ADMIN ONLY)
router.delete("/:id", protect, adminOnly, deleteScheme);

export default router;
