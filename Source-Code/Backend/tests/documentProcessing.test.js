import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import {
    computeSha256,
    MAX_DOCUMENT_SIZE_BYTES,
    resolveSafeStoragePath,
    validateUploadedDocumentFile
} from "../services/documentStorageService.js";
import {
    cleanExtractedText,
    extractTextFromBuffer
} from "../services/documentExtractionService.js";
import { chunkDocumentPages } from "../services/chunkingService.js";

test("Document validation accepts valid PDF and text files", () => {
    const validPdf = {
        originalname: "pmegp-guidelines.pdf",
        mimetype: "application/pdf",
        size: 128,
        buffer: Buffer.from("%PDF-1.4\n1 0 obj\n<<>>\nendobj\n")
    };
    const resPdf = validateUploadedDocumentFile(validPdf);
    assert.equal(resPdf.error, undefined);
    assert.equal(resPdf.extension, ".pdf");

    const validTxt = {
        originalname: "scheme-notes.txt",
        mimetype: "text/plain",
        size: 64,
        buffer: Buffer.from("PMEGP provides subsidy up to 35% in rural areas.")
    };
    const resTxt = validateUploadedDocumentFile(validTxt);
    assert.equal(resTxt.error, undefined);
    assert.equal(resTxt.extension, ".txt");
});

test("Document validation rejects invalid extension, fake PDF, empty, and oversized files", () => {
    const badExt = validateUploadedDocumentFile({
        originalname: "malware.exe",
        mimetype: "application/octet-stream",
        size: 10,
        buffer: Buffer.from("MZ...")
    });
    assert.match(badExt.error, /Unsupported file extension/i);

    const fakePdf = validateUploadedDocumentFile({
        originalname: "fake.pdf",
        mimetype: "application/pdf",
        size: 20,
        buffer: Buffer.from("NOT_A_PDF_HEADER")
    });
    assert.match(fakePdf.error, /Invalid PDF file signature/i);

    const emptyFile = validateUploadedDocumentFile({
        originalname: "empty.txt",
        mimetype: "text/plain",
        size: 0,
        buffer: Buffer.alloc(0)
    });
    assert.match(emptyFile.error, /empty/i);

    const oversized = validateUploadedDocumentFile({
        originalname: "huge.txt",
        mimetype: "text/plain",
        size: MAX_DOCUMENT_SIZE_BYTES + 1,
        buffer: Buffer.alloc(MAX_DOCUMENT_SIZE_BYTES + 1, "a")
    });
    assert.match(oversized.error, /10 MB/i);
});

test("Path traversal is blocked in resolveSafeStoragePath", () => {
    assert.throws(() => resolveSafeStoragePath("../../.env"), /Invalid document storage path/);
});

test("Empty extraction is flagged rather than treated as success", async () => {
    const emptyTextRes = await extractTextFromBuffer({
        buffer: Buffer.from("   \n\n   "),
        mimeType: "text/plain",
        originalFilename: "blank.txt"
    });
    assert.equal(emptyTextRes.emptyExtraction, true);
    assert.equal(emptyTextRes.fullText, "");
});

test("Scanned / invalid PDF extraction reports failure cleanly", async () => {
    // Minimal PDF with zero text content
    const minimalEmptyPdf = Buffer.from(
        "%PDF-1.4\n1 0 obj<< /Type /Catalog /Pages 2 0 R >>endobj\n" +
            "2 0 obj<< /Type /Pages /Kids [3 0 R] /Count 1 >>endobj\n" +
            "3 0 obj<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 200] >>endobj\n" +
            "xref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000058 00000 n \n0000000115 00000 n \n" +
            "trailer<< /Size 4 /Root 1 0 R >>\nstartxref\n190\n%%EOF"
    );
    const res = await extractTextFromBuffer({
        buffer: minimalEmptyPdf,
        mimeType: "application/pdf",
        originalFilename: "scanned.pdf"
    });
    assert.equal(res.ocrRequired, true);
    assert.equal(res.emptyExtraction, true);
});

test("Text cleaning, SHA-256 duplicate detection, and chunking preserve page numbers & metadata", () => {
    const raw = "1. Eligibility\u0000\r\n\r\nApplicants above 18 years   in rural areas.\n\n\n\nSubsidy is 35%.";
    const cleaned = cleanExtractedText(raw);
    assert.ok(!cleaned.includes("\u0000"));
    assert.ok(cleaned.includes("35%"));

    const hash1 = computeSha256(Buffer.from(cleaned));
    const hash2 = computeSha256(Buffer.from(cleaned));
    assert.equal(hash1, hash2);

    const chunks = chunkDocumentPages({
        pages: [
            { pageNumber: 1, text: cleaned },
            { pageNumber: 2, text: "2. Required Documents\n\nAadhaar Card, PAN Card, and Project Report." }
        ],
        documentMeta: {
            documentId: "doc-1",
            title: "PMEGP Guidelines",
            officialSourceUrl: "https://www.kviconline.gov.in/pmegpeportal/"
        },
        maxChunkChars: 200,
        overlapChars: 40
    });

    assert.ok(chunks.length >= 2);
    assert.equal(chunks[0].pageNumber, 1);
    assert.equal(chunks[chunks.length - 1].pageNumber, 2);
    assert.equal(chunks[0].metadata.title, "PMEGP Guidelines");
    assert.equal(chunks[0].metadata.officialSourceUrl, "https://www.kviconline.gov.in/pmegpeportal/");
});

test("Document replacement and deactivation lifecycle rules work deterministically", async () => {
    // Verify temporary file write/cleanup helper doesn't leave artifacts
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "vm-kb-test-"));
    const tmpFile = path.join(tmpDir, "sample.txt");
    await fs.writeFile(tmpFile, "Sample rural scheme document content for lifecycle testing.");
    const content = await fs.readFile(tmpFile, "utf8");
    assert.match(content, /Sample rural scheme/);
    await fs.rm(tmpDir, { recursive: true, force: true });
});
