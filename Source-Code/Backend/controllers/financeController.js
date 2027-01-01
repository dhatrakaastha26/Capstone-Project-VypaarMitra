import prisma from "../config/prisma.js";
import { getBusinessForecast } from "../services/forecastService.js";
import { getBusinessSalesPrediction } from "../services/salesPredictionService.js";
import {
    isValidUUID,
    TRANSACTION_TYPES,
    validateRequiredText,
    validateOptionalText,
    validateAmount,
    validateNonNegativeAmount,
    parseTransactionDate,
    parsePagination
} from "../utils/validators.js";
import {
    decimalToNumber,
    toPrismaPaymentMethod,
    formatFinance
} from "../utils/mappers.js";
import { handlePrismaError, isPrismaErrorCode } from "../utils/prismaError.js";

// Verify that the business exists, is active, and belongs to the user
const findOwnedActiveBusiness = (businessId, ownerId) =>
    prisma.business.findFirst({
        where: {
            id: businessId,
            ownerId,
            isActive: true
        },
        select: { id: true }
    });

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
        } = req.body || {};

        if (!businessId || !transactionType || !category || amount === undefined) {
            return res.status(400).json({
                success: false,
                message: "Business, transaction type, category and amount are required."
            });
        }

        if (!isValidUUID(businessId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        if (!TRANSACTION_TYPES.includes(transactionType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid transaction type."
            });
        }

        const categoryCheck = validateRequiredText(category, "Category");
        if (categoryCheck.error) {
            return res.status(400).json({ success: false, message: categoryCheck.error });
        }

        const amountCheck = validateAmount(amount);
        if (amountCheck.error) {
            return res.status(400).json({ success: false, message: amountCheck.error });
        }

        const descriptionCheck = validateOptionalText(description, "Description", 300);
        if (descriptionCheck.error) {
            return res.status(400).json({ success: false, message: descriptionCheck.error });
        }

        const dateCheck = parseTransactionDate(transactionDate);
        if (dateCheck.error) {
            return res.status(400).json({ success: false, message: dateCheck.error });
        }

        const paymentCheck = toPrismaPaymentMethod(paymentMethod);
        if (paymentCheck.error) {
            return res.status(400).json({ success: false, message: paymentCheck.error });
        }

        const business = await findOwnedActiveBusiness(businessId, req.user.id);
        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found or access denied."
            });
        }

        const record = await prisma.finance.create({
            data: {
                businessId: business.id,
                ownerId: req.user.id,
                entryType: "Individual",
                transactionType,
                category: categoryCheck.value,
                amount: amountCheck.value.toFixed(2),
                description: descriptionCheck.value ?? null,
                ...(dateCheck.value !== undefined && { transactionDate: dateCheck.value }),
                ...(paymentCheck.value !== undefined && { paymentMethod: paymentCheck.value })
            }
        });

        return res.status(201).json({
            success: true,
            message: "Financial record added successfully.",
            record: formatFinance(record)
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to add financial record.",
            "Add Finance Record Error"
        );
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
        } = req.body || {};

        if (
            !businessId ||
            !date ||
            totalIncome === undefined ||
            totalExpenses === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Business, date, total income and total expenses are required."
            });
        }

        if (!isValidUUID(businessId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        const dateCheck = parseTransactionDate(date);
        if (dateCheck.error || !dateCheck.value) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid date."
            });
        }

        const incomeCheck = validateNonNegativeAmount(totalIncome, "Total income");
        const expensesCheck = validateNonNegativeAmount(totalExpenses, "Total expenses");

        if (
            incomeCheck.error ||
            expensesCheck.error ||
            (incomeCheck.value === 0 && expensesCheck.value === 0)
        ) {
            return res.status(400).json({
                success: false,
                message:
                    "Enter valid non-negative amounts. At least one amount must be greater than zero."
            });
        }

        const business = await findOwnedActiveBusiness(businessId, req.user.id);
        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found or access denied."
            });
        }

        const records = [];

        if (incomeCheck.value > 0) {
            records.push({
                businessId: business.id,
                ownerId: req.user.id,
                entryType: "DailySummary",
                transactionType: "Income",
                category: "Daily Income",
                amount: incomeCheck.value.toFixed(2),
                transactionDate: dateCheck.value
            });
        }

        if (expensesCheck.value > 0) {
            records.push({
                businessId: business.id,
                ownerId: req.user.id,
                entryType: "DailySummary",
                transactionType: "Expense",
                category: "Daily Expenses",
                amount: expensesCheck.value.toFixed(2),
                transactionDate: dateCheck.value
            });
        }

        // Single round trip for 1-2 records
        const savedRecords = await prisma.finance.createManyAndReturn({
            data: records
        });

        return res.status(201).json({
            success: true,
            message: "Daily financial summary added successfully.",
            records: savedRecords.map(formatFinance)
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to add daily financial summary.",
            "Add Daily Summary Error"
        );
    }
};

