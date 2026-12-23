
import express from "express";

import {
    getMyProfile,
    updateProfile,
    changePassword
} from "../controllers/userController.js";

import {
    protect,
    adminOnly
} from "../middleware/authMiddleware.js";

const router = express.Router();

// CUSTOMER AND ADMIN: Get logged-in user profile
router.get("/profile", protect, getMyProfile);

// CUSTOMER AND ADMIN: Update profile
router.put("/profile", protect, updateProfile);

// CUSTOMER AND ADMIN: Change password
router.put("/change-password", protect, changePassword);

// ADMIN ONLY: Test admin access
router.get("/admin-test", protect, adminOnly, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome Admin! Access granted."
    });
});

export default router;
