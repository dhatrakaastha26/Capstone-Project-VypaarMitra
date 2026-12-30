import crypto from "node:crypto";
import prisma, { pool } from "../config/prisma.js";
import {
    computeSha256,
    deleteDocumentFile,
    readDocumentFile,
    saveDocumentFile,
    validateUploadedDocumentFile
} from "./documentStorageService.js";
import { extractTextFromBuffer } from "./documentExtractionService.js";
import { chunkDocumentPages } from "./chunkingService.js";
import {
    generateChunkEmbeddings,
    getEmbeddingMetadata,
    toPgVectorLiteral
} from "./embeddingService.js";

export const DOCUMENT_CATEGORIES = [
    "GovernmentSchemes",
    "GovernmentPolicies",
    "BusinessRegistration",
    "RuralEntrepreneurship",
    "AgricultureAndDairy",
    "SmallScaleManufacturing",
    "FinancialGuidance",
    "BusinessOperations",
    "Other"
];

export const DOCUMENT_CATEGORY_LABELS = {
    GovernmentSchemes: "Government Schemes",
    GovernmentPolicies: "Government Policies",
    BusinessRegistration: "Business Registration",
    RuralEntrepreneurship: "Rural Entrepreneurship",
    AgricultureAndDairy: "Agriculture and Dairy",
    SmallScaleManufacturing: "Small-Scale Manufacturing",
    FinancialGuidance: "Financial Guidance",
    BusinessOperations: "Business Operations",
    Other: "Other"
};

const CATEGORY_MAP = new Map([
    ...DOCUMENT_CATEGORIES.map((c) => [c.toLowerCase(), c]),
    ...Object.entries(DOCUMENT_CATEGORY_LABELS).map(([k, label]) => [label.toLowerCase(), k])
]);

export const normalizeDocumentCategory = (raw) => {
    if (typeof raw !== "string") return null;
    return CATEGORY_MAP.get(raw.trim().toLowerCase()) || null;
};

export const recordDocumentAudit = async ({ documentId, actorId, action, details = null }) => {
    await prisma.documentAuditLog.create({
        data: {
            id: crypto.randomUUID(),
            documentId,
            actorId,
            action,
            details: details || undefined
        }
    });
};

/**
 * Process a specific DocumentVersion: extract text -> detect OCR requirement ->
 * check contentHash -> chunk -> generate embeddings -> store in pgvector transactionally.
 */
