import crypto from "node:crypto";
import prisma from "../config/prisma.js";
import {
    createKnowledgeDocument,
    getKnowledgeBaseOverviewStats,
    normalizeDocumentCategory,
    processDocumentVersion,
    recordDocumentAudit,
    replaceKnowledgeDocumentFile
} from "../services/knowledgeBaseService.js";
import { deleteDocumentFile } from "../services/documentStorageService.js";
import { validateLanguage } from "../utils/languages.js";
import {
    isValidUUID,
    parsePagination,
    validateOptionalText,
    validateRequiredText
} from "../utils/validators.js";
import { handlePrismaError } from "../utils/prismaError.js";

const parseOptionalDate = (raw, label) => {
    if (raw === undefined || raw === null || raw === "") return { value: null };
    const dt = new Date(raw);
    if (Number.isNaN(dt.getTime())) {
        return { error: `Invalid ${label}.` };
    }
    return { value: dt };
};

const validateOptionalUrl = (raw) => {
    if (raw === undefined || raw === null || String(raw).trim() === "") return { value: null };
    const trimmed = String(raw).trim();
    if (trimmed.length > 2000) return { error: "Official source URL must not exceed 2000 characters." };
    try {
        const parsed = new URL(trimmed);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
            return { error: "Official source URL must use http or https." };
        }
        return { value: trimmed };
    } catch {
        return { error: "Official source URL must be a valid URL." };
    }
};

export const getOverview = async (req, res) => {
    try {
        const overview = await getKnowledgeBaseOverviewStats();
        return res.status(200).json({ success: true, overview });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to fetch knowledge base overview.", "KB Overview Error");
    }
};

export const listDocuments = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ success: false, message: pagination.error });
        }

        const {
            search,
            category,
            language,
            processingStatus,
            verificationStatus,
            lifecycleStatus
        } = req.query;

        const where = {};

        if (typeof search === "string" && search.trim()) {
            const q = search.trim();
            where.OR = [
                { title: { contains: q, mode: "insensitive" } },
                { description: { contains: q, mode: "insensitive" } }
            ];
        }

        if (category) {
            const normCat = normalizeDocumentCategory(category);
            if (!normCat) return res.status(400).json({ success: false, message: "Invalid document category." });
            where.category = normCat;
        }

        if (language) {
            const langCheck = validateLanguage(language);
            if (langCheck.error) return res.status(400).json({ success: false, message: langCheck.error });
            where.language = langCheck.value;
        }

        if (processingStatus) where.processingStatus = processingStatus;
        if (verificationStatus) where.verificationStatus = verificationStatus;
        if (lifecycleStatus) where.lifecycleStatus = lifecycleStatus;

        const [fetched, total] = await Promise.all([
            prisma.knowledgeDocument.findMany({
                where,
                include: {
                    verifiedBy: { select: { id: true, name: true, email: true } },
                    createdBy: { select: { id: true, name: true } },
                    _count: { select: { chunks: true, versions: true } }
                },
                orderBy: { createdAt: "desc" },
                skip: pagination.skip,
                take: pagination.enabled ? pagination.take + 1 : pagination.take
            }),
            prisma.knowledgeDocument.count({ where })
        ]);

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const documents = hasMore ? fetched.slice(0, pagination.take) : fetched;

        return res.status(200).json({
            success: true,
            total,
            count: documents.length,
            documents,
            ...(pagination.enabled && {
                pagination: { page: pagination.page, limit: pagination.limit, hasMore }
            })
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to list knowledge base documents.", "KB List Error");
    }
};

