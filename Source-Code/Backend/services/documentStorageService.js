import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
    getSupabaseClient,
    getSupabaseStorageBucket,
    isSupabaseStorageConfigured
} from "../config/supabase.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const KB_STORAGE_ROOT = path.resolve(__dirname, "..", "storage", "knowledge-base");
export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ALLOWED_MIME_TYPES = new Set([
    "application/pdf",
    "text/plain",
    "text/markdown"
]);

export const ALLOWED_EXTENSIONS = new Set([".pdf", ".txt", ".md"]);

/**
 * Validate uploaded file MIME type, extension, and size.
 */
export const validateUploadedDocumentFile = (file) => {
    if (!file || !file.buffer || !Buffer.isBuffer(file.buffer)) {
        return { error: "A valid document file is required." };
    }

    if (file.size === 0 || file.buffer.length === 0) {
        return { error: "Uploaded file is empty." };
    }

    if (file.buffer.length > MAX_DOCUMENT_SIZE_BYTES) {
        return { error: "File size must not exceed 10 MB." };
    }

    const originalName = path.basename(String(file.originalname || "document"));
    const ext = path.extname(originalName).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
        return { error: "Unsupported file extension. Only .pdf, .txt, and .md files are allowed." };
    }

    const mime = String(file.mimetype || "").toLowerCase().split(";")[0].trim();
    if (!ALLOWED_EXTENSIONS.has(ext) || (!ALLOWED_MIME_TYPES.has(mime) && mime !== "application/octet-stream")) {
        return { error: "Unsupported file MIME type. Only PDF and plain text/markdown files are allowed." };
    }

    // Magic-byte check for PDFs to prevent disguised uploads
    if (ext === ".pdf") {
        const header = file.buffer.subarray(0, 5).toString("ascii");
        if (header !== "%PDF-") {
            return { error: "Invalid PDF file signature." };
        }
    }

    return {
        originalFilename: originalName.slice(0, 255),
        extension: ext,
        mimeType: mime === "application/octet-stream" ? (ext === ".pdf" ? "application/pdf" : "text/plain") : mime,
        fileSizeBytes: file.buffer.length
    };
};

export const computeSha256 = (bufferOrText) =>
    crypto.createHash("sha256").update(bufferOrText).digest("hex");

/**
 * Determine whether a storageKey refers to a legacy local file (flat filename without "/")
 * vs a Supabase Storage object path (e.g. "documents/<docId>/v1_...").
 */
export const isLocalStorageKey = (storageKey) => {
    const key = String(storageKey || "").trim();
    if (!key) return false;
    return !key.includes("/") && !key.includes("\\");
};

/**
 * Resolve a legacy local storageKey safely inside KB_STORAGE_ROOT, preventing path traversal.
 */
export const resolveSafeStoragePath = (storageKey) => {
    const cleanKey = String(storageKey || "").replace(/^[/\\]+/, "");
    const resolved = path.resolve(KB_STORAGE_ROOT, cleanKey);
    if (!resolved.startsWith(KB_STORAGE_ROOT + path.sep) && resolved !== KB_STORAGE_ROOT) {
        throw new Error("Invalid document storage path.");
    }
    return resolved;
};

/**
 * Validate and normalize a Supabase object path to prevent traversal or malformed keys.
 */
export const resolveSafeSupabaseObjectPath = (objectPath) => {
    const raw = String(objectPath || "").trim();
    if (!raw || raw.includes("\0") || raw.includes("\\") || raw.startsWith("/")) {
        throw new Error("Invalid Supabase storage object path.");
    }
    const segments = raw.split("/");
    if (segments.some((seg) => !seg || seg === "." || seg === "..")) {
        throw new Error("Invalid Supabase storage object path.");
    }
    return raw;
};

export const buildSupabaseObjectPath = ({ documentId, versionNumber, extension }) => {
    const safeDocId = String(documentId).replace(/[^a-zA-Z0-9-]/g, "");
    if (!safeDocId) {
        throw new Error("Invalid document ID for storage path.");
    }
    const safeVersion = Number.isInteger(Number(versionNumber)) && Number(versionNumber) > 0
        ? Number(versionNumber)
        : 1;
    const safeExt = ALLOWED_EXTENSIONS.has(extension) ? extension : ".bin";
    const uniqueSuffix = crypto.randomBytes(4).toString("hex");
    return `documents/${safeDocId}/v${safeVersion}_${Date.now()}_${uniqueSuffix}${safeExt}`;
};

