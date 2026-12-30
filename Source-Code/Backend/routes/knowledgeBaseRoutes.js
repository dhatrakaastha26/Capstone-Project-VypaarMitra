import express from "express";
import multer from "multer";
import {
    deleteDocument,
    getDocumentById,
    getOverview,
    listDocuments,
    replaceDocumentFile,
    retryDocumentProcessing,
    updateDocumentLifecycle,
    updateDocumentMetadata,
    uploadDocument,
    verifyDocument
} from "../controllers/knowledgeBaseController.js";
import { adminOnly, protect } from "../middleware/authMiddleware.js";
import { createRateLimiter } from "../middleware/rateLimitMiddleware.js";
import { MAX_DOCUMENT_SIZE_BYTES } from "../services/documentStorageService.js";

const router = express.Router();

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_DOCUMENT_SIZE_BYTES,
        files: 1
    }
});

const kbUploadLimiter = createRateLimiter({
    windowMs: 15 * 60 * 1000,
    max: 30,
    message: "Too many document upload/processing requests. Please wait before trying again."
});

const handleMulterError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                message: "Uploaded file exceeds the 10 MB size limit."
            });
        }
        return res.status(400).json({ success: false, message: err.message });
    }
    if (err) {
        return res.status(400).json({ success: false, message: err.message || "File upload error." });
    }
    return next();
};

// All Knowledge Base management endpoints require authenticated Admin
router.use(protect, adminOnly);

router.get("/overview", getOverview);
router.get("/documents", listDocuments);
router.get("/documents/:id", getDocumentById);
router.post("/documents", kbUploadLimiter, upload.single("file"), handleMulterError, uploadDocument);
router.put("/documents/:id", updateDocumentMetadata);
router.post("/documents/:id/replace", kbUploadLimiter, upload.single("file"), handleMulterError, replaceDocumentFile);
router.post("/documents/:id/retry", kbUploadLimiter, retryDocumentProcessing);
router.patch("/documents/:id/verify", verifyDocument);
router.patch("/documents/:id/lifecycle", updateDocumentLifecycle);
router.delete("/documents/:id", deleteDocument);

export default router;
