import prisma from "../config/prisma.js";
import { isValidUUID, parsePagination } from "../utils/validators.js";
import { handlePrismaError } from "../utils/prismaError.js";

const FEEDBACK_STATUSES = ["Pending", "Reviewed", "Resolved", "Rejected"];
const ALLOWED_CATEGORIES = [
    "General Experience",
    "Dashboard Usability",
    "AI Business Advisor",
    "Business Ideas",
    "Financial Management",
    "Government Schemes",
    "Local Market Insights",
    "My Business Profile",
    "Language & Translation",
    "Other"
];

const formatCustomerFeedback = (row) => ({
    id: row.id,
    rating: row.rating,
    category: row.category,
    subject: row.subject,
    message: row.message,
    status: row.status,
    isPublic: row.isPublic,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
});

// Public formatter strictly omits ALL personal customer information (no name, email, phone, userId)
const formatPublicFeedback = (row) => ({
    id: row.id,
    rating: row.rating,
    category: row.category,
    subject: row.subject,
    message: row.message,
    createdAt: row.createdAt
});

// POST /api/feedback (Customer)
export const submitFeedback = async (req, res) => {
    try {
        const { rating, category, subject, message } = req.body || {};

        const numericRating = Number(rating);
        if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
            return res.status(400).json({
                success: false,
                message: "Rating must be an integer between 1 and 5."
            });
        }

        if (typeof category !== "string" || !category.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category is required."
            });
        }
        const cleanCategory = category.trim();
        if (cleanCategory.length > 80) {
            return res.status(400).json({
                success: false,
                message: "Category must not exceed 80 characters."
            });
        }

        if (typeof subject !== "string" || subject.trim().length < 3 || subject.trim().length > 120) {
            return res.status(400).json({
                success: false,
                message: "Subject must be between 3 and 120 characters."
            });
        }

        if (typeof message !== "string" || message.trim().length < 5 || message.trim().length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Message must be between 5 and 1000 characters."
            });
        }

        const feedback = await prisma.feedback.create({
            data: {
                userId: req.user.id,
                rating: numericRating,
                category: cleanCategory,
                subject: subject.trim(),
                message: message.trim(),
                status: "Pending",
                isPublic: false
            }
        });

        return res.status(201).json({
            success: true,
            message: "Thank you! Your feedback has been submitted for review.",
            feedback: formatCustomerFeedback(feedback)
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to submit feedback.", "Submit Feedback Error");
    }
};

// GET /api/feedback/my (Customer — strictly own feedback)
export const getMyFeedback = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ success: false, message: pagination.error });
        }

        const where = { userId: req.user.id };
        const fetched = await prisma.feedback.findMany({
            where,
            orderBy: { createdAt: "desc" },
            skip: pagination.skip,
            take: pagination.enabled ? pagination.take + 1 : pagination.take
        });

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const items = (hasMore ? fetched.slice(0, pagination.take) : fetched).map(formatCustomerFeedback);

        const response = {
            success: true,
            count: items.length,
            categories: ALLOWED_CATEGORIES,
            feedback: items
        };
        if (pagination.enabled) {
            response.pagination = {
                page: pagination.page,
                limit: pagination.limit,
                hasMore
            };
        }

        return res.status(200).json(response);
    } catch (error) {
        return handlePrismaError(res, error, "Unable to load your feedback.", "Get My Feedback Error");
    }
};

