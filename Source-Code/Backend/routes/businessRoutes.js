
import express from "express";

import {
    registerBusiness,
    getMyBusiness,
    updateBusiness,
    deleteBusiness
} from "../controllers/businessController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", protect, registerBusiness);

router.get("/my-businesses", protect, getMyBusiness);

router.put("/:id", protect, updateBusiness);

router.delete("/:id", protect, deleteBusiness);

export default router;
