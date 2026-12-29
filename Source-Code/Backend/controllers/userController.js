import bcrypt from "bcryptjs";
import prisma from "../config/prisma.js";
import {
    validateName,
    validatePhone,
    validatePassword,
    validateOnboardingJourney
} from "../utils/validators.js";
import { validateLanguage } from "../utils/languages.js";
import { formatUser, decimalToNumber } from "../utils/mappers.js";
import { handlePrismaError, isPrismaErrorCode } from "../utils/prismaError.js";

// GET LOGGED-IN USER PROFILE
export const getMyProfile = async (req, res) => {
    // Reuses non-sensitive user already loaded by protect middleware (0 extra DB queries)
    if (!req.user) {
        return res.status(404).json({
            success: false,
            message: "User not found."
        });
    }

    return res.status(200).json({
        success: true,
        user: formatUser(req.user)
    });
};

// UPDATE USER PROFILE
export const updateProfile = async (req, res) => {
    try {
        const { name, phone } = req.body || {};

        if (name === undefined && phone === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide name or phone to update."
            });
        }

        const data = {};

        if (name !== undefined) {
            const nameCheck = validateName(name);
            if (nameCheck.error) {
                return res.status(400).json({ success: false, message: nameCheck.error });
            }
            data.name = nameCheck.value;
        }

        if (phone !== undefined) {
            const phoneCheck = validatePhone(phone);
            if (phoneCheck.error) {
                return res.status(400).json({ success: false, message: phoneCheck.error });
            }
            data.phone = phoneCheck.value;
        }

        const updatedUser = await prisma.user.update({
            where: { id: req.user.id },
            data,
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true
            }
        });

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully.",
            user: formatUser(updatedUser)
        });

    } catch (error) {
        if (isPrismaErrorCode(error, "P2025")) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to update profile.",
            "Update Profile Error"
        );
    }
};

// CHANGE PASSWORD (increments tokenVersion to invalidate existing sessions)
export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body || {};

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required."
            });
        }

        if (
            typeof currentPassword !== "string" ||
            typeof newPassword !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Passwords must be valid text values."
            });
        }

        const newPasswordCheck = validatePassword(newPassword, "New password");
        if (newPasswordCheck.error) {
            return res.status(400).json({
                success: false,
                message: newPasswordCheck.error
            });
        }

        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: {
                id: true,
                password: true
            }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);

        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        const isSamePassword = await bcrypt.compare(newPassword, user.password);

        if (isSamePassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from current password."
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 12);

        await prisma.user.update({
            where: { id: req.user.id },
            data: {
                password: hashedPassword,
                tokenVersion: { increment: 1 }
            },
            select: { id: true }
        });

        return res.status(200).json({
            success: true,
            message: "Password changed successfully. Please log in again."
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to change password.",
            "Change Password Error"
        );
    }
};

// SAVE ONBOARDING JOURNEY & PREFERRED LANGUAGE (preference only, not authorization)
export const updateOnboarding = async (req, res) => {
    try {
        const { onboardingJourney, preferredLanguage } = req.body || {};

        if (onboardingJourney === undefined && preferredLanguage === undefined) {
            return res.status(400).json({
                success: false,
                message: "Please provide onboardingJourney or preferredLanguage."
            });
        }

        const data = {};

        if (onboardingJourney !== undefined) {
            const journeyCheck = validateOnboardingJourney(onboardingJourney);
            if (journeyCheck.error) {
                return res.status(400).json({
                    success: false,
                    message: journeyCheck.error
                });
            }
            data.onboardingJourney = journeyCheck.value;
            if (!req.user.onboardingCompletedAt) {
                data.onboardingCompletedAt = new Date();
            }
        }

        if (preferredLanguage !== undefined) {
            const langCheck = validateLanguage(preferredLanguage, { required: true });
            if (langCheck.error) {
                return res.status(400).json({
                    success: false,
                    message: langCheck.error
                });
            }
            data.preferredLanguage = langCheck.value;
        }

        const updated = await prisma.user.update({
            where: { id: req.user.id },
            data,
            select: {
                onboardingJourney: true,
                preferredLanguage: true,
                onboardingCompletedAt: true
            }
        });

        return res.status(200).json({
            success: true,
            message: "Onboarding preferences updated successfully.",
            onboarding: updated
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to update onboarding preferences.",
            "Update Onboarding Error"
        );
    }
};

// GET WORKSPACE SUMMARY (single SQL round trip + req.user preferences)
export const getWorkspaceSummary = async (req, res) => {
    try {
        const rows = await prisma.$queryRaw`
            SELECT
                (SELECT COUNT(*)::int FROM "Business" WHERE "ownerId" = ${req.user.id}::uuid AND "isActive" = true) AS "activeBusinessCount",
                (SELECT COUNT(*)::int FROM "BusinessIdea" WHERE "ownerId" = ${req.user.id}::uuid AND "status" <> 'Archived') AS "ideaCount",
                (SELECT COUNT(*)::int FROM "Notification" WHERE "userId" = ${req.user.id}::uuid AND "isRead" = false) AS "unreadNotificationCount"
        `;

        const row = rows[0] || {};
        const activeBusinessCount = Number(row.activeBusinessCount || 0);

        return res.status(200).json({
            success: true,
            workspace: {
                hasActiveBusiness: activeBusinessCount > 0,
                activeBusinessCount,
                ideaCount: Number(row.ideaCount || 0),
                unreadNotificationCount: Number(row.unreadNotificationCount || 0),
                onboardingJourney: req.user.onboardingJourney ?? null,
                preferredLanguage: req.user.preferredLanguage ?? "English"
            }
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch workspace summary.",
            "Workspace Summary Error"
        );
    }
};

const DASHBOARD_RECENT_LIMIT = 5;

const buildJourneyContext = ({
    onboardingJourney,
    hasActiveBusiness,
    overview
}) => {
    const effectiveJourney =
        onboardingJourney ||
        (hasActiveBusiness
            ? "ExistingBusiness"
            : overview.totalSavedIdeas > 0
              ? "HasIdea"
              : "NeedIdea");

    if (effectiveJourney === "ExistingBusiness") {
        const actions = [];
        if (!hasActiveBusiness) {
            actions.push("Register your existing business to unlock financial tracking and Business Management.");
        } else {
            if (overview.pendingBusinessVerifications > 0) {
                actions.push("Your business verification is pending admin review.");
            }
            actions.push("Record income and expenses to keep financial summaries and forecasts accurate.");
            actions.push("Review market analyses and consult the AI Business Advisor.");
        }
        return {
            journey: effectiveJourney,
            primaryFocus: hasActiveBusiness ? "business_operations" : "register_business",
            businessManagementAvailable: hasActiveBusiness,
            nextStepStatus: hasActiveBusiness
                ? "Active business workspace ready"
                : "Register your business to enable Business Management",
            recommendedActions: actions
        };
    }

    if (effectiveJourney === "HasIdea") {
        const actions = [];
        if (overview.totalSavedIdeas === 0) {
            actions.push("Add your business idea to evaluate feasibility and explore schemes.");
        } else if (overview.totalEvaluations === 0) {
            actions.push("Run an AI evaluation on your saved idea to review strengths and risks.");
        } else {
            actions.push("Run a market analysis or convert your idea into a registered business when ready.");
        }
        actions.push("Review government schemes relevant to your idea.");
        return {
            journey: effectiveJourney,
            primaryFocus: "idea_evaluation_and_validation",
            businessManagementAvailable: hasActiveBusiness,
            nextStepStatus:
                overview.totalEvaluations > 0
                    ? "Idea evaluated — ready for market analysis or registration"
                    : overview.totalSavedIdeas > 0
                      ? "Saved idea ready for evaluation"
                      : "Save your business idea to get started",
            recommendedActions: actions
        };
    }

    return {
        journey: "NeedIdea",
        primaryFocus: "idea_generation",
        businessManagementAvailable: hasActiveBusiness,
        nextStepStatus:
            overview.totalSavedIdeas > 0
                ? "Ideas saved — evaluate one or generate more"
                : "Generate tailored rural business ideas to get started",
        recommendedActions: [
            "Use the AI Business Idea Generator with your skills, interests, and budget.",
            "Save promising ideas and compare relevant government schemes."
        ]
    };
};

// Pure formatter for customer dashboard (easy to unit-test offline without DB)
export const buildDashboardResponse = ({
    user,
    counts,
    ideas,
    businesses,
    financialTotals,
    monthlyRows,
    marketAnalyses,
    savedSchemes,
    notifications,
    conversations
}) => {
    const overview = {
        totalSavedIdeas: Number(counts?.totalSavedIdeas || 0),
        totalEvaluations: Number(counts?.totalEvaluations || 0),
        totalRegisteredBusinesses: Number(counts?.totalRegisteredBusinesses || 0),
        activeBusinesses: Number(counts?.activeBusinesses || 0),
        pendingBusinessVerifications: Number(counts?.pendingBusinessVerifications || 0),
        unreadNotifications: Number(counts?.unreadNotifications || 0)
    };

    const hasActiveBusiness = overview.activeBusinesses > 0;

    let financialSummary = null;
    if (hasActiveBusiness) {
        const recordCount = Number(counts?.activeBusinessFinanceCount || 0);
        if (recordCount === 0) {
            financialSummary = {
                status: "no_data",
                message: "No financial records recorded yet for your active businesses."
            };
        } else {
            let totalIncomePaise = 0;
            let totalExpensesPaise = 0;
            for (const row of financialTotals || []) {
                const paise = Math.round(decimalToNumber(row._sum?.amount) * 100);
                if (row.transactionType === "Income") totalIncomePaise += paise;
                if (row.transactionType === "Expense") totalExpensesPaise += paise;
            }

            const monthBuckets = new Map();
            for (const row of monthlyRows || []) {
                const key = `${row.year}-${String(row.month).padStart(2, "0")}`;
                const b = monthBuckets.get(key) || {
                    period: key,
                    year: row.year,
                    month: row.month,
                    incomePaise: 0,
                    expensePaise: 0
                };
                const paise = Math.round(decimalToNumber(row.total) * 100);
                if (row.type === "Income") b.incomePaise += paise;
                if (row.type === "Expense") b.expensePaise += paise;
                monthBuckets.set(key, b);
            }

            const monthlyPerformance = [...monthBuckets.values()]
                .sort((a, b) => a.period.localeCompare(b.period))
                .map((b) => ({
                    period: b.period,
                    year: b.year,
                    month: b.month,
                    totalIncome: b.incomePaise / 100,
                    totalExpenses: b.expensePaise / 100,
                    estimatedProfit: (b.incomePaise - b.expensePaise) / 100
                }));

            financialSummary = {
                status: "available",
                totalIncome: totalIncomePaise / 100,
                totalExpenses: totalExpensesPaise / 100,
                estimatedProfit: (totalIncomePaise - totalExpensesPaise) / 100,
                monthlyPerformance
            };
        }
    }

    return {
        profile: {
            name: user.name,
            preferredLanguage: user.preferredLanguage || "English",
            onboardingJourney: user.onboardingJourney ?? null,
            onboardingCompleted: Boolean(user.onboardingCompletedAt),
            onboardingCompletedAt: user.onboardingCompletedAt ?? null
        },
        journeyContext: buildJourneyContext({
            onboardingJourney: user.onboardingJourney,
            hasActiveBusiness,
            overview
        }),
        overview,
        ideas: (ideas || []).map((idea) => {
            const latestEval = idea.evaluations?.[0] || null;
            return {
                id: idea.id,
                title: idea.title,
                category: idea.category,
                status: idea.status,
                createdAt: idea.createdAt,
                latestEvaluation: latestEval
                    ? {
                          summary: latestEval.summary,
                          overallScore: latestEval.overallScore ?? null,
                          createdAt: latestEval.createdAt
                      }
                    : null
            };
        }),
        businesses: (businesses || []).map((b) => ({
            id: b.id,
            businessName: b.businessName,
            category: b.category,
            verificationStatus: b.verificationStatus,
            operatingStatus: b.isActive ? "Active" : "Inactive",
            isActive: b.isActive,
            createdAt: b.createdAt
        })),
        financialSummary,
        marketAnalyses: (marketAnalyses || []).map((m) => ({
            id: m.id,
            targetType: m.targetType,
            targetName:
                m.targetType === "Business"
                    ? m.business?.businessName || null
                    : m.idea?.title || null,
            dataAvailability: m.dataAvailability,
            analyzedAt: m.createdAt
        })),
        governmentSchemes: (savedSchemes || []).map((s) => ({
            id: s.id,
            schemeName: s.schemeName,
            applicableStates: s.applicableStates || [],
            applicableBusinessTypes: s.applicableBusinessTypes || [],
            applicableCategories: s.applicableCategories || [],
            requiredDocuments: s.requiredDocuments || []
        })),
        notifications: {
            unreadCount: overview.unreadNotifications,
            items: (notifications || []).map((n) => ({
                id: n.id,
                type: n.type,
                title: n.title,
                message: n.message,
                isRead: n.isRead,
                createdAt: n.createdAt
            }))
        },
        recentAdvisorActivity: (conversations || []).map((c) => ({
            id: c.id,
            advisorType: c.advisorType,
            title: c.title,
            lastMessageAt: c.lastMessageAt
        }))
    };
};

// GET /api/users/dashboard (customer dashboard across all 3 onboarding journeys)
export const getCustomerDashboard = async (req, res) => {
    try {
        const userId = req.user.id;

        // 1. Single SQL round trip for all overview counts
        const countRows = await prisma.$queryRaw`
            SELECT
                (SELECT COUNT(*)::int FROM "BusinessIdea" WHERE "ownerId" = ${userId}::uuid AND "status" <> 'Archived') AS "totalSavedIdeas",
                (SELECT COUNT(*)::int FROM "IdeaEvaluation" WHERE "ownerId" = ${userId}::uuid) AS "totalEvaluations",
                (SELECT COUNT(*)::int FROM "Business" WHERE "ownerId" = ${userId}::uuid) AS "totalRegisteredBusinesses",
                (SELECT COUNT(*)::int FROM "Business" WHERE "ownerId" = ${userId}::uuid AND "isActive" = true) AS "activeBusinesses",
                (SELECT COUNT(*)::int FROM "Business" WHERE "ownerId" = ${userId}::uuid AND "isActive" = true AND "verificationStatus" = 'Pending') AS "pendingBusinessVerifications",
                (SELECT COUNT(*)::int FROM "Notification" WHERE "userId" = ${userId}::uuid AND "isRead" = false) AS "unreadNotifications",
                (SELECT COUNT(*)::int FROM "Finance" f JOIN "Business" b ON b."id" = f."businessId" WHERE f."ownerId" = ${userId}::uuid AND b."isActive" = true) AS "activeBusinessFinanceCount"
        `;
        const counts = countRows[0] || {};
        const hasActiveBusiness = Number(counts.activeBusinesses || 0) > 0;
        const hasFinanceData = Number(counts.activeBusinessFinanceCount || 0) > 0;

        // 2. Bounded parallel section queries (no N+1, no full message transcripts)
        const [
            ideas,
            businesses,
            marketAnalyses,
            savedSchemes,
            notifications,
            conversations
        ] = await Promise.all([
            prisma.businessIdea.findMany({
                where: { ownerId: userId, status: { not: "Archived" } },
                select: {
                    id: true,
                    title: true,
                    category: true,
                    status: true,
                    createdAt: true,
                    evaluations: {
                        orderBy: { createdAt: "desc" },
                        take: 1,
                        select: {
                            summary: true,
                            overallScore: true,
                            createdAt: true
                        }
                    }
                },
                orderBy: { updatedAt: "desc" },
                take: DASHBOARD_RECENT_LIMIT
            }),
            prisma.business.findMany({
                where: { ownerId: userId },
                select: {
                    id: true,
                    businessName: true,
                    category: true,
                    verificationStatus: true,
                    isActive: true,
                    createdAt: true
                },
                orderBy: { createdAt: "desc" },
                take: DASHBOARD_RECENT_LIMIT
            }),
            prisma.marketAnalysis.findMany({
                where: { ownerId: userId },
                select: {
                    id: true,
                    targetType: true,
                    dataAvailability: true,
                    createdAt: true,
                    business: { select: { businessName: true } },
                    idea: { select: { title: true } }
                },
                orderBy: { createdAt: "desc" },
                take: DASHBOARD_RECENT_LIMIT
            }),
            prisma.scheme.findMany({
                where: { isActive: true, savedBy: { some: { id: userId } } },
                select: {
                    id: true,
                    schemeName: true,
                    applicableStates: true,
                    applicableBusinessTypes: true,
                    applicableCategories: true,
                    requiredDocuments: true
                },
                orderBy: { schemeName: "asc" },
                take: DASHBOARD_RECENT_LIMIT
            }),
            prisma.notification.findMany({
                where: { userId },
                select: {
                    id: true,
                    type: true,
                    title: true,
                    message: true,
                    isRead: true,
                    createdAt: true
                },
                orderBy: { createdAt: "desc" },
                take: DASHBOARD_RECENT_LIMIT
            }),
            prisma.aIConversation.findMany({
                where: { ownerId: userId, isArchived: false },
                select: {
                    id: true,
                    advisorType: true,
                    title: true,
                    lastMessageAt: true
                },
                orderBy: { lastMessageAt: "desc" },
                take: DASHBOARD_RECENT_LIMIT
            })
        ]);

        // 3. Query Finance ONLY when user has active registered businesses AND actual finance records
        let financialTotals = null;
        let monthlyRows = null;

        if (hasActiveBusiness && hasFinanceData) {
            const nowIst = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
            const curY = nowIst.getUTCFullYear();
            const curM = nowIst.getUTCMonth() + 1;
            const startD = new Date(Date.UTC(curY, curM - 6, 1, -5, -30));
            const endD = new Date(Date.UTC(curY, curM, 1, -5, -30));

            [financialTotals, monthlyRows] = await Promise.all([
                prisma.finance.groupBy({
                    by: ["transactionType"],
                    where: {
                        ownerId: userId,
                        business: { isActive: true }
                    },
                    _sum: { amount: true }
                }),
                prisma.$queryRaw`
                    SELECT
                        EXTRACT(YEAR FROM ((f."transactionDate" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata'))::int AS year,
                        EXTRACT(MONTH FROM ((f."transactionDate" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Kolkata'))::int AS month,
                        f."transactionType" AS type,
                        SUM(f."amount") AS total
                    FROM "Finance" f
                    JOIN "Business" b ON b."id" = f."businessId"
                    WHERE f."ownerId" = ${userId}::uuid
                      AND b."isActive" = true
                      AND f."transactionDate" >= ${startD}
                      AND f."transactionDate" < ${endD}
                    GROUP BY year, month, f."transactionType"
                    ORDER BY year ASC, month ASC
                `
            ]);
        }

        const dashboard = buildDashboardResponse({
            user: req.user,
            counts,
            ideas,
            businesses,
            financialTotals,
            monthlyRows,
            marketAnalyses,
            savedSchemes,
            notifications,
            conversations
        });

        return res.status(200).json({
            success: true,
            dashboard
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to load customer dashboard.",
            "Customer Dashboard Error"
        );
    }
};
