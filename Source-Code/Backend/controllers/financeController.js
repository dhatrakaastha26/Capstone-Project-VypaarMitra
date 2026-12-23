import mongoose from "mongoose";
import Finance from "../models/Finance.js";
import Business from "../models/Business.js";

// ADD INDIVIDUAL INCOME OR EXPENSE
export const addFinanceRecord = async (req, res) => {
    try {
        const {
            businessId,
            transactionType,
            category,
            amount,
            description,
            transactionDate,
            paymentMethod
        } = req.body;

        if (!businessId || !transactionType || !category || amount === undefined) {
            return res.status(400).json({
                success: false,
                message: "Business, transaction type, category and amount are required."
            });
        }

        if (!["Income", "Expense"].includes(transactionType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid transaction type."
            });
        }

        const business = await Business.findOne({
            _id: businessId,
            owner: req.user._id
        });

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found or access denied."
            });
        }

        const record = await Finance.create({
            business: business._id,
            owner: req.user._id,
            entryType: "Individual",
            transactionType,
            category,
            amount,
            description,
            transactionDate,
            paymentMethod
        });

        return res.status(201).json({
            success: true,
            message: "Financial record added successfully.",
            record
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};


// ADD DAILY INCOME AND EXPENSE SUMMARY
export const addDailySummary = async (req, res) => {
    try {
        const {
            businessId,
            date,
            totalIncome,
            totalExpenses
        } = req.body;

        if (!businessId || !date ||
            totalIncome === undefined || totalExpenses === undefined) {
            return res.status(400).json({
                success: false,
                message: "Business, date, total income and total expenses are required."
            });
        }

        const income = Number(totalIncome);
        const expenses = Number(totalExpenses);

        if (
            !Number.isFinite(income) ||
            !Number.isFinite(expenses) ||
            income < 0 ||
            expenses < 0 ||
            (income === 0 && expenses === 0)
        ) {
            return res.status(400).json({
                success: false,
                message: "Enter valid non-negative amounts. At least one amount must be greater than zero."
            });
        }

        const business = await Business.findOne({
            _id: businessId,
            owner: req.user._id
        });

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found or access denied."
            });
        }

        const records = [];

        if (income > 0) {
            records.push({
                business: business._id,
                owner: req.user._id,
                entryType: "DailySummary",
                transactionType: "Income",
                category: "Daily Income",
                amount: income,
                transactionDate: date
            });
        }

        if (expenses > 0) {
            records.push({
                business: business._id,
                owner: req.user._id,
                entryType: "DailySummary",
                transactionType: "Expense",
                category: "Daily Expenses",
                amount: expenses,
                transactionDate: date
            });
        }

        const savedRecords = await Finance.insertMany(records);

        return res.status(201).json({
            success: true,
            message: "Daily financial summary added successfully.",
            records: savedRecords
        });

    } catch (error) {
        return res.status(400).json({
            success: false,
            message: error.message
        });
    }
};
// GET USER'S FINANCIAL RECORDS
export const getFinanceRecords = async (req, res) => {
    try {
        const records = await Finance.find({
            owner: req.user._id
        })
            .populate("business", "businessName")
            .sort({ transactionDate: -1 });

        return res.status(200).json({
            success: true,
            count: records.length,
            records
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// GET FINANCIAL SUMMARY
export const getFinanceSummary = async (req, res) => {
    try {
        const { businessId } = req.query;

        if (!businessId) {
            return res.status(400).json({
                success: false,
                message: "Business ID is required."
            });
        }

        const business = await Business.findOne({
            _id: businessId,
            owner: req.user._id
        });

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found or access denied."
            });
        }

        const summary = await Finance.aggregate([
            {
                $match: {
                    business: business._id,
                    owner: req.user._id
                }
            },
            {
                $group: {
                    _id: "$transactionType",
                    total: { $sum: "$amount" }
                }
            }
        ]);

        const totalIncome =
            summary.find(item => item._id === "Income")?.total || 0;

        const totalExpenses =
            summary.find(item => item._id === "Expense")?.total || 0;

        const netProfit = totalIncome - totalExpenses;

        return res.status(200).json({
            success: true,
            summary: {
                totalIncome,
                totalExpenses,
                netProfit,
                status: netProfit > 0
                    ? "Profit"
                    : netProfit < 0
                        ? "Loss"
                        : "Break-even"
            }
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
// GET MONTHLY FINANCIAL REPORT
export const getMonthlyReport = async (req, res) => {
    try {
        const { businessId, year } = req.query;

        if (!businessId || !year) {
            return res.status(400).json({
                success: false,
                message: "Business ID and year are required."
            });
        }

        const selectedYear = Number(year);

        if (
            !Number.isInteger(selectedYear) ||
            selectedYear < 2000 ||
            selectedYear > 2100
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid year."
            });
        }

        const business = await Business.findOne({
            _id: businessId,
            owner: req.user._id
        });

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found or access denied."
            });
        }

        const report = await Finance.aggregate([
            {
                $match: {
                    business: business._id,
                    owner: req.user._id,
                    transactionDate: {
                        $gte: new Date(Date.UTC(selectedYear, 0, 1)),
                        $lt: new Date(Date.UTC(selectedYear + 1, 0, 1))
                    }
                }
            },
            {
                $group: {
                    _id: {
                        month: { $month: "$transactionDate" },
                        type: "$transactionType"
                    },
                    total: { $sum: "$amount" }
                }
            },
            {
                $sort: { "_id.month": 1 }
            }
        ]);

        const monthlyData = Array.from({ length: 12 }, (_, index) => {
            const month = index + 1;

            const income = report.find(
                item => item._id.month === month &&
                        item._id.type === "Income"
            )?.total || 0;

            const expenses = report.find(
                item => item._id.month === month &&
                        item._id.type === "Expense"
            )?.total || 0;

            return {
                month,
                totalIncome: income,
                totalExpenses: expenses,
                netProfit: income - expenses
            };
        });

        return res.status(200).json({
            success: true,
            year: selectedYear,
            monthlyData
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// UPDATE INDIVIDUAL FINANCE RECORD
export const updateFinanceRecord = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid finance record ID."
            });
        }

        const record = await Finance.findOne({
            _id: id,
            owner: req.user._id,
            entryType: "Individual"
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Individual finance record not found or access denied."
            });
        }

        const allowedFields = [
            "transactionType",
            "category",
            "amount",
            "description",
            "transactionDate",
            "paymentMethod"
        ];

        const fieldsToUpdate = Object.keys(req.body).filter(
            field => allowedFields.includes(field)
        );

        if (fieldsToUpdate.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid fields to update."
            });
        }

        fieldsToUpdate.forEach(field => {
            record[field] = req.body[field];
        });

        await record.save();

        return res.status(200).json({
            success: true,
            message: "Finance record updated successfully.",
            record
        });

    } catch (error) {
        if (
            error.name === "ValidationError" ||
            error.name === "CastError"
        ) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Unable to update finance record."
        });
    }
};


// DELETE INDIVIDUAL FINANCE RECORD
export const deleteFinanceRecord = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid finance record ID."
            });
        }

        const record = await Finance.findOne({
            _id: id,
            owner: req.user._id,
            entryType: "Individual"
        });

        if (!record) {
            return res.status(404).json({
                success: false,
                message: "Individual finance record not found or access denied."
            });
        }

        await Finance.deleteOne({ _id: record._id });

        return res.status(200).json({
            success: true,
            message: "Finance record deleted successfully."
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to delete finance record."
        });
    }
};