// GET /api/feedback/public (Public — admin-approved feedback ONLY, zero personal info)
export const getPublicFeedback = async (req, res) => {
    try {
        const limitRaw = Number.parseInt(req.query.limit || "6", 10);
        const limit = Number.isInteger(limitRaw) && limitRaw >= 1 && limitRaw <= 20 ? limitRaw : 6;

        const rows = await prisma.feedback.findMany({
            where: {
                isPublic: true,
                status: { in: ["Reviewed", "Resolved"] }
            },
            orderBy: { createdAt: "desc" },
            take: limit,
            select: {
                id: true,
                rating: true,
                category: true,
                subject: true,
                message: true,
                createdAt: true
            }
        });

        return res.status(200).json({
            success: true,
            count: rows.length,
            feedback: rows.map(formatPublicFeedback)
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to load public feedback.", "Get Public Feedback Error");
    }
};

// GET /api/admin/feedback (Admin only — filterable by category, rating, status, dateFrom, dateTo)
export const getAllFeedbackAdmin = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ success: false, message: pagination.error });
        }

        const where = {};
        const { category, rating, status, dateFrom, dateTo } = req.query;

        if (category && typeof category === "string" && category.trim()) {
            where.category = { equals: category.trim(), mode: "insensitive" };
        }
        if (rating !== undefined && rating !== "") {
            const parsedRating = Number(rating);
            if (!Number.isInteger(parsedRating) || parsedRating < 1 || parsedRating > 5) {
                return res.status(400).json({ success: false, message: "Rating filter must be 1–5." });
            }
            where.rating = parsedRating;
        }
        if (status && typeof status === "string" && status.trim()) {
            if (!FEEDBACK_STATUSES.includes(status.trim())) {
                return res.status(400).json({ success: false, message: "Invalid feedback status filter." });
            }
            where.status = status.trim();
        }
        if (dateFrom || dateTo) {
            where.createdAt = {};
            if (dateFrom) {
                const start = new Date(String(dateFrom));
                if (Number.isNaN(start.getTime())) {
                    return res.status(400).json({ success: false, message: "Invalid dateFrom value." });
                }
                where.createdAt.gte = start;
            }
            if (dateTo) {
                const end = new Date(String(dateTo));
                if (Number.isNaN(end.getTime())) {
                    return res.status(400).json({ success: false, message: "Invalid dateTo value." });
                }
                end.setHours(23, 59, 59, 999);
                where.createdAt.lte = end;
            }
        }

        const [fetched, totalCount] = await Promise.all([
            prisma.feedback.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip: pagination.skip,
                take: pagination.enabled ? pagination.take + 1 : pagination.take,
                include: {
                    user: {
                        select: { id: true, name: true, email: true }
                    }
                }
            }),
            prisma.feedback.count({ where })
        ]);

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const items = (hasMore ? fetched.slice(0, pagination.take) : fetched).map((row) => ({
            ...formatCustomerFeedback(row),
            adminNotes: row.adminNotes ?? null,
            customer: row.user
        }));

        const response = {
            success: true,
            totalCount,
            count: items.length,
            feedback: items
        };
        if (pagination.enabled) {
            response.pagination = {
                page: pagination.page,
                limit: pagination.limit,
                hasMore
            };
        }

        return res.status(200).json(response);
    } catch (error) {
        return handlePrismaError(res, error, "Unable to fetch feedback records.", "Admin Get Feedback Error");
    }
};

// PATCH /api/admin/feedback/:id/status (Admin only)
export const updateFeedbackStatusAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid feedback ID." });
        }

        const { status, adminNotes } = req.body || {};
        if (!FEEDBACK_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Pending, Reviewed, Resolved, or Rejected."
            });
        }

        const data = { status };
        // Automatically revoke public visibility when marked Pending or Rejected
        if (status === "Pending" || status === "Rejected") {
            data.isPublic = false;
        }
        if (adminNotes !== undefined) {
            data.adminNotes =
                typeof adminNotes === "string" && adminNotes.trim()
                    ? adminNotes.trim().slice(0, 500)
                    : null;
        }

        const updated = await prisma.feedback.update({
            where: { id },
            data
        });

        return res.status(200).json({
            success: true,
            message: `Feedback marked as ${status}.`,
            feedback: {
                ...formatCustomerFeedback(updated),
                adminNotes: updated.adminNotes ?? null
            }
        });
    } catch (error) {
        if (error?.code === "P2025") {
            return res.status(404).json({ success: false, message: "Feedback record not found." });
        }
        return handlePrismaError(res, error, "Unable to update feedback status.", "Update Feedback Status Error");
    }
};

// PATCH /api/admin/feedback/:id/visibility (Admin only)
export const updateFeedbackVisibilityAdmin = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid feedback ID." });
        }

        const { isPublic } = req.body || {};
        if (typeof isPublic !== "boolean") {
            return res.status(400).json({ success: false, message: "isPublic must be a boolean." });
        }

        const existing = await prisma.feedback.findUnique({ where: { id }, select: { id: true, status: true } });
        if (!existing) {
            return res.status(404).json({ success: false, message: "Feedback record not found." });
        }

        if (isPublic && existing.status !== "Reviewed" && existing.status !== "Resolved") {
            return res.status(400).json({
                success: false,
                message: "Only Reviewed or Resolved feedback can be approved for public display."
            });
        }

        const updated = await prisma.feedback.update({
            where: { id },
            data: { isPublic }
        });

        return res.status(200).json({
            success: true,
            message: isPublic
                ? "Feedback approved for public display."
                : "Feedback removed from public display.",
            feedback: formatCustomerFeedback(updated)
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to update feedback visibility.", "Update Feedback Visibility Error");
    }
};