export const processDocumentVersion = async ({
    documentId,
    versionId,
    actorId,
    forceReprocess = false
}) => {
    const doc = await prisma.knowledgeDocument.findUnique({ where: { id: documentId } });
    const version = await prisma.documentVersion.findUnique({ where: { id: versionId } });
    if (!doc || !version || version.documentId !== documentId) {
        throw new Error("Document or version not found.");
    }

    await prisma.knowledgeDocument.update({
        where: { id: documentId },
        data: {
            processingStatus: "Processing",
            processingError: null
        }
    });

    try {
        const buffer = await readDocumentFile(version.storageKey);
        const extracted = await extractTextFromBuffer({
            buffer,
            mimeType: version.mimeType,
            originalFilename: version.originalFilename
        });

        if (extracted.ocrRequired || extracted.emptyExtraction) {
            const msg = extracted.ocrRequired
                ? "Scanned or image-only PDF detected. OCR is required before this document can be indexed."
                : "No meaningful text could be extracted from this document.";

            await prisma.$transaction([
                prisma.documentVersion.update({
                    where: { id: versionId },
                    data: {
                        extractedText: "",
                        pageCount: extracted.pageCount || 0,
                        ocrRequired: Boolean(extracted.ocrRequired)
                    }
                }),
                prisma.knowledgeDocument.update({
                    where: { id: documentId },
                    data: {
                        processingStatus: "Failed",
                        ocrRequired: Boolean(extracted.ocrRequired),
                        processingError: msg
                    }
                })
            ]);

            await recordDocumentAudit({
                documentId,
                actorId,
                action: extracted.ocrRequired ? "OCR_REQUIRED" : "FAILED",
                details: { versionNumber: version.versionNumber, reason: msg }
            });

            return { status: "Failed", ocrRequired: Boolean(extracted.ocrRequired), error: msg };
        }

        const newContentHash = computeSha256(extracted.fullText);
        const embedMeta = getEmbeddingMetadata();

        // Skip regenerating embeddings if content and embedding model are unchanged
        const existingActiveChunkCount = await prisma.documentChunk.count({
            where: {
                documentId,
                isActive: true,
                embeddingModel: embedMeta.model,
                embeddingVersion: embedMeta.version
            }
        });

        if (
            !forceReprocess &&
            doc.contentHash === newContentHash &&
            existingActiveChunkCount > 0 &&
            doc.processingStatus === "Processed"
        ) {
            await prisma.documentVersion.update({
                where: { id: versionId },
                data: {
                    extractedText: extracted.fullText,
                    pageCount: extracted.pageCount,
                    ocrRequired: false,
                    embeddingModel: embedMeta.model,
                    embeddingDimension: embedMeta.dimension
                }
            });
            await prisma.knowledgeDocument.update({
                where: { id: documentId },
                data: {
                    processingStatus: "Processed",
                    ocrRequired: false,
                    processingError: null
                }
            });
            return { status: "Processed", reusedEmbeddings: true, chunkCount: existingActiveChunkCount };
        }

        const chunks = chunkDocumentPages({
            pages: extracted.pages,
            documentMeta: {
                documentId,
                title: doc.title,
                category: doc.category,
                language: doc.language,
                officialSourceUrl: doc.officialSourceUrl || null,
                versionNumber: version.versionNumber
            }
        });

        if (chunks.length === 0) {
            throw new Error("Chunking produced zero usable text chunks.");
        }

        const vectors = await generateChunkEmbeddings(chunks.map((c) => c.content));

        // Transactional replacement of active chunks + pgvector embeddings
        const client = await pool.connect();
        try {
            await client.query("BEGIN");
            await client.query(
                `UPDATE "DocumentChunk" SET "isActive" = false WHERE "documentId" = $1 AND "isActive" = true`,
                [documentId]
            );

            for (let i = 0; i < chunks.length; i += 1) {
                const chunk = chunks[i];
                const vectorLiteral = toPgVectorLiteral(vectors[i], embedMeta.dimension);
                await client.query(
                    `INSERT INTO "DocumentChunk" (
                        "id", "documentId", "versionId", "chunkIndex", "pageNumber",
                        "sectionTitle", "content", "tokenEstimate", "metadata",
                        "embeddingModel", "embeddingVersion", "embeddingDimension", "embedding", "isActive"
                    ) VALUES (
                        $1, $2, $3, $4, $5,
                        $6, $7, $8, $9::jsonb,
                        $10, $11, $12, $13::vector, true
                    )`,
                    [
                        crypto.randomUUID(),
                        documentId,
                        versionId,
                        chunk.chunkIndex,
                        chunk.pageNumber,
                        chunk.sectionTitle,
                        chunk.content,
                        chunk.tokenEstimate,
                        JSON.stringify(chunk.metadata),
                        embedMeta.model,
                        embedMeta.version,
                        embedMeta.dimension,
                        vectorLiteral
                    ]
                );
            }

            await client.query("COMMIT");
        } catch (txErr) {
            await client.query("ROLLBACK").catch(() => {});
            throw txErr;
        } finally {
            client.release();
        }

        // Successfully processed documents ALWAYS remain Pending verification until an admin verifies!
        await prisma.$transaction([
            prisma.documentVersion.update({
                where: { id: versionId },
                data: {
                    extractedText: extracted.fullText,
                    pageCount: extracted.pageCount,
                    ocrRequired: false,
                    embeddingModel: embedMeta.model,
                    embeddingDimension: embedMeta.dimension
                }
            }),
            prisma.knowledgeDocument.update({
                where: { id: documentId },
                data: {
                    processingStatus: "Processed",
                    ocrRequired: false,
                    processingError: null,
                    contentHash: newContentHash
                }
            })
        ]);

        await recordDocumentAudit({
            documentId,
            actorId,
            action: "PROCESSED",
            details: {
                versionNumber: version.versionNumber,
                pageCount: extracted.pageCount,
                chunkCount: chunks.length,
                embeddingModel: embedMeta.model
            }
        });

        return { status: "Processed", ocrRequired: false, chunkCount: chunks.length };
    } catch (err) {
        const message = String(err?.message || "Document processing failed.").slice(0, 950);
        await prisma.knowledgeDocument.update({
            where: { id: documentId },
            data: {
                processingStatus: "Failed",
                processingError: message
            }
        }).catch(() => {});

        await recordDocumentAudit({
            documentId,
            actorId,
            action: "FAILED",
            details: { versionNumber: version.versionNumber, error: message }
        }).catch(() => {});

        return { status: "Failed", error: message };
    }
};

