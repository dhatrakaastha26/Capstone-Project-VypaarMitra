import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import {
    validateName,
    validateEmail,
    validatePhone,
    validatePassword
} from "../utils/validators.js";
import { formatUser } from "../utils/mappers.js";
import { handlePrismaError, isPrismaErrorCode } from "../utils/prismaError.js";
import {
    isEmailConfigured,
    sendPasswordResetEmail
} from "../services/emailService.js";

const GENERIC_FORGOT_PASSWORD_MESSAGE =
    "If an account with that email exists, a password reset link has been sent.";

const RESET_TOKEN_INVALID_MESSAGE =
    "Invalid or expired password reset token.";

export const generateResetToken = () =>
    crypto.randomBytes(32).toString("hex");

export const hashResetToken = (rawToken) =>
    crypto.createHash("sha256").update(rawToken).digest("hex");

export const getResetExpiryMinutes = () => {
    const parsed = Number.parseInt(
        process.env.PASSWORD_RESET_TOKEN_EXPIRES_MINUTES || "",
        10
    );
    if (Number.isInteger(parsed) && parsed >= 5 && parsed <= 120) {
        return parsed;
    }
    return 30;
};

// REGISTER USER
export const registerUser = async (req, res) => {
    try {
        const { name, email, password, phone } = req.body || {};

        if (!name || !email || !password || !phone) {
            return res.status(400).json({
                success: false,
                message: "All fields are required."
            });
        }

        const nameCheck = validateName(name);
        if (nameCheck.error) {
            return res.status(400).json({ success: false, message: nameCheck.error });
        }

        const emailCheck = validateEmail(email);
        if (emailCheck.error) {
            return res.status(400).json({ success: false, message: emailCheck.error });
        }

        const passwordCheck = validatePassword(password);
        if (passwordCheck.error) {
            return res.status(400).json({ success: false, message: passwordCheck.error });
        }

        const phoneCheck = validatePhone(phone);
        if (phoneCheck.error) {
            return res.status(400).json({ success: false, message: phoneCheck.error });
        }

        if (!process.env.JWT_SECRET) {
            console.error("Registration Error: JWT_SECRET is not configured.");
            return res.status(500).json({
                success: false,
                message: "Authentication service is misconfigured."
            });
        }

        const hashedPassword = await bcrypt.hash(passwordCheck.value, 12);

        const newUser = await prisma.user.create({
            data: {
                name: nameCheck.value,
                email: emailCheck.value,
                password: hashedPassword,
                phone: phoneCheck.value,
                role: "customer"
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                tokenVersion: true
            }
        });

        const token = jwt.sign(
            {
                id: newUser.id,
                role: newUser.role,
                tokenVersion: newUser.tokenVersion
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        return res.status(201).json({
            success: true,
            message: "Registration successful!",
            token,
            user: formatUser(newUser)
        });

    } catch (error) {
        if (isPrismaErrorCode(error, "P2002")) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Something went wrong during registration.",
            "Registration Error"
        );
    }
};

// LOGIN USER
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        if (typeof email !== "string" || typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Email and password must be valid text values."
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("Login Error: JWT_SECRET is not configured.");
            return res.status(500).json({
                success: false,
                message: "Authentication service is misconfigured."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await prisma.user.findUnique({
            where: { email: normalizedEmail },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
                password: true,
                tokenVersion: true
            }
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is currently inactive."
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role,
                tokenVersion: user.tokenVersion
            },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        return res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            user: formatUser(user)
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Something went wrong during login.",
            "Login Error"
        );
    }
};

// FORGOT PASSWORD (single-use expiring email link; SHA-256 hash stored only)
export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body || {};

        const emailCheck = validateEmail(email);
        if (emailCheck.error) {
            return res.status(400).json({
                success: false,
                message: emailCheck.error
            });
        }

        // Check SMTP config before touching DB so account existence can never leak
        if (!isEmailConfigured()) {
            console.error("Forgot Password Error: Email service is not configured.");
            return res.status(503).json({
                success: false,
                message: "Password reset email service is currently unavailable."
            });
        }

        const user = await prisma.user.findUnique({
            where: { email: emailCheck.value },
            select: {
                id: true,
                email: true,
                isActive: true
            }
        });

        // Always return generic response if account is missing or inactive
        if (!user || !user.isActive) {
            return res.status(200).json({
                success: true,
                message: GENERIC_FORGOT_PASSWORD_MESSAGE
            });
        }

        const rawToken = generateResetToken();
        const tokenHash = hashResetToken(rawToken);
        const expiresMinutes = getResetExpiryMinutes();
        const now = new Date();
        const expiresAt = new Date(now.getTime() + expiresMinutes * 60 * 1000);

        const createdToken = await prisma.$transaction(async (tx) => {
            await tx.passwordResetToken.updateMany({
                where: {
                    userId: user.id,
                    usedAt: null
                },
                data: { usedAt: now }
            });

            return tx.passwordResetToken.create({
                data: {
                    userId: user.id,
                    tokenHash,
                    expiresAt
                },
                select: { id: true }
            });
        });

        const baseFrontendUrl = (
            process.env.FRONTEND_URL || "http://localhost:5173"
        ).replace(/\/+$/, "");
        const resetUrl = `${baseFrontendUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

        try {
            await sendPasswordResetEmail(user.email, resetUrl, expiresMinutes);
        } catch {
            // Invalidate the stored hash if email delivery fails (never log rawToken/resetUrl)
            await prisma.passwordResetToken.updateMany({
                where: { id: createdToken.id, usedAt: null },
                data: { usedAt: new Date() }
            });
            return res.status(503).json({
                success: false,
                message: "Unable to send password reset email right now. Please try again later."
            });
        }

        return res.status(200).json({
            success: true,
            message: GENERIC_FORGOT_PASSWORD_MESSAGE
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to process password reset request.",
            "Forgot Password Error"
        );
    }
};

// RESET PASSWORD (consumes single-use hashed token & increments tokenVersion)
export const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body || {};

        if (typeof token !== "string" || token.trim().length < 32) {
            return res.status(400).json({
                success: false,
                message: RESET_TOKEN_INVALID_MESSAGE
            });
        }

        const passwordCheck = validatePassword(newPassword, "New password");
        if (passwordCheck.error) {
            return res.status(400).json({
                success: false,
                message: passwordCheck.error
            });
        }

        const tokenHash = hashResetToken(token.trim());
        const now = new Date();
        const hashedPassword = await bcrypt.hash(passwordCheck.value, 12);

        const outcome = await prisma.$transaction(async (tx) => {
            const record = await tx.passwordResetToken.findUnique({
                where: { tokenHash },
                select: {
                    id: true,
                    userId: true,
                    usedAt: true,
                    expiresAt: true,
                    user: {
                        select: { isActive: true }
                    }
                }
            });

            if (
                !record ||
                record.usedAt !== null ||
                record.expiresAt <= now ||
                !record.user?.isActive
            ) {
                return { invalid: true };
            }

            // Guarded atomic claim prevents concurrent replay of the same token
            const claimed = await tx.passwordResetToken.updateMany({
                where: {
                    id: record.id,
                    usedAt: null,
                    expiresAt: { gt: now }
                },
                data: { usedAt: now }
            });

            if (claimed.count === 0) {
                return { invalid: true };
            }

            await tx.passwordResetToken.updateMany({
                where: {
                    userId: record.userId,
                    usedAt: null
                },
                data: { usedAt: now }
            });

            await tx.user.update({
                where: { id: record.userId },
                data: {
                    password: hashedPassword,
                    tokenVersion: { increment: 1 }
                },
                select: { id: true }
            });

            return { invalid: false };
        });

        if (outcome.invalid) {
            return res.status(400).json({
                success: false,
                message: RESET_TOKEN_INVALID_MESSAGE
            });
        }

        return res.status(200).json({
            success: true,
            message: "Password reset successful. Please log in with your new password."
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to reset password.",
            "Reset Password Error"
        );
    }
};
