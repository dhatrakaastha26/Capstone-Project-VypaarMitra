import prisma from "../config/prisma.js";
import { decimalToNumber } from "../utils/mappers.js";

const round2 = (value) => Math.round(value * 100) / 100;

const padMonth = (month) => String(month).padStart(2, "0");

// Format a (year, month 1-12) pair shifted by offset months
const shiftMonth = (year, month, offset) => {
    const d = new Date(Date.UTC(year, month - 1 + offset, 1));
    return {
        year: d.getUTCFullYear(),
        month: d.getUTCMonth() + 1,
        period: `${d.getUTCFullYear()}-${padMonth(d.getUTCMonth() + 1)}`
    };
};

// Get current year/month in IST (Asia/Kolkata, UTC+05:30)
const getCurrentISTYearMonth = (now = new Date()) => {
    const istMs = now.getTime() + 5.5 * 60 * 60 * 1000;
    const istDate = new Date(istMs);
    return {
        year: istDate.getUTCFullYear(),
        month: istDate.getUTCMonth() + 1
    };
};

// Simple ordinary least squares linear regression: y = intercept + slope * x
const linearTrend = (values) => {
    const n = values.length;
    const xMean = (n - 1) / 2;
    const yMean = values.reduce((acc, v) => acc + v, 0) / n;

    let num = 0;
    let den = 0;
    for (let i = 0; i < n; i++) {
        const dx = i - xMean;
        num += dx * (values[i] - yMean);
        den += dx * dx;
    }

    const slope = den === 0 ? 0 : num / den;
    const intercept = yMean - slope * xMean;
    return { intercept, slope };
};