export const getDocumentById = async (req, res) => {
    try {
        if (!isValidUUID(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid document ID." });
        }

        const document = await prisma.knowledgeDocument.findUnique({
            where: { id: req.params.id },
            include: {
                verifiedBy: { select: { id: true, name: true, email: true } },
                createdBy: { select: { id: true, name: true, email: true } },
                versions: {
                    orderBy: { versionNumber: "desc" },
                    include: { uploadedBy: { select: { id: true, name: true } } }
                },
                auditLogs: {
                    orderBy: { createdAt: "desc" },
                    take: 30,
                    include: { actor: { select: { id: true, name: true, email: true } } }
                },
                schemes: {
                    include: { scheme: { select: { id: true, schemeName: true, status: true } } }
                },
                _count: { select: { chunks: { where: { isActive: true } } } }
            }
        });

        if (!document) {
            return res.status(404).json({ success: false, message: "Document not found." });
        }

        return res.status(200).json({ success: true, document });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to fetch document details.", "KB Detail Error");
    }
};

export const uploadDocument = async (req, res) => {
    try {
        const {
            title,
            description,
            category = "GovernmentSchemes",
            language = "English",
            officialSourceUrl,
            publicationDate,
            expiresAt,
            processSync
        } = req.body || {};

        const titleCheck = validateRequiredText(title, "Document title", 200);
        if (titleCheck.error) return res.status(400).json({ success: false, message: titleCheck.error });

        const descCheck = validateOptionalText(description, "Description", 1000);
        if (descCheck.error) return res.status(400).json({ success: false, message: descCheck.error });

        const normCategory = normalizeDocumentCategory(category) || "GovernmentSchemes";
        const langCheck = validateLanguage(language);
        if (langCheck.error) return res.status(400).json({ success: false, message: langCheck.error });

        const urlCheck = validateOptionalUrl(officialSourceUrl);
        if (urlCheck.error) return res.status(400).json({ success: false, message: urlCheck.error });

        const pubDateCheck = parseOptionalDate(publicationDate, "publication date");
        if (pubDateCheck.error) return res.status(400).json({ success: false, message: pubDateCheck.error });

        const expDateCheck = parseOptionalDate(expiresAt, "expiry date");
        if (expDateCheck.error) return res.status(400).json({ success: false, message: expDateCheck.error });

        const result = await createKnowledgeDocument({
            file: req.file,
            title: titleCheck.value,
            description: descCheck.value ?? null,
            category: normCategory,
            language: langCheck.value,
            officialSourceUrl: urlCheck.value,
            publicationDate: pubDateCheck.value,
            expiresAt: expDateCheck.value,
            actorId: req.user.id,
            processAsync: processSync !== "true"
        });

        if (result.error) {
            return res.status(result.statusCode || 400).json({
                success: false,
                message: result.error,
                ...(result.duplicateDocumentId && { duplicateDocumentId: result.duplicateDocumentId })
            });
        }

        return res.status(201).json({
            success: true,
            message: result.processingQueued
                ? "Document uploaded and queued for processing."
                : "Document uploaded and processed.",
            document: result.document,
            processingQueued: Boolean(result.processingQueued),
            processingResult: result.processingResult || null
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to upload document.", "KB Upload Error");
    }
};

export const updateDocumentMetadata = async (req, res) => {
    try {
        if (!isValidUUID(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid document ID." });
        }

        const body = req.body || {};
        const updates = { updatedById: req.user.id };

        if (body.title !== undefined) {
            const check = validateRequiredText(body.title, "Document title", 200);
            if (check.error) return res.status(400).json({ success: false, message: check.error });
            updates.title = check.value;
        }
        if (body.description !== undefined) {
            const check = validateOptionalText(body.description, "Description", 1000);
            if (check.error) return res.status(400).json({ success: false, message: check.error });
            updates.description = check.value ?? null;
        }
        if (body.category !== undefined) {
            const normCat = normalizeDocumentCategory(body.category);
            if (!normCat) return res.status(400).json({ success: false, message: "Invalid document category." });
            updates.category = normCat;
        }
        if (body.language !== undefined) {
            const langCheck = validateLanguage(body.language);
            if (langCheck.error) return res.status(400).json({ success: false, message: langCheck.error });
            updates.language = langCheck.value;
        }
        if (body.officialSourceUrl !== undefined) {
            const urlCheck = validateOptionalUrl(body.officialSourceUrl);
            if (urlCheck.error) return res.status(400).json({ success: false, message: urlCheck.error });
            updates.officialSourceUrl = urlCheck.value;
        }
        if (body.publicationDate !== undefined) {
            const dCheck = parseOptionalDate(body.publicationDate, "publication date");
            if (dCheck.error) return res.status(400).json({ success: false, message: dCheck.error });
            updates.publicationDate = dCheck.value;
        }
        if (body.expiresAt !== undefined) {
            const dCheck = parseOptionalDate(body.expiresAt, "expiry date");
            if (dCheck.error) return res.status(400).json({ success: false, message: dCheck.error });
            updates.expiresAt = dCheck.value;
        }

        const updated = await prisma.knowledgeDocument.update({
            where: { id: req.params.id },
            data: updates
        });

        await recordDocumentAudit({
            documentId: updated.id,
            actorId: req.user.id,
            action: "UPDATED",
            details: { fields: Object.keys(updates).filter((k) => k !== "updatedById") }
        });

        return res.status(200).json({
            success: true,
            message: "Document metadata updated.",
            document: updated
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to update document metadata.", "KB Update Error");
    }
};

export const replaceDocumentFile = async (req, res) => {
    try {
        if (!isValidUUID(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid document ID." });
        }

        const result = await replaceKnowledgeDocumentFile({
            documentId: req.params.id,
            file: req.file,
            actorId: req.user.id,
            processAsync: req.body?.processSync !== "true"
        });

        if (result.error) {
            return res.status(result.statusCode || 400).json({ success: false, message: result.error });
        }

        return res.status(200).json({
            success: true,
            message: "Document replacement uploaded and queued for processing.",
            ...result
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to replace document file.", "KB Replace Error");
    }
};

export const retryDocumentProcessing = async (req, res) => {
    try {
        if (!isValidUUID(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid document ID." });
        }

        const doc = await prisma.knowledgeDocument.findUnique({
            where: { id: req.params.id },
            include: {
                versions: { orderBy: { versionNumber: "desc" }, take: 1 }
            }
        });

        if (!doc || doc.versions.length === 0) {
            return res.status(404).json({ success: false, message: "Document version not found." });
        }

        await recordDocumentAudit({
            documentId: doc.id,
            actorId: req.user.id,
            action: "RETRIED",
            details: { versionNumber: doc.versions[0].versionNumber }
        });

        const result = await processDocumentVersion({
            documentId: doc.id,
            versionId: doc.versions[0].id,
            actorId: req.user.id,
            forceReprocess: true
        });

        return res.status(200).json({
            success: true,
            message: result.status === "Processed" ? "Document reprocessed successfully." : "Reprocessing failed.",
            result
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to retry document processing.", "KB Retry Error");
    }
};

export const verifyDocument = async (req, res) => {
    try {
        if (!isValidUUID(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid document ID." });
        }

        const { decision, verificationNotes } = req.body || {};
        if (decision !== "Verified" && decision !== "Rejected") {
            return res.status(400).json({
                success: false,
                message: "Decision must be 'Verified' or 'Rejected'."
            });
        }

        const doc = await prisma.knowledgeDocument.findUnique({ where: { id: req.params.id } });
        if (!doc) {
            return res.status(404).json({ success: false, message: "Document not found." });
        }

        if (decision === "Verified" && doc.processingStatus !== "Processed") {
            return res.status(400).json({
                success: false,
                message: "Only successfully processed documents can be verified."
            });
        }

        const notesCheck = validateOptionalText(verificationNotes, "Verification notes", 1000);
        if (notesCheck.error) return res.status(400).json({ success: false, message: notesCheck.error });

        const updated = await prisma.knowledgeDocument.update({
            where: { id: doc.id },
            data: {
                verificationStatus: decision,
                verifiedById: req.user.id,
                verifiedAt: new Date(),
                verificationNotes: notesCheck.value ?? null,
                updatedById: req.user.id
            }
        });

        await recordDocumentAudit({
            documentId: doc.id,
            actorId: req.user.id,
            action: decision === "Verified" ? "VERIFIED" : "REJECTED",
            details: { notes: notesCheck.value ?? null }
        });

        return res.status(200).json({
            success: true,
            message: `Document ${decision.toLowerCase()} successfully.`,
            document: updated
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to update document verification.", "KB Verify Error");
    }
};

export const updateDocumentLifecycle = async (req, res) => {
    try {
        if (!isValidUUID(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid document ID." });
        }

        const { lifecycleStatus } = req.body || {};
        if (!["Active", "Inactive", "Expired"].includes(lifecycleStatus)) {
            return res.status(400).json({
                success: false,
                message: "lifecycleStatus must be 'Active', 'Inactive', or 'Expired'."
            });
        }

        const doc = await prisma.knowledgeDocument.findUnique({ where: { id: req.params.id } });
        if (!doc) {
            return res.status(404).json({ success: false, message: "Document not found." });
        }

        const updated = await prisma.$transaction(async (tx) => {
            const u = await tx.knowledgeDocument.update({
                where: { id: doc.id },
                data: {
                    lifecycleStatus,
                    updatedById: req.user.id
                }
            });
            if (lifecycleStatus !== "Active") {
                await tx.documentChunk.updateMany({
                    where: { documentId: doc.id, isActive: true },
                    data: { isActive: false }
                });
            }
            return u;
        });

        await recordDocumentAudit({
            documentId: doc.id,
            actorId: req.user.id,
            action: lifecycleStatus === "Active" ? "ACTIVATED" : lifecycleStatus.toUpperCase(),
            details: { lifecycleStatus }
        });

        return res.status(200).json({
            success: true,
            message: `Document marked as ${lifecycleStatus}.`,
            document: updated
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to update document lifecycle.", "KB Lifecycle Error");
    }
};

export const deleteDocument = async (req, res) => {
    try {
        if (!isValidUUID(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid document ID." });
        }

        const doc = await prisma.knowledgeDocument.findUnique({
            where: { id: req.params.id },
            include: { versions: { select: { storageKey: true } } }
        });

        if (!doc) {
            return res.status(404).json({ success: false, message: "Document not found." });
        }

        await prisma.knowledgeDocument.delete({ where: { id: doc.id } });
        for (const v of doc.versions) {
            await deleteDocumentFile(v.storageKey);
        }

        return res.status(200).json({
            success: true,
            message: "Document and its indexed chunks deleted safely."
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to delete document.", "KB Delete Error");
    }
};
