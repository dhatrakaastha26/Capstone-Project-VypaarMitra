
import jwt from "jsonwebtoken";
import prisma from "../config/prisma.js";
import { isValidUUID } from "../utils/validators.js";
import { isDatabaseConnectivityError } from "../utils/prismaError.js";

// Compare JWT tokenVersion claim against current DB tokenVersion.
// Existing JWTs issued before tokenVersion rollout (claim undefined) are treated as version 0.
export const isTokenVersionValid = (decoded, currentVersion) => {
    const claim = decoded?.tokenVersion;
    if (claim === undefined) {
        return currentVersion === 0;
    }
    if (typeof claim !== "number" || !Number.isInteger(claim) || claim < 0) {
        return false;
    }
    return claim === currentVersion;
};

// VERIFY USER TOKEN
export const protect = async (req, res, next) => {
    try {
        // 1. Get token from request headers
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Please login first."
            });
        }

        const token = authHeader.slice(7).trim();

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Please login first."
            });
        }

        if (!process.env.JWT_SECRET) {
            console.error("Auth Middleware Error: JWT_SECRET is not configured.");
            return res.status(500).json({
                success: false,
                message: "Authentication service is misconfigured."
            });
        }

        // 2. Verify JWT token
        let decoded;
        try {
            decoded = jwt.verify(token, process.env.JWT_SECRET);
        } catch {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired authentication token."
            });
        }

        // 3. Validate UUID before querying PostgreSQL
        if (!isValidUUID(decoded?.id)) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired authentication token."
            });
        }

        // 4. Find user in database (password omitted; tokenVersion checked internally only)
        const user = await prisma.user.findUnique({
            where: { id: decoded.id },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
                onboardingJourney: true,
                preferredLanguage: true,
                onboardingCompletedAt: true,
                tokenVersion: true
            }
        });

        if (!user || !user.isActive) {
            return res.status(401).json({
                success: false,
                message: "User not found or account is inactive."
            });
        }

        // 5. Enforce tokenVersion (invalidates sessions after password change/reset/deactivation)
        if (!isTokenVersionValid(decoded, user.tokenVersion)) {
            return res.status(401).json({
                success: false,
                message: "Session has expired. Please login again."
            });
        }

        // 6. Strip tokenVersion before attaching user to request
        const { tokenVersion: _tokenVersion, ...safeUser } = user;
        req.user = safeUser;

        // 7. Allow access to next middleware or route
        next();

    } catch (error) {
        if (isDatabaseConnectivityError(error)) {
            console.error("Auth Middleware DB connectivity error:", error.code);
            return res.status(503).json({
                success: false,
                message: "Database service is temporarily unavailable. Please try again."
            });
        }

        console.error("Auth Middleware Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to verify authentication right now."
        });
    }
};

// ADMIN ACCESS ONLY
export const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === "admin") {
        return next();
    }

    return res.status(403).json({
        success: false,
        message: "Access denied. Admin permission required."
    });
};
