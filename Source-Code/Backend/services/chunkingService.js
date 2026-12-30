/**
 * Detect a likely section heading from the first lines of a text block.
 */
const detectSectionTitle = (text, fallback = null) => {
    const lines = String(text || "").split("\n").map((l) => l.trim()).filter(Boolean);
    for (const line of lines.slice(0, 3)) {
        if (
            line.length >= 4 &&
            line.length <= 120 &&
            (/^#{1,4}\s+/.test(line) ||
                /^\d+(\.\d+)*[.)]\s+[A-Z]/.test(line) ||
                (/^[A-Z][A-Za-z0-9\s,&/-]{3,80}$/.test(line) && !line.endsWith(".")))
        ) {
            return line.replace(/^#{1,4}\s+/, "").slice(0, 180);
        }
    }
    return fallback;
};

/**
 * Split extracted pages into meaningful, overlapping chunks while preserving
 * page numbers, section titles, and document metadata.
 */
export const chunkDocumentPages = ({
    pages = [],
    documentMeta = {},
    maxChunkChars = 900,
    overlapChars = 150
}) => {
    const chunks = [];
    let chunkIndex = 0;
    let currentSection = null;

    for (const page of pages) {
        const pageNumber = page.pageNumber || 1;
        const pageText = String(page.text || "").trim();
        if (!pageText) continue;

        const paragraphs = pageText.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
        let buffer = "";

        const pushChunk = (contentText) => {
            const trimmed = contentText.trim();
            if (!trimmed) return;
            currentSection = detectSectionTitle(trimmed, currentSection);
            chunks.push({
                chunkIndex,
                pageNumber,
                sectionTitle: currentSection,
                content: trimmed,
                tokenEstimate: Math.max(1, Math.ceil(trimmed.length / 4)),
                metadata: {
                    ...documentMeta,
                    pageNumber,
                    sectionTitle: currentSection
                }
            });
            chunkIndex += 1;
        };

        for (const para of paragraphs) {
            if (para.length > maxChunkChars) {
                if (buffer) {
                    pushChunk(buffer);
                    buffer = "";
                }
                // Split oversized paragraph by sentence or fixed window with overlap
                let start = 0;
                while (start < para.length) {
                    let end = Math.min(start + maxChunkChars, para.length);
                    if (end < para.length) {
                        const lastPeriod = para.lastIndexOf(". ", end);
                        if (lastPeriod > start + Math.floor(maxChunkChars * 0.5)) {
                            end = lastPeriod + 1;
                        }
                    }
                    pushChunk(para.slice(start, end));
                    if (end >= para.length) break;
                    start = Math.max(0, end - overlapChars);
                }
                continue;
            }

            const candidate = buffer ? `${buffer}\n\n${para}` : para;
            if (candidate.length <= maxChunkChars) {
                buffer = candidate;
            } else {
                pushChunk(buffer);
                const tail = buffer.slice(Math.max(0, buffer.length - overlapChars)).trim();
                buffer = tail ? `${tail}\n\n${para}` : para;
                if (buffer.length > maxChunkChars) {
                    buffer = para;
                }
            }
        }

        if (buffer) {
            pushChunk(buffer);
        }
    }

    return chunks;
};
