
import express from "express";

import {
    addFinanceRecord,
    addDailySummary,
    getFinanceRecords,
    getFinanceSummary,
    getMonthlyReport,
    getFinanceForecast,
    getSalesPrediction,
    trainSalesPrediction,
    updateFinanceRecord,
    deleteFinanceRecord
} from "../controllers/financeController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Add individual income or expense
router.post("/add", protect, addFinanceRecord);

// Add daily income and expense summary
router.post("/daily-summary", protect, addDailySummary);

// View financial records
router.get("/records", protect, getFinanceRecords);

// Get total income, expenses and profit/loss
router.get("/summary", protect, getFinanceSummary);

// Get monthly financial report
router.get("/monthly-report", protect, getMonthlyReport);

// Get deterministic financial forecast (must stay above /:id)
router.get("/forecast", protect, getFinanceForecast);

// Get ML-based 7-day sales prediction (must stay above /:id)
router.get("/sales-prediction", protect, getSalesPrediction);

// Force retrain ML sales prediction model and return 7-day forecast (must stay above /:id)
router.post("/sales-prediction/train", protect, trainSalesPrediction);

// Update individual finance record
router.put("/:id", protect, updateFinanceRecord);

// Delete individual finance record
router.delete("/:id", protect, deleteFinanceRecord);

export default router;