/**
 * Upload a new document file to Supabase Storage (private bucket).
 * Saves and returns the organized object path as `storageKey`.
 */
export const saveDocumentFile = async ({
    documentId,
    versionNumber,
    extension,
    buffer,
    mimeType
}) => {
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
        throw new Error("Document buffer is empty.");
    }

    const objectPath = buildSupabaseObjectPath({ documentId, versionNumber, extension });
    const contentType =
        mimeType || (extension === ".pdf" ? "application/pdf" : "text/plain");

    const supabase = getSupabaseClient();
    const bucket = getSupabaseStorageBucket();

    const { error } = await supabase.storage
        .from(bucket)
        .upload(objectPath, buffer, {
            contentType,
            upsert: false
        });

    if (error) {
        throw new Error(`Supabase Storage upload failed: ${error.message || "Unknown error"}`);
    }

    return {
        storageKey: objectPath,
        bucket,
        provider: "supabase"
    };
};

/**
 * Read a stored document as a Buffer.
 * Supports both new Supabase Storage object paths and legacy local storage keys.
 */
export const readDocumentFile = async (storageKey) => {
    if (!storageKey) {
        throw new Error("Document storageKey is required.");
    }

    if (isLocalStorageKey(storageKey)) {
        const fullPath = resolveSafeStoragePath(storageKey);
        return fs.readFile(fullPath);
    }

    const safeObjectPath = resolveSafeSupabaseObjectPath(storageKey);
    const supabase = getSupabaseClient();
    const bucket = getSupabaseStorageBucket();

    const { data, error } = await supabase.storage
        .from(bucket)
        .download(safeObjectPath);

    if (error || !data) {
        throw new Error(`Supabase Storage download failed: ${error?.message || "File not found"}`);
    }

    if (Buffer.isBuffer(data)) {
        return data;
    }
    if (typeof data.arrayBuffer === "function") {
        const arrBuf = await data.arrayBuffer();
        return Buffer.from(arrBuf);
    }
    if (data instanceof Uint8Array) {
        return Buffer.from(data);
    }
    throw new Error("Unsupported response type from Supabase Storage download.");
};

/**
 * Check whether a stored document exists in Supabase Storage or local legacy storage.
 */
export const documentFileExists = async (storageKey) => {
    if (!storageKey) return false;

    if (isLocalStorageKey(storageKey)) {
        try {
            const fullPath = resolveSafeStoragePath(storageKey);
            await fs.access(fullPath);
            return true;
        } catch {
            return false;
        }
    }

    if (!isSupabaseStorageConfigured()) {
        return false;
    }

    const safeObjectPath = resolveSafeSupabaseObjectPath(storageKey);
    const lastSlash = safeObjectPath.lastIndexOf("/");
    const folder = lastSlash >= 0 ? safeObjectPath.slice(0, lastSlash) : "";
    const filename = lastSlash >= 0 ? safeObjectPath.slice(lastSlash + 1) : safeObjectPath;

    const supabase = getSupabaseClient();
    const bucket = getSupabaseStorageBucket();

    const { data, error } = await supabase.storage
        .from(bucket)
        .list(folder, { limit: 100, search: filename });

    if (error || !Array.isArray(data)) {
        return false;
    }

    return data.some((item) => item?.name === filename);
};

/**
 * Delete a stored document from Supabase Storage or legacy local storage.
 */
export const deleteDocumentFile = async (storageKey) => {
    if (!storageKey) return;

    if (isLocalStorageKey(storageKey)) {
        try {
            const fullPath = resolveSafeStoragePath(storageKey);
            await fs.unlink(fullPath);
        } catch (err) {
            if (err?.code !== "ENOENT") {
                console.error("Failed to delete local stored document file:", err.message);
            }
        }
        return;
    }

    try {
        const safeObjectPath = resolveSafeSupabaseObjectPath(storageKey);
        const supabase = getSupabaseClient();
        const bucket = getSupabaseStorageBucket();
        const { error } = await supabase.storage
            .from(bucket)
            .remove([safeObjectPath]);

        if (error) {
            console.error("Failed to delete Supabase stored document file:", error.message);
        }
    } catch (err) {
        console.error("Failed to delete Supabase stored document file:", err.message);
    }
};
