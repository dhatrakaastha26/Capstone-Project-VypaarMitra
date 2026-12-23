import express from "express";

import {
    registerBusiness,
    getMyBusiness,
    getBusinessById,
    updateBusiness,
    deleteBusiness
} from "../controllers/businessController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// CUSTOMER BUSINESS ROUTES

router.post("/register", protect, registerBusiness);

router.get("/my-businesses", protect, getMyBusiness);

router.get("/:id", protect, getBusinessById);

router.put("/:id", protect, updateBusiness);

router.delete("/:id", protect, deleteBusiness);

export default router;