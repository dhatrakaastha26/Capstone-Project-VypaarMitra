import prisma from "../config/prisma.js";
import { isValidUUID, parsePagination } from "../utils/validators.js";
import { handlePrismaError, isPrismaErrorCode } from "../utils/prismaError.js";

// GET ADMIN DASHBOARD STATISTICS (single PostgreSQL round trip — DB-wide totals)
export const getDashboardStats = async (req, res) => {
    try {
        const rows = await prisma.$queryRaw`
            SELECT
                (SELECT COUNT(*)::int FROM "User") AS "totalUsers",
                (SELECT COUNT(*)::int FROM "User" WHERE "role" = 'customer') AS "totalCustomers",
                (SELECT COUNT(*)::int FROM "User" WHERE "role" = 'customer' AND "isActive" = true) AS "activeCustomers",
                (SELECT COUNT(*)::int FROM "User" WHERE "role" = 'customer' AND "isActive" = false) AS "inactiveCustomers",
                (SELECT COUNT(*)::int FROM "User" u WHERE u."role" = 'customer' AND u."isActive" = true AND NOT EXISTS (SELECT 1 FROM "Business" b WHERE b."ownerId" = u."id" AND b."isActive" = true)) AS "aspiringEntrepreneurs",
                (SELECT COUNT(*)::int FROM "Business" WHERE "isActive" = true) AS "totalBusinesses",
                (SELECT COUNT(*)::int FROM "Business" WHERE "isActive" = true) AS "activeBusinesses",
                (SELECT COUNT(*)::int FROM "Business" WHERE "isActive" = false) AS "inactiveBusinesses",
                (SELECT COUNT(*)::int FROM "Business" WHERE "isActive" = true AND "verificationStatus" = 'Pending') AS "pendingBusinesses",
                (SELECT COUNT(*)::int FROM "BusinessIdea" WHERE "status" <> 'Archived') AS "savedIdeas",
                (SELECT COUNT(*)::int FROM "BusinessIdea" WHERE "status" = 'Archived') AS "archivedIdeas",
                (SELECT COUNT(*)::int FROM "IdeaEvaluation") AS "totalEvaluations",
                (SELECT COUNT(*)::int FROM "MarketAnalysis") AS "totalMarketAnalyses",
                (SELECT COUNT(*)::int FROM "Scheme") AS "totalSchemes",
                (SELECT COUNT(*)::int FROM "Notification") AS "totalNotifications",
                (SELECT COUNT(*)::int FROM "Notification" WHERE "isRead" = false) AS "unreadNotifications",
                (SELECT COUNT(*)::int FROM "AIConversation") AS "totalConversations"
        `;

        const row = rows[0] || {};

        return res.status(200).json({
            success: true,
            message: "Dashboard statistics fetched successfully",
            stats: {
                totalUsers: Number(row.totalUsers || 0),
                totalCustomers: Number(row.totalCustomers || 0),
                activeCustomers: Number(row.activeCustomers || 0),
                inactiveCustomers: Number(row.inactiveCustomers || 0),
                aspiringEntrepreneurs: Number(row.aspiringEntrepreneurs || 0),
                totalBusinesses: Number(row.totalBusinesses || 0),
                activeBusinesses: Number(row.activeBusinesses || 0),
                inactiveBusinesses: Number(row.inactiveBusinesses || 0),
                pendingBusinesses: Number(row.pendingBusinesses || 0),
                savedIdeas: Number(row.savedIdeas || 0),
                archivedIdeas: Number(row.archivedIdeas || 0),
                totalEvaluations: Number(row.totalEvaluations || 0),
                totalMarketAnalyses: Number(row.totalMarketAnalyses || 0),
                totalSchemes: Number(row.totalSchemes || 0),
                totalNotifications: Number(row.totalNotifications || 0),
                unreadNotifications: Number(row.unreadNotifications || 0),
                totalConversations: Number(row.totalConversations || 0)
            }
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Failed to fetch dashboard statistics",
            "Dashboard Stats Error"
        );
    }
};

// GET ALL REGISTERED CUSTOMERS (totalCustomers reflects DB-wide customer count)
export const getAllUsers = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({
                success: false,
                message: pagination.error
            });
        }

        const [fetched, totalCustomers] = await Promise.all([
            prisma.user.findMany({
                where: { role: "customer" },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    role: true,
                    isActive: true,
                    onboardingJourney: true,
                    preferredLanguage: true,
                    createdAt: true
                },
                orderBy: { createdAt: "desc" },
                skip: pagination.skip,
                take: pagination.enabled ? pagination.take + 1 : pagination.take
            }),
            prisma.user.count({ where: { role: "customer" } })
        ]);

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const users = hasMore ? fetched.slice(0, pagination.take) : fetched;

        const response = {
            success: true,
            message: "Customers fetched successfully",
            totalCustomers,
            count: users.length,
            users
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
        return handlePrismaError(
            res,
            error,
            "Failed to fetch customers",
            "Get All Users Error"
        );
    }
};

// ACTIVATE OR DEACTIVATE A CUSTOMER ACCOUNT (ADMIN ONLY)
export const updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const body = req.body || {};

        if (!isValidUUID(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID."
            });
        }

        if ("role" in body) {
            return res.status(400).json({
                success: false,
                message: "User role cannot be modified through this endpoint."
            });
        }

        if (typeof body.isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "isActive must be a boolean value."
            });
        }

        if (id === req.user.id && body.isActive === false) {
            return res.status(400).json({
                success: false,
                message: "You cannot deactivate your own admin account."
            });
        }

        const updatedUser = await prisma.user.update({
            where: {
                id,
                role: "customer"
            },
            data: {
                isActive: body.isActive,
                ...(!body.isActive && { tokenVersion: { increment: 1 } })
            },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                isActive: true,
                updatedAt: true
            }
        });

        return res.status(200).json({
            success: true,
            message: body.isActive
                ? "Customer account activated successfully."
                : "Customer account deactivated successfully.",
            user: updatedUser
        });

    } catch (error) {
        if (isPrismaErrorCode(error, "P2025")) {
            return res.status(404).json({
                success: false,
                message: "Customer account not found."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to update customer account status.",
            "Update User Status Error"
        );
    }
};
