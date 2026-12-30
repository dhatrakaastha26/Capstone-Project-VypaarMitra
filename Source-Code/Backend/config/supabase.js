import { createClient } from "@supabase/supabase-js";

let supabaseClient = null;
let testOverrideClient = null;

export const getSupabaseStorageBucket = () =>
    (process.env.SUPABASE_STORAGE_BUCKET || "knowledge-base").trim();

export const normalizeSupabaseUrl = (rawUrl) => {
    const trimmed = String(rawUrl || "").trim();
    if (!trimmed) {
        throw new Error(
            "Supabase Storage is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY in Backend/.env."
        );
    }

    let parsed;
    try {
        parsed = new URL(trimmed);
    } catch {
        throw new Error("Invalid SUPABASE_URL configuration. Expected a valid https://<project-ref>.supabase.co URL.");
    }

    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        throw new Error("Invalid SUPABASE_URL protocol. Expected http or https.");
    }

    return parsed.origin;
};

export const isSupabaseStorageConfigured = () => {
    if (testOverrideClient) return true;
    return Boolean(
        process.env.SUPABASE_URL?.trim() &&
        process.env.SUPABASE_SECRET_KEY?.trim() &&
        getSupabaseStorageBucket()
    );
};

/**
 * Lazy singleton Supabase client initialized strictly on the backend
 * using SUPABASE_URL and SUPABASE_SECRET_KEY. Never expose to frontend.
 */
export const getSupabaseClient = () => {
    if (testOverrideClient) {
        return testOverrideClient;
    }

    const rawUrl = process.env.SUPABASE_URL?.trim();
    const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();

    if (!rawUrl || !secretKey) {
        throw new Error(
            "Supabase Storage is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY in Backend/.env."
        );
    }

    const url = normalizeSupabaseUrl(rawUrl);

    if (!supabaseClient) {
        supabaseClient = createClient(url, secretKey, {
            auth: {
                persistSession: false,
                autoRefreshToken: false
            }
        });
    }

    return supabaseClient;
};

/**
 * Test helper to inject a mocked Supabase client without touching real Supabase.
 */
export const setSupabaseClientForTests = (mockClient) => {
    testOverrideClient = mockClient || null;
};

export const resetSupabaseClientForTests = () => {
    supabaseClient = null;
    testOverrideClient = null;
};