// Pure deterministic forecast calculator (easy to test offline without DB/Groq)
export const computeForecast = (
    rawMonthlyRows,
    { horizonMonths = 3, lookbackMonths = 12, now = new Date() } = {}
) => {
    const { year: curYear, month: curMonth } = getCurrentISTYearMonth(now);

    // Map recorded SQL rows by "YYYY-MM"
    const recordedMap = new Map();
    for (const row of rawMonthlyRows) {
        const period = `${row.year}-${padMonth(row.month)}`;
        const entry = recordedMap.get(period) || {
            incomePaise: 0,
            expensePaise: 0,
            recordCount: 0
        };
        const paise = Math.round(decimalToNumber(row.total) * 100);
        if (row.type === "Income") {
            entry.incomePaise += paise;
        } else if (row.type === "Expense") {
            entry.expensePaise += paise;
        }
        entry.recordCount += Number(row.recordCount || 0);
        recordedMap.set(period, entry);
    }

    // Build continuous IST historical timeline ending at current IST month
    const historicalData = [];
    for (let offset = -(lookbackMonths - 1); offset <= 0; offset++) {
        const slot = shiftMonth(curYear, curMonth, offset);
        const entry = recordedMap.get(slot.period);
        const hasRecordedData = Boolean(entry && entry.recordCount > 0);
        const totalIncome = hasRecordedData ? entry.incomePaise / 100 : 0;
        const totalExpenses = hasRecordedData ? entry.expensePaise / 100 : 0;

        historicalData.push({
            period: slot.period,
            year: slot.year,
            month: slot.month,
            hasRecordedData,
            recordCount: hasRecordedData ? entry.recordCount : 0,
            totalIncome,
            totalExpenses,
            netProfit: hasRecordedData
                ? (entry.incomePaise - entry.expensePaise) / 100
                : 0
        });
    }

    // Only recorded months feed calculations — missing months are NEVER fabricated
    const recordedMonths = historicalData.filter((m) => m.hasRecordedData);
    const missingMonthsCount = historicalData.length - recordedMonths.length;
    const sampleSize = recordedMonths.length;
    const limitations = [];

    if (missingMonthsCount > 0) {
        limitations.push(
            `${missingMonthsCount} of the last ${lookbackMonths} IST months have no recorded transactions and were excluded from calculations rather than estimated.`
        );
    }

    if (sampleSize < 2) {
        limitations.push(
            "At least 2 months of recorded financial transactions are required to compute a deterministic forecast."
        );
        return {
            isEstimate: true,
            method: "insufficient_data",
            horizonMonths,
            lookbackMonths,
            sampleSize,
            missingMonthsCount,
            historicalData,
            forecast: [],
            limitations,
            disclaimer:
                "Insufficient historical data. Forecasts are deterministic estimates derived only from actual recorded transactions and are not guaranteed."
        };
    }

    const incomes = recordedMonths.map((m) => m.totalIncome);
    const expenses = recordedMonths.map((m) => m.totalExpenses);

    let method = "moving_average";
    const maWindow = Math.min(3, sampleSize);
    const recentIncomeAvg = round2(
        incomes.slice(-maWindow).reduce((a, b) => a + b, 0) / maWindow
    );
    const recentExpenseAvg = round2(
        expenses.slice(-maWindow).reduce((a, b) => a + b, 0) / maWindow
    );

    let incomeTrend = null;
    let expenseTrend = null;

    if (sampleSize >= 3) {
        method = "linear_trend_and_moving_average";
        incomeTrend = linearTrend(incomes);
        expenseTrend = linearTrend(expenses);
    } else {
        limitations.push(
            "Only 2 recorded months are available; simple moving average is used instead of a linear trend."
        );
    }

    if (sampleSize < 6) {
        limitations.push(
            `Small sample size (${sampleSize} recorded months). Forecast reliability improves with more consistent monthly records.`
        );
    }

    limitations.push(
        "Seasonal demand, local festivals, price shifts, and unexpected expenses are not modeled."
    );

    const forecast = [];
    for (let step = 1; step <= horizonMonths; step++) {
        const slot = shiftMonth(curYear, curMonth, step);
        const xIndex = sampleSize - 1 + step;

        let estimatedIncome;
        let estimatedExpenses;
        let movingAverageIncome = recentIncomeAvg;
        let movingAverageExpenses = recentExpenseAvg;

        if (incomeTrend && expenseTrend) {
            const trendInc = Math.max(0, incomeTrend.intercept + incomeTrend.slope * xIndex);
            const trendExp = Math.max(0, expenseTrend.intercept + expenseTrend.slope * xIndex);
            estimatedIncome = round2((trendInc + recentIncomeAvg) / 2);
            estimatedExpenses = round2((trendExp + recentExpenseAvg) / 2);
        } else {
            estimatedIncome = recentIncomeAvg;
            estimatedExpenses = recentExpenseAvg;
        }

        const estimatedNetProfit =
            (Math.round(estimatedIncome * 100) - Math.round(estimatedExpenses * 100)) / 100;

        forecast.push({
            period: slot.period,
            year: slot.year,
            month: slot.month,
            isEstimate: true,
            estimatedIncome,
            estimatedExpenses,
            estimatedNetProfit,
            movingAverageIncome,
            movingAverageExpenses
        });
    }

    return {
        isEstimate: true,
        method,
        formula:
            method === "linear_trend_and_moving_average"
                ? `Average of linear least-squares trend across ${sampleSize} recorded months and ${maWindow}-month moving average (clamped >= 0).`
                : `Simple moving average across ${sampleSize} recorded months.`,
        horizonMonths,
        lookbackMonths,
        sampleSize,
        missingMonthsCount,
        historicalData,
        forecast,
        limitations,
        disclaimer:
            "These figures are deterministic mathematical estimates based solely on your recorded Finance entries. They are not actual financial results or guaranteed outcomes."
    };
};

// Fetch last `lookbackMonths` IST monthly aggregates for an active owned business
export const getBusinessForecast = async (
    businessId,
    ownerId,
    horizonMonths = 3,
    lookbackMonths = 12
) => {
    const now = new Date();
    const { year: curYear, month: curMonth } = getCurrentISTYearMonth(now);
    const startSlot = shiftMonth(curYear, curMonth, -(lookbackMonths - 1));
    const endSlot = shiftMonth(curYear, curMonth, 1);

    // Exact IST (UTC+05:30) boundaries converted to UTC for sargable index scan
    const startDate = new Date(Date.UTC(startSlot.year, startSlot.month - 1, 1, -5, -30));
    const endDate = new Date(Date.UTC(endSlot.year, endSlot.month - 1, 1, -5, -30));

    const rows = await prisma.$queryRaw`
        SELECT
            EXTRACT(YEAR FROM (("transactionDate" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata'))::int AS year,
            EXTRACT(MONTH FROM (("transactionDate" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata'))::int AS month,
            "transactionType" AS type,
            SUM("amount") AS total,
            COUNT(*)::int AS "recordCount"
        FROM "Finance"
        WHERE "businessId" = ${businessId}::uuid
          AND "ownerId" = ${ownerId}::uuid
          AND "transactionDate" >= ${startDate}
          AND "transactionDate" < ${endDate}
        GROUP BY year, month, "transactionType"
        ORDER BY year ASC, month ASC
    `;

    return computeForecast(rows, { horizonMonths, lookbackMonths, now });
};