/**
 * Create a new knowledge document, store original file, check duplicate checksum,
 * and trigger asynchronous processing.
 */
export const createKnowledgeDocument = async ({
    file,
    title,
    description = null,
    category = "GovernmentSchemes",
    language = "English",
    officialSourceUrl = null,
    publicationDate = null,
    expiresAt = null,
    isPrivate = false,
    ownerId = null,
    actorId,
    processAsync = true
}) => {
    const fileCheck = validateUploadedDocumentFile(file);
    if (fileCheck.error) {
        return { error: fileCheck.error, statusCode: 400 };
    }

    const fileChecksum = computeSha256(file.buffer);
    const duplicate = await prisma.documentVersion.findFirst({
        where: {
            fileChecksum,
            document: {
                lifecycleStatus: { not: "Inactive" }
            }
        },
        include: {
            document: { select: { id: true, title: true } }
        }
    });

    if (duplicate) {
        return {
            error: `Duplicate document detected. This file matches existing document "${duplicate.document.title}".`,
            statusCode: 409,
            duplicateDocumentId: duplicate.document.id
        };
    }

    const documentId = crypto.randomUUID();
    const versionId = crypto.randomUUID();
    const { storageKey } = await saveDocumentFile({
        documentId,
        versionNumber: 1,
        extension: fileCheck.extension,
        mimeType: fileCheck.mimeType,
        buffer: file.buffer
    });

    try {
        const doc = await prisma.$transaction(async (tx) => {
            const created = await tx.knowledgeDocument.create({
                data: {
                    id: documentId,
                    title,
                    description,
                    category,
                    language,
                    officialSourceUrl,
                    publicationDate,
                    expiresAt,
                    processingStatus: "Pending",
                    verificationStatus: "Pending",
                    lifecycleStatus: "Active",
                    currentVersionNumber: 1,
                    isPrivate: Boolean(isPrivate),
                    ownerId: isPrivate ? (ownerId || actorId) : null,
                    createdById: actorId,
                    updatedById: actorId
                }
            });

            await tx.documentVersion.create({
                data: {
                    id: versionId,
                    documentId,
                    versionNumber: 1,
                    originalFilename: fileCheck.originalFilename,
                    mimeType: fileCheck.mimeType,
                    fileSizeBytes: fileCheck.fileSizeBytes,
                    storageKey,
                    fileChecksum,
                    uploadedById: actorId
                }
            });

            await tx.documentAuditLog.create({
                data: {
                    id: crypto.randomUUID(),
                    documentId,
                    actorId,
                    action: "UPLOADED",
                    details: {
                        originalFilename: fileCheck.originalFilename,
                        fileSizeBytes: fileCheck.fileSizeBytes,
                        mimeType: fileCheck.mimeType
                    }
                }
            });

            return created;
        });

        if (processAsync) {
            setImmediate(() => {
                processDocumentVersion({ documentId, versionId, actorId }).catch((e) => {
                    console.error("Async document processing error:", e.message);
                });
            });
            return { document: doc, versionId, processingQueued: true };
        }

        const result = await processDocumentVersion({ documentId, versionId, actorId });
        const refreshed = await prisma.knowledgeDocument.findUnique({ where: { id: documentId } });
        return { document: refreshed, versionId, processingResult: result };
    } catch (err) {
        await deleteDocumentFile(storageKey);
        throw err;
    }
};