// GET USER'S FINANCIAL RECORDS
export const getFinanceRecords = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({
                success: false,
                message: pagination.error
            });
        }

        const fetched = await prisma.finance.findMany({
            where: {
                ownerId: req.user.id
            },
            include: {
                business: {
                    select: {
                        id: true,
                        businessName: true,
                        isActive: true
                    }
                }
            },
            orderBy: { transactionDate: "desc" },
            skip: pagination.skip,
            take: pagination.enabled ? pagination.take + 1 : pagination.take
        });

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const records = (hasMore ? fetched.slice(0, pagination.take) : fetched).map((r) => ({
            ...formatFinance(r),
            businessStatus: r.business?.isActive ? "Active" : "Inactive"
        }));

        const response = {
            success: true,
            count: records.length,
            records
        };

        if (pagination.enabled) {
            response.pagination = {
                page: pagination.page,
                limit: pagination.limit,
                hasMore
            };
        }

        return res.status(200).json(response);

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch financial records.",
            "Get Finance Records Error"
        );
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

        if (!isValidUUID(businessId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        const business = await findOwnedActiveBusiness(businessId, req.user.id);
        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found or access denied."
            });
        }

        const grouped = await prisma.finance.groupBy({
            by: ["transactionType"],
            where: {
                businessId: business.id,
                ownerId: req.user.id
            },
            _sum: {
                amount: true
            }
        });

        const totalIncome = decimalToNumber(
            grouped.find((item) => item.transactionType === "Income")?._sum?.amount
        );

        const totalExpenses = decimalToNumber(
            grouped.find((item) => item.transactionType === "Expense")?._sum?.amount
        );

        const netProfit = Math.round((totalIncome - totalExpenses) * 100) / 100;

        return res.status(200).json({
            success: true,
            summary: {
                totalIncome,
                totalExpenses,
                netProfit,
                status:
                    netProfit > 0
                        ? "Profit"
                        : netProfit < 0
                            ? "Loss"
                            : "Break-even"
            }
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch financial summary.",
            "Get Finance Summary Error"
        );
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

        if (!isValidUUID(businessId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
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

        const business = await findOwnedActiveBusiness(businessId, req.user.id);
        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found or access denied."
            });
        }

        // Exact IST (Asia/Kolkata, UTC+05:30) year boundaries converted to UTC
        const startDate = new Date(Date.UTC(selectedYear, 0, 1, -5, -30));
        const endDate = new Date(Date.UTC(selectedYear + 1, 0, 1, -5, -30));

        // transactionDate is TIMESTAMP(3) storing UTC; convert UTC -> Asia/Kolkata before extracting month
        const report = await prisma.$queryRaw`
            SELECT
                EXTRACT(MONTH FROM (("transactionDate" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata'))::int AS month,
                "transactionType" AS type,
                SUM("amount") AS total
            FROM "Finance"
            WHERE "businessId" = ${business.id}::uuid
              AND "ownerId" = ${req.user.id}::uuid
              AND "transactionDate" >= ${startDate}
              AND "transactionDate" < ${endDate}
            GROUP BY month, "transactionType"
            ORDER BY month ASC
        `;

        const monthlyData = Array.from({ length: 12 }, (_, index) => {
            const month = index + 1;

            const income = decimalToNumber(
                report.find((item) => item.month === month && item.type === "Income")?.total
            );

            const expenses = decimalToNumber(
                report.find((item) => item.month === month && item.type === "Expense")?.total
            );

            return {
                month,
                totalIncome: income,
                totalExpenses: expenses,
                netProfit: (Math.round(income * 100) - Math.round(expenses * 100)) / 100
            };
        });

        return res.status(200).json({
            success: true,
            year: selectedYear,
            monthlyData
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch monthly financial report.",
            "Get Monthly Report Error"
        );
    }
};

