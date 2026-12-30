import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import {
    getSupabaseClient,
    normalizeSupabaseUrl,
    resetSupabaseClientForTests,
    setSupabaseClientForTests
} from "../config/supabase.js";
import {
    deleteDocumentFile,
    documentFileExists,
    isLocalStorageKey,
    KB_STORAGE_ROOT,
    readDocumentFile,
    resolveSafeSupabaseObjectPath,
    saveDocumentFile
} from "../services/documentStorageService.js";

function createMockSupabaseStorage() {
    const store = new Map();
    const calls = [];

    const client = {
        storage: {
            from(bucket) {
                return {
                    async upload(objectPath, buffer, options) {
                        calls.push({ op: "upload", bucket, objectPath, options });
                        store.set(`${bucket}:${objectPath}`, Buffer.from(buffer));
                        return { data: { path: objectPath }, error: null };
                    },
                    async download(objectPath) {
                        calls.push({ op: "download", bucket, objectPath });
                        const buf = store.get(`${bucket}:${objectPath}`);
                        if (!buf) {
                            return { data: null, error: { message: "Object not found" } };
                        }
                        return {
                            data: new Blob([buf]),
                            error: null
                        };
                    },
                    async list(folder, opts) {
                        calls.push({ op: "list", bucket, folder, opts });
                        const prefix = `${bucket}:${folder ? `${folder}/` : ""}`;
                        const items = [];
                        for (const key of store.keys()) {
                            if (key.startsWith(prefix)) {
                                const name = key.slice(prefix.length);
                                if (!opts?.search || name.includes(opts.search)) {
                                    items.push({ name });
                                }
                            }
                        }
                        return { data: items, error: null };
                    },
                    async remove(paths) {
                        calls.push({ op: "remove", bucket, paths });
                        for (const p of paths) {
                            store.delete(`${bucket}:${p}`);
                        }
                        return { data: paths, error: null };
                    }
                };
            }
        }
    };

    return { client, store, calls };
}

test("Supabase Storage upload, read, exists, and delete work with mocked client", async () => {
    const { client, calls } = createMockSupabaseStorage();
    setSupabaseClientForTests(client);

    try {
        const pdfBuffer = Buffer.from("%PDF-1.4\nMock scheme document content.");
        const saved = await saveDocumentFile({
            documentId: "11111111-1111-4111-8111-111111111111",
            versionNumber: 2,
            extension: ".pdf",
            mimeType: "application/pdf",
            buffer: pdfBuffer
        });

        assert.equal(saved.provider, "supabase");
        assert.match(saved.storageKey, /^documents\/11111111-1111-4111-8111-111111111111\/v2_\d+_[a-f0-9]+\.pdf$/);

        const uploadCall = calls.find((c) => c.op === "upload");
        assert.equal(uploadCall.options.contentType, "application/pdf");
        assert.equal(uploadCall.options.upsert, false);

        const existsBefore = await documentFileExists(saved.storageKey);
        assert.equal(existsBefore, true);

        const downloaded = await readDocumentFile(saved.storageKey);
        assert.equal(downloaded.toString("utf8"), pdfBuffer.toString("utf8"));

        await deleteDocumentFile(saved.storageKey);
        const existsAfter = await documentFileExists(saved.storageKey);
        assert.equal(existsAfter, false);
    } finally {
        setSupabaseClientForTests(null);
    }
});

test("Path traversal is blocked in resolveSafeSupabaseObjectPath", () => {
    assert.throws(() => resolveSafeSupabaseObjectPath("../secret.pdf"), /Invalid Supabase storage object path/);
    assert.throws(() => resolveSafeSupabaseObjectPath("documents/../../.env"), /Invalid Supabase storage object path/);
    assert.throws(() => resolveSafeSupabaseObjectPath("/documents/a.pdf"), /Invalid Supabase storage object path/);
    assert.throws(() => resolveSafeSupabaseObjectPath("documents\\a.pdf"), /Invalid Supabase storage object path/);
});

test("Legacy local storage records remain backward compatible without calling Supabase", async () => {
    // Ensure Supabase client is NOT invoked for legacy flat keys
    setSupabaseClientForTests({
        storage: {
            from() {
                throw new Error("Supabase should not be called for legacy local keys");
            }
        }
    });

    const legacyKey = `legacy_test_${Date.now()}.txt`;
    const legacyPath = path.join(KB_STORAGE_ROOT, legacyKey);

    try {
        await fs.mkdir(KB_STORAGE_ROOT, { recursive: true });
        await fs.writeFile(legacyPath, "Legacy local document content.");

        assert.equal(isLocalStorageKey(legacyKey), true);
        assert.equal(isLocalStorageKey("documents/doc-1/v1_123.pdf"), false);

        assert.equal(await documentFileExists(legacyKey), true);
        const buf = await readDocumentFile(legacyKey);
        assert.equal(buf.toString("utf8"), "Legacy local document content.");

        await deleteDocumentFile(legacyKey);
        assert.equal(await documentFileExists(legacyKey), false);
    } finally {
        setSupabaseClientForTests(null);
        await fs.unlink(legacyPath).catch(() => {});
    }
});

test("SUPABASE_URL ending in /rest/v1/ is normalized to base project origin without network calls", () => {
    const prevUrl = process.env.SUPABASE_URL;
    const prevKey = process.env.SUPABASE_SECRET_KEY;

    try {
        resetSupabaseClientForTests();
        process.env.SUPABASE_URL = "  https://exampleproj.supabase.co/rest/v1/  ";
        process.env.SUPABASE_SECRET_KEY = "  test-secret-key-placeholder  ";

        assert.equal(
            normalizeSupabaseUrl("https://exampleproj.supabase.co/rest/v1/"),
            "https://exampleproj.supabase.co"
        );

        const client = getSupabaseClient();
        assert.equal(client.supabaseUrl, "https://exampleproj.supabase.co");
        assert.equal(client.storageUrl.href, "https://exampleproj.supabase.co/storage/v1");

        assert.throws(
            () => normalizeSupabaseUrl("not-a-valid-url"),
            /Invalid SUPABASE_URL configuration/
        );
    } finally {
        resetSupabaseClientForTests();
        if (prevUrl === undefined) delete process.env.SUPABASE_URL;
        else process.env.SUPABASE_URL = prevUrl;
        if (prevKey === undefined) delete process.env.SUPABASE_SECRET_KEY;
        else process.env.SUPABASE_SECRET_KEY = prevKey;
    }
});
