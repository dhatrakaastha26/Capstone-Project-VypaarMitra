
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
    removeSavedScheme
} from "../controllers/schemeController.js";

import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET ALL ACTIVE SCHEMES
router.get("/", protect, getAllSchemes);

// GET RECOMMENDED SCHEMES
router.get("/recommended", protect, getRecommendedSchemesForUser);

// SEARCH AND FILTER SCHEMES
router.get("/search", protect, searchSchemes);

// GET SAVED SCHEMES
router.get("/saved", protect, getSavedSchemes);

// SAVE SCHEME
router.post("/save/:id", protect, saveScheme);

// REMOVE SAVED SCHEME
router.delete("/saved/:id", protect, removeSavedScheme);

// GET SINGLE SCHEME
router.get("/:id", protect, getSchemeById);

// ADD SCHEME (ADMIN ONLY)
router.post("/", protect, adminOnly, addScheme);

// UPDATE SCHEME (ADMIN ONLY)
router.put("/:id", protect, adminOnly, updateScheme);

// DELETE SCHEME (ADMIN ONLY)
router.delete("/:id", protect, adminOnly, deleteScheme);

export default router;