// GET DETERMINISTIC FINANCIAL FORECAST (no Groq calls)
export const getFinanceForecast = async (req, res) => {
    try {
        const { businessId, months = "3" } = req.query;

        if (!businessId) {
            return res.status(400).json({
                success: false,
                message: "Business ID is required."
            });
        }

        if (!isValidUUID(businessId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        const horizonMonths = Number(months);
        if (!Number.isInteger(horizonMonths) || horizonMonths < 1 || horizonMonths > 12) {
            return res.status(400).json({
                success: false,
                message: "Forecast horizon months must be an integer between 1 and 12."
            });
        }

        const business = await findOwnedActiveBusiness(businessId, req.user.id);
        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found or access denied."
            });
        }

        const result = await getBusinessForecast(business.id, req.user.id, horizonMonths);

        return res.status(200).json({
            success: true,
            businessId: business.id,
            ...result
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to generate financial forecast.",
            "Get Finance Forecast Error"
        );
    }
};

// Shared handler for ML-based 7-day sales prediction (GET /sales-prediction & POST /sales-prediction/train)
const handleSalesPrediction = async (req, res, { defaultForceRetrain = false } = {}) => {
    try {
        const businessId = req.query?.businessId || req.body?.businessId;
        const rawDays = req.query?.days ?? req.body?.days ?? "7";
        const forceRetrain =
            defaultForceRetrain ||
            req.query?.retrain === "true" ||
            req.body?.retrain === true;

        if (!businessId) {
            return res.status(400).json({
                success: false,
                message: "Business ID is required."
            });
        }

        if (!isValidUUID(businessId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        const horizonDays = Number(rawDays);
        if (!Number.isInteger(horizonDays) || horizonDays < 1 || horizonDays > 14) {
            return res.status(400).json({
                success: false,
                message: "Prediction days must be an integer between 1 and 14."
            });
        }

        const business = await findOwnedActiveBusiness(businessId, req.user.id);
        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found or access denied."
            });
        }

        const prediction = await getBusinessSalesPrediction(business.id, req.user.id, {
            forceRetrain,
            horizonDays
        });

        return res.status(200).json({
            success: true,
            ...prediction
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to generate ML sales prediction.",
            "Sales Prediction Error"
        );
    }
};

// GET ML-BASED 7-DAY SALES PREDICTION
export const getSalesPrediction = (req, res) =>
    handleSalesPrediction(req, res, { defaultForceRetrain: false });

// FORCE RETRAIN & PREDICT 7-DAY SALES
export const trainSalesPrediction = (req, res) =>
    handleSalesPrediction(req, res, { defaultForceRetrain: true });

// UPDATE INDIVIDUAL FINANCE RECORD
export const updateFinanceRecord = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidUUID(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid finance record ID."
            });
        }

        const body = req.body || {};
        const data = {};

        if (body.transactionType !== undefined) {
            if (!TRANSACTION_TYPES.includes(body.transactionType)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid transaction type."
                });
            }
            data.transactionType = body.transactionType;
        }

        if (body.category !== undefined) {
            const check = validateRequiredText(body.category, "Category");
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            data.category = check.value;
        }

        if (body.amount !== undefined) {
            const check = validateAmount(body.amount);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            data.amount = check.value.toFixed(2);
        }

        if (body.description !== undefined) {
            const check = validateOptionalText(body.description, "Description", 300);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            data.description = check.value;
        }

        if (body.transactionDate !== undefined) {
            const check = parseTransactionDate(body.transactionDate);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            data.transactionDate = check.value;
        }

        if (body.paymentMethod !== undefined) {
            const check = toPrismaPaymentMethod(body.paymentMethod);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            data.paymentMethod = check.value;
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid fields to update."
            });
        }

        const record = await prisma.finance.update({
            where: {
                id,
                ownerId: req.user.id,
                entryType: "Individual",
                business: {
                    isActive: true
                }
            },
            data
        });

        return res.status(200).json({
            success: true,
            message: "Finance record updated successfully.",
            record: formatFinance(record)
        });

    } catch (error) {
        if (isPrismaErrorCode(error, "P2025")) {
            return res.status(404).json({
                success: false,
                message: "Individual finance record not found or access denied."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to update finance record.",
            "Update Finance Record Error"
        );
    }
};

// DELETE INDIVIDUAL FINANCE RECORD
export const deleteFinanceRecord = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidUUID(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid finance record ID."
            });
        }

        const result = await prisma.finance.deleteMany({
            where: {
                id,
                ownerId: req.user.id,
                entryType: "Individual",
                business: {
                    isActive: true
                }
            }
        });

        if (result.count === 0) {
            return res.status(404).json({
                success: false,
                message: "Individual finance record not found or access denied."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Finance record deleted successfully."
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to delete finance record.",
            "Delete Finance Record Error"
        );
    }
};
