
import "dotenv/config";
console.log("[SUPABASE DEBUG]", {
    urlLoaded: Boolean(process.env.SUPABASE_URL?.trim()),
    secretLoaded: Boolean(process.env.SUPABASE_SECRET_KEY?.trim()),
    configured: Boolean(
        process.env.SUPABASE_URL?.trim() &&
        process.env.SUPABASE_SECRET_KEY?.trim()
    )
});
import express from "express";
import cors from "cors";
import { disconnectPrisma } from "./config/prisma.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import businessRoutes from "./routes/businessRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import financeRoutes from "./routes/financeRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import schemeRoutes from "./routes/schemeRoutes.js";
import ideaRoutes from "./routes/ideaRoutes.js";
import marketRoutes from "./routes/marketRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import knowledgeBaseRoutes from "./routes/knowledgeBaseRoutes.js";

const app = express();

const DEFAULT_DEV_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
    "http://localhost:5175",
    "http://127.0.0.1:5175",
    "http://localhost:3000",
    "http://127.0.0.1:3000"
];

export const getAllowedCorsOrigins = () => {
    const rawList = [
        ...(process.env.CORS_ALLOWED_ORIGINS || "").split(","),
        process.env.FRONTEND_URL || ""
    ]
        .map((s) => s.trim().replace(/\/+$/, ""))
        .filter(Boolean);

    if (process.env.NODE_ENV === "production") {
        return [...new Set(rawList.filter((origin) => origin !== "*"))];
    }

    return [...new Set([...DEFAULT_DEV_ORIGINS, ...rawList])];
};

const corsOptions = {
    origin: (origin, callback) => {
        // Allow server-to-server, Postman, and curl requests with no Origin header
        if (!origin) return callback(null, true);
        const normalized = origin.trim().replace(/\/+$/, "");
        const allowed = getAllowedCorsOrigins();
        if (allowed.includes(normalized)) {
            return callback(null, true);
        }
        const err = new Error("Origin not allowed by CORS policy.");
        err.status = 403;
        return callback(err);
    },
    credentials: true
};

// Middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));

// Main route
app.get("/", (req, res) => {
    res.send("Vyapaar Mitra Backend is Running!");
});

// Authentication routes
app.use("/api/auth", authRoutes);
// User routes
app.use("/api/users", userRoutes);
// Business routes
app.use("/api/business", businessRoutes);
// Admin routes
app.use("/api/admin", adminRoutes);
// Finance routes
app.use("/api/finance", financeRoutes);
// AI routes
app.use("/api/ai", aiRoutes);
// Scheme routes
app.use("/api/schemes", schemeRoutes);
// Business idea routes
app.use("/api/ideas", ideaRoutes);
// Market analysis routes
app.use("/api/market", marketRoutes);
// In-app notification routes
app.use("/api/notifications", notificationRoutes);
// Customer feedback & public approved testimonials
app.use("/api/feedback", feedbackRoutes);
// Admin Knowledge Base & RAG ingestion routes
app.use("/api/admin/knowledge-base", knowledgeBaseRoutes);

// 404 handler for unmatched routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found."
    });
});

// Malformed JSON, CORS and fallback error handler
app.use((err, req, res, next) => {
    if (err?.status === 403 && err?.message === "Origin not allowed by CORS policy.") {
        return res.status(403).json({
            success: false,
            message: "Origin not allowed by CORS policy."
        });
    }

    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON payload."
        });
    }

    console.error("Unhandled Server Error:", err?.message || err);
    return res.status(500).json({
        success: false,
        message: "Internal server error."
    });
});

// Start server without opening an eager Neon connection on boot (lazy pool).
const PORT = process.env.PORT || 8000;
const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

// Graceful shutdown
let isShuttingDown = false;
const shutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log(`Received ${signal}. Shutting down gracefully...`);

    server.close(async () => {
        try {
            await disconnectPrisma();
            console.log("Database pool closed.");
        } catch (error) {
            console.error("Error closing database pool:", error.message);
        } finally {
            process.exit(0);
        }
    });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
