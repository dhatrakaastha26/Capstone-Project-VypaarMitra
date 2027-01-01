import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import prisma from "../config/prisma.js";
import {
    fetchBusinessIncomeTransactions,
    runPythonSalesPrediction,
    getBusinessSalesPrediction
} from "../services/salesPredictionService.js";
import { getSalesPrediction, trainSalesPrediction } from "../controllers/financeController.js";

const createMockRes = () => {
    const res = { statusCode: 200, body: null };
    res.status = (code) => {
        res.statusCode = code;
        return res;
    };
    res.json = (payload) => {
        res.body = payload;
        return res;
    };
    return res;
};

test("fetchBusinessIncomeTransactions queries Prisma Finance model with Income filter", async () => {
    const originalFindMany = prisma.finance.findMany;
    const capturedQueries = [];

    prisma.finance.findMany = async (args) => {
        capturedQueries.push(args);
        return [
            {
                id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                businessId: "11111111-1111-4111-8111-111111111111",
                transactionType: "Income",
                category: "Sales",
                amount: "1525.50",
                transactionDate: new Date("2026-12-10T09:00:00.000Z"),
                paymentMethod: "UPI",
                entryType: "Individual"
            }
        ];
    };

    try {
        const result = await fetchBusinessIncomeTransactions(
            "11111111-1111-4111-8111-111111111111",
            "22222222-2222-4222-8222-222222222222"
        );
        assert.equal(capturedQueries.length, 1);
        assert.deepEqual(capturedQueries[0].where, {
            businessId: "11111111-1111-4111-8111-111111111111",
            ownerId: "22222222-2222-4222-8222-222222222222",
            transactionType: "Income"
        });
        assert.equal(result.length, 1);
        assert.equal(result[0].amount, 1525.5);
        assert.equal(result[0].transactionDate, "2026-12-10T09:00:00.000Z");
    } finally {
        prisma.finance.findMany = originalFindMany;
    }
});

test("runPythonSalesPrediction executes Python ML pipeline end-to-end and caches Joblib model", async () => {
    const bizId = "33333333-3333-4333-8333-333333333333";
    const tmpModelsDir = fs.mkdtempSync(path.join(os.tmpdir(), "vm-ml-test-"));

    const transactions = [];
    for (let i = 0; i < 18; i++) {
        const day = String(i + 1).padStart(2, "0");
        transactions.push({
            id: `tx-${i}`,
            businessId: bizId,
            transactionType: "Income",
            category: "Sales",
            amount: 1000 + i * 75,
            transactionDate: `2026-12-${day}T10:00:00.000Z`,
            paymentMethod: "Cash",
            entryType: "Individual"
        });
    }

    try {
        const first = await runPythonSalesPrediction({
            businessId: bizId,
            transactions,
            modelsDir: tmpModelsDir,
            referenceDate: "2026-12-18"
        });
        assert.equal(first.status, "ready");
        assert.equal(first.canPredict, true);
        assert.equal(first.predictions.length, 7);
        assert.equal(first.modelLoadedFromCache, false);
        assert.ok(first.metrics.mae >= 0);
        assert.ok(first.metrics.rmse >= 0);
        assert.ok(first.modelComparison.length >= 4);

        const second = await runPythonSalesPrediction({
            businessId: bizId,
            transactions,
            modelsDir: tmpModelsDir,
            referenceDate: "2026-12-18"
        });
        assert.equal(second.modelLoadedFromCache, true);
        assert.deepEqual(second.predictions, first.predictions);
    } finally {
        fs.rmSync(tmpModelsDir, { recursive: true, force: true });
    }
});

test("getBusinessSalesPrediction handles insufficient data from Prisma records gracefully", async () => {
    const originalFindMany = prisma.finance.findMany;
    const bizId = "44444444-4444-4444-8444-444444444444";
    const ownerId = "55555555-5555-4555-8555-555555555555";

    prisma.finance.findMany = async () => [
        {
            id: "t1",
            businessId: bizId,
            transactionType: "Income",
            category: "Sales",
            amount: "900.00",
            transactionDate: new Date("2026-12-01T10:00:00Z"),
            paymentMethod: "Cash",
            entryType: "Individual"
        },
        {
            id: "t2",
            businessId: bizId,
            transactionType: "Income",
            category: "Daily Income",
            amount: "1200.00",
            transactionDate: new Date("2026-12-02T10:00:00Z"),
            paymentMethod: "Cash",
            entryType: "DailySummary"
        }
    ];

    try {
        const res = await getBusinessSalesPrediction(bizId, ownerId);
        assert.equal(res.status, "insufficient_data");
        assert.equal(res.canPredict, false);
        assert.equal(res.predictions.length, 0);
        assert.equal(res.dataQuality.activeSalesDays, 1);
    } finally {
        prisma.finance.findMany = originalFindMany;
    }
});

test("financeController sales prediction endpoints validate inputs, ownership, and return ML result", async () => {
    const originalBizFindFirst = prisma.business.findFirst;
    const originalFinFindMany = prisma.finance.findMany;
    const bizId = "66666666-6666-4666-8666-666666666666";
    const ownerId = "77777777-7777-4777-8777-777777777777";

    try {
        // 1. Missing businessId -> 400
        const resMissing = createMockRes();
        await getSalesPrediction({ user: { id: ownerId }, query: {} }, resMissing);
        assert.equal(resMissing.statusCode, 400);

        // 2. Invalid UUID -> 400
        const resBadUuid = createMockRes();
        await getSalesPrediction({ user: { id: ownerId }, query: { businessId: "bad-id" } }, resBadUuid);
        assert.equal(resBadUuid.statusCode, 400);

        // 3. Invalid days -> 400
        const resBadDays = createMockRes();
        await getSalesPrediction(
            { user: { id: ownerId }, query: { businessId: bizId, days: "30" } },
            resBadDays
        );
        assert.equal(resBadDays.statusCode, 400);

        // 4. Unowned/inactive business -> 404
        prisma.business.findFirst = async () => null;
        const resNotFound = createMockRes();
        await getSalesPrediction({ user: { id: ownerId }, query: { businessId: bizId } }, resNotFound);
        assert.equal(resNotFound.statusCode, 404);

        // 5. Owned active business with insufficient data -> 200 graceful payload
        prisma.business.findFirst = async () => ({ id: bizId });
        prisma.finance.findMany = async () => [];
        const resOk = createMockRes();
        await trainSalesPrediction({ user: { id: ownerId }, body: { businessId: bizId } }, resOk);
        assert.equal(resOk.statusCode, 200);
        assert.equal(resOk.body.success, true);
        assert.equal(resOk.body.status, "insufficient_data");
        assert.equal(resOk.body.canPredict, false);
    } finally {
        prisma.business.findFirst = originalBizFindFirst;
        prisma.finance.findMany = originalFinFindMany;
    }
});
