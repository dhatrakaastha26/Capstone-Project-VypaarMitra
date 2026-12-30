import { PDFParse } from "pdf-parse";

const MIN_MEANINGFUL_TEXT_CHARS = 30;

/**
 * Clean extracted text without destroying legal/scheme meaning, numbers, or structure.
 */
export const cleanExtractedText = (rawText) => {
    if (typeof rawText !== "string") return "";
    return rawText
        .replace(/\u0000/g, "") // strip null bytes
        .replace(/\r\n/g, "\n")
        .replace(/\r/g, "\n")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .replace(/[ \t]{2,}/g, " ")
        .trim();
};

/**
 * Extract text from a PDF or plain-text/markdown buffer.
 * Detects scanned/image-only PDFs where text extraction yields insufficient content
 * and flags ocrRequired = true instead of treating empty extraction as success.
 */
export const extractTextFromBuffer = async ({ buffer, mimeType, originalFilename = "" }) => {
    const ext = originalFilename.toLowerCase().split(".").pop();
    const isPdf = mimeType === "application/pdf" || ext === "pdf";

    if (!isPdf) {
        const cleaned = cleanExtractedText(buffer.toString("utf8"));
        if (cleaned.length < MIN_MEANINGFUL_TEXT_CHARS) {
            return {
                ocrRequired: false,
                emptyExtraction: true,
                pageCount: 1,
                pages: [],
                fullText: ""
            };
        }
        return {
            ocrRequired: false,
            emptyExtraction: false,
            pageCount: 1,
            pages: [{ pageNumber: 1, text: cleaned }],
            fullText: cleaned
        };
    }

    let parser;
    try {
        parser = new PDFParse({ data: new Uint8Array(buffer) });
        const result = await parser.getText();
        const rawPages = Array.isArray(result?.pages) ? result.pages : [];
        const pages = [];

        if (rawPages.length > 0) {
            for (let i = 0; i < rawPages.length; i += 1) {
                const pageNum = Number.isInteger(rawPages[i]?.num) ? rawPages[i].num : i + 1;
                const cleanedPage = cleanExtractedText(rawPages[i]?.text || "");
                if (cleanedPage) {
                    pages.push({ pageNumber: pageNum, text: cleanedPage });
                }
            }
        } else {
            const cleanedAll = cleanExtractedText(result?.text || "");
            if (cleanedAll) {
                pages.push({ pageNumber: 1, text: cleanedAll });
            }
        }

        const fullText = pages.map((p) => p.text).join("\n\n").trim();
        const pageCount = result?.total || rawPages.length || pages.length || 0;

        if (fullText.length < MIN_MEANINGFUL_TEXT_CHARS) {
            return {
                ocrRequired: true,
                emptyExtraction: true,
                pageCount,
                pages: [],
                fullText: ""
            };
        }

        return {
            ocrRequired: false,
            emptyExtraction: false,
            pageCount,
            pages,
            fullText
        };
    } finally {
        if (parser && typeof parser.destroy === "function") {
            await parser.destroy().catch(() => {});
        }
    }
};
