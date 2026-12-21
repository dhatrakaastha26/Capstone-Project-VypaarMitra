
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import businessRoutes from "./routes/businessRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import financeRoutes from "./routes/financeRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import schemeRoutes from "./routes/schemeRoutes.js";
dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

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
// Start server
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 8000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
