import express from "express";
import {
    registerUser,
    loginUser,
    forgotPassword,
    resetPassword
} from "../controllers/authController.js";

import {
    authRateLimiter,
    passwordResetRateLimiter
} from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

// Registration API
router.post("/register", authRateLimiter, registerUser);

// Login API
router.post("/login", authRateLimiter, loginUser);

// Password reset APIs
router.post("/forgot-password", passwordResetRateLimiter, forgotPassword);
router.post("/reset-password", passwordResetRateLimiter, resetPassword);

export default router;