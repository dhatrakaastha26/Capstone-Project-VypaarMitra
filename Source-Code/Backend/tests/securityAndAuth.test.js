import test from "node:test";
import assert from "node:assert/strict";
import { adminOnly } from "../middleware/authMiddleware.js";
import { pool } from "../config/prisma.js";
import { searchVerifiedKnowledgeChunks } from "../services/ragService.js";

process.env.EMBEDDING_PROVIDER = "local-hash";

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

test("Customer role is blocked from admin document management endpoints (403)", () => {
    const req = { user: { id: "u1", role: "customer" } };
    const res = createMockRes();
    let nextCalled = false;
    adminOnly(req, res, () => {
        nextCalled = true;
    });
    assert.equal(nextCalled, false);
    assert.equal(res.statusCode, 403);
    assert.equal(res.body.success, false);
});

test("Admin role is permitted on admin document management endpoints", () => {
    const req = { user: { id: "a1", role: "admin" } };
    const res = createMockRes();
    let nextCalled = false;
    adminOnly(req, res, () => {
        nextCalled = true;
    });
    assert.equal(nextCalled, true);
});

test("Private documents cannot leak to unauthenticated or other users", async () => {
    const originalQuery = pool.query.bind(pool);
    const calls = [];
    pool.query = async (sql, params) => {
        calls.push({ sql, params });
        return { rows: [] };
    };

    try {
        await searchVerifiedKnowledgeChunks({
            query: "business subsidy",
            userId: null
        });
        assert.match(calls[0].sql, /d\."isPrivate" = false/);

        await searchVerifiedKnowledgeChunks({
            query: "business subsidy",
            userId: "22222222-2222-4222-8222-222222222222"
        });
        assert.match(calls[1].sql, /d\."isPrivate" = false OR d\."ownerId" = \$\d+::uuid/);
        assert.ok(calls[1].params.includes("22222222-2222-4222-8222-222222222222"));
    } finally {
        pool.query = originalQuery;
    }
});