/**
 * Replace document file with a new version; resets verificationStatus to Pending
 * and deactivates old chunks once the new version processes.
 */
export const replaceKnowledgeDocumentFile = async ({
    documentId,
    file,
    actorId,
    processAsync = true
}) => {
    const existing = await prisma.knowledgeDocument.findUnique({ where: { id: documentId } });
    if (!existing) {
        return { error: "Document not found.", statusCode: 404 };
    }

    const fileCheck = validateUploadedDocumentFile(file);
    if (fileCheck.error) {
        return { error: fileCheck.error, statusCode: 400 };
    }

    const fileChecksum = computeSha256(file.buffer);
    const nextVersionNumber = existing.currentVersionNumber + 1;
    const versionId = crypto.randomUUID();
    const { storageKey } = await saveDocumentFile({
        documentId,
        versionNumber: nextVersionNumber,
        extension: fileCheck.extension,
        mimeType: fileCheck.mimeType,
        buffer: file.buffer
    });

    await prisma.$transaction([
        prisma.documentVersion.create({
            data: {
                id: versionId,
                documentId,
                versionNumber: nextVersionNumber,
                originalFilename: fileCheck.originalFilename,
                mimeType: fileCheck.mimeType,
                fileSizeBytes: fileCheck.fileSizeBytes,
                storageKey,
                fileChecksum,
                uploadedById: actorId
            }
        }),
        prisma.knowledgeDocument.update({
            where: { id: documentId },
            data: {
                currentVersionNumber: nextVersionNumber,
                processingStatus: "Pending",
                verificationStatus: "Pending",
                verifiedById: null,
                verifiedAt: null,
                verificationNotes: null,
                ocrRequired: false,
                processingError: null,
                updatedById: actorId
            }
        }),
        prisma.documentChunk.updateMany({
            where: { documentId, isActive: true },
            data: { isActive: false }
        }),
        prisma.documentAuditLog.create({
            data: {
                id: crypto.randomUUID(),
                documentId,
                actorId,
                action: "REPLACED",
                details: {
                    versionNumber: nextVersionNumber,
                    originalFilename: fileCheck.originalFilename
                }
            }
        })
    ]);

    if (processAsync) {
        setImmediate(() => {
            processDocumentVersion({
                documentId,
                versionId,
                actorId,
                forceReprocess: true
            }).catch((e) => console.error("Async replacement processing error:", e.message));
        });
        return { versionNumber: nextVersionNumber, versionId, processingQueued: true };
    }

    const result = await processDocumentVersion({
        documentId,
        versionId,
        actorId,
        forceReprocess: true
    });
    return { versionNumber: nextVersionNumber, versionId, processingResult: result };
};

export const getKnowledgeBaseOverviewStats = async () => {
    const [
        totalDocuments,
        verifiedDocuments,
        pendingDocuments,
        processingDocuments,
        failedDocuments,
        expiredDocuments,
        rejectedDocuments,
        inactiveDocuments
    ] = await Promise.all([
        prisma.knowledgeDocument.count(),
        prisma.knowledgeDocument.count({
            where: {
                verificationStatus: "Verified",
                lifecycleStatus: "Active"
            }
        }),
        prisma.knowledgeDocument.count({
            where: {
                OR: [{ processingStatus: "Pending" }, { verificationStatus: "Pending" }]
            }
        }),
        prisma.knowledgeDocument.count({ where: { processingStatus: "Processing" } }),
        prisma.knowledgeDocument.count({ where: { processingStatus: "Failed" } }),
        prisma.knowledgeDocument.count({
            where: {
                OR: [
                    { lifecycleStatus: "Expired" },
                    { expiresAt: { lt: new Date() } }
                ]
            }
        }),
        prisma.knowledgeDocument.count({ where: { verificationStatus: "Rejected" } }),
        prisma.knowledgeDocument.count({ where: { lifecycleStatus: "Inactive" } })
    ]);

    return {
        totalDocuments,
        verifiedDocuments,
        pendingDocuments,
        processingDocuments,
        failedDocuments,
        expiredDocuments,
        rejectedDocuments,
        inactiveDocuments
    };
};
