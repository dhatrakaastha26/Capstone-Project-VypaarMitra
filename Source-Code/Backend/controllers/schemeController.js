import prisma from "../config/prisma.js";
import getRecommendedSchemes from "../services/schemeService.js";
import { findOwnedActiveBusiness, findOwnedIdea } from "../services/ownershipService.js";
import {
    isValidUUID,
    validateRequiredText,
    validateOptionalText,
    validateStringArray,
    parsePagination
} from "../utils/validators.js";
import { handlePrismaError, isPrismaErrorCode } from "../utils/prismaError.js";

// GET RECOMMENDED SCHEMES (supports ?businessId=, ?ideaId=, or legacy first-active-business fallback)
export const getRecommendedSchemesForUser = async (req, res) => {
    try {
        const { businessId, ideaId, includeIneligible } = req.query;

        if (businessId && ideaId) {
            return res.status(400).json({
                success: false,
                message: "Provide either businessId or ideaId, not both."
            });
        }

        let target = null;
        let targetType = "Business";

        if (businessId !== undefined) {
            if (!isValidUUID(businessId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid business ID."
                });
            }
            target = await findOwnedActiveBusiness(businessId, req.user.id, {
                id: true,
                state: true,
                businessType: true,
                category: true
            });
            if (!target) {
                return res.status(404).json({
                    success: false,
                    message: "Active business not found or access denied."
                });
            }
        } else if (ideaId !== undefined) {
            if (!isValidUUID(ideaId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid idea ID."
                });
            }
            targetType = "Idea";
            target = await findOwnedIdea(ideaId, req.user.id, {
                includeArchived: false,
                select: {
                    id: true,
                    state: true,
                    businessType: true,
                    category: true
                }
            });
            if (!target) {
                return res.status(404).json({
                    success: false,
                    message: "Active business idea not found or access denied."
                });
            }
        } else {
            // Legacy fallback: first active business owned by the authenticated user
            target = await prisma.business.findFirst({
                where: {
                    ownerId: req.user.id,
                    isActive: true
                },
                select: {
                    id: true,
                    state: true,
                    businessType: true,
                    category: true
                }
            });
            if (!target) {
                return res.status(404).json({
                    success: false,
                    message: "No registered business found."
                });
            }
        }

        const schemes = await getRecommendedSchemes(target, {
            includeIneligible: includeIneligible === "true"
        });

        return res.status(200).json({
            success: true,
            target: {
                type: targetType,
                id: target.id
            },
            count: schemes.length,
            schemes
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to recommend government schemes.",
            "Scheme Recommendation Error"
        );
    }
};

// GET ALL ACTIVE SCHEMES
export const getAllSchemes = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({
                success: false,
                message: pagination.error
            });
        }

        const fetched = await prisma.scheme.findMany({
            where: { isActive: true },
            orderBy: { schemeName: "asc" },
            skip: pagination.skip,
            take: pagination.enabled ? pagination.take + 1 : pagination.take
        });

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const schemes = hasMore ? fetched.slice(0, pagination.take) : fetched;

        const response = {
            success: true,
            count: schemes.length,
            schemes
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
            "Unable to fetch schemes.",
            "Get Schemes Error"
        );
    }
};

// GET SINGLE SCHEME DETAILS
export const getSchemeById = async (req, res) => {
    try {
        if (!isValidUUID(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid scheme ID."
            });
        }

        const scheme = await prisma.scheme.findFirst({
            where: {
                id: req.params.id,
                isActive: true
            }
        });

        if (!scheme) {
            return res.status(404).json({
                success: false,
                message: "Scheme not found."
            });
        }

        return res.status(200).json({
            success: true,
            scheme
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch scheme details.",
            "Get Scheme Error"
        );
    }
};

// ADD GOVERNMENT SCHEME (ADMIN ONLY)
export const addScheme = async (req, res) => {
    try {
        const {
            schemeName,
            description,
            benefits,
            eligibility,
            requiredDocuments,
            applicableBusinessTypes,
            applicableCategories,
            applicableStates,
            officialWebsite,
            applicationUrl
        } = req.body || {};

        if (!schemeName || !description || !benefits || !officialWebsite) {
            return res.status(400).json({
                success: false,
                message: "Required scheme details are missing."
            });
        }

        const nameCheck = validateRequiredText(schemeName, "Scheme name");
        const descCheck = validateRequiredText(description, "Description");
        const benefitsCheck = validateRequiredText(benefits, "Benefits");
        const websiteCheck = validateRequiredText(officialWebsite, "Official website");

        if (nameCheck.error || descCheck.error || benefitsCheck.error || websiteCheck.error) {
            return res.status(400).json({
                success: false,
                message:
                    nameCheck.error ||
                    descCheck.error ||
                    benefitsCheck.error ||
                    websiteCheck.error
            });
        }

        const eligibilityCheck = validateStringArray(eligibility, "Eligibility");
        const docsCheck = validateStringArray(requiredDocuments, "Required documents");
        const typesCheck = validateStringArray(
            applicableBusinessTypes,
            "Applicable business types"
        );
        const categoriesCheck = validateStringArray(
            applicableCategories,
            "Applicable categories"
        );
        const statesCheck = validateStringArray(applicableStates, "Applicable states");

        if (
            eligibilityCheck.error ||
            docsCheck.error ||
            typesCheck.error ||
            categoriesCheck.error ||
            statesCheck.error
        ) {
            return res.status(400).json({
                success: false,
                message:
                    eligibilityCheck.error ||
                    docsCheck.error ||
                    typesCheck.error ||
                    categoriesCheck.error ||
                    statesCheck.error
            });
        }

        const appUrlCheck = validateOptionalText(applicationUrl, "Application URL", 2000);
        if (appUrlCheck.error) {
            return res.status(400).json({ success: false, message: appUrlCheck.error });
        }

        const scheme = await prisma.scheme.create({
            data: {
                schemeName: nameCheck.value,
                description: descCheck.value,
                benefits: benefitsCheck.value,
                officialWebsite: websiteCheck.value,
                applicationUrl: appUrlCheck.value ?? "",
                ...(eligibilityCheck.value !== undefined && {
                    eligibility: eligibilityCheck.value
                }),
                ...(docsCheck.value !== undefined && {
                    requiredDocuments: docsCheck.value
                }),
                ...(typesCheck.value !== undefined && {
                    applicableBusinessTypes: typesCheck.value
                }),
                ...(categoriesCheck.value !== undefined && {
                    applicableCategories: categoriesCheck.value
                }),
                ...(statesCheck.value !== undefined && {
                    applicableStates: statesCheck.value
                })
            }
        });

        return res.status(201).json({
            success: true,
            message: "Government scheme added successfully.",
            scheme
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to add government scheme.",
            "Add Scheme Error"
        );
    }
};

// UPDATE GOVERNMENT SCHEME (ADMIN ONLY)
export const updateScheme = async (req, res) => {
    try {
        if (!isValidUUID(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid scheme ID."
            });
        }

        const body = req.body || {};
        const updates = {};

        const requiredTextFields = [
            ["schemeName", "Scheme name"],
            ["description", "Description"],
            ["benefits", "Benefits"],
            ["officialWebsite", "Official website"]
        ];

        for (const [key, label] of requiredTextFields) {
            if (body[key] !== undefined) {
                const check = validateRequiredText(body[key], label);
                if (check.error) {
                    return res.status(400).json({ success: false, message: check.error });
                }
                updates[key] = check.value;
            }
        }

        const arrayFields = [
            ["eligibility", "Eligibility"],
            ["requiredDocuments", "Required documents"],
            ["applicableBusinessTypes", "Applicable business types"],
            ["applicableCategories", "Applicable categories"],
            ["applicableStates", "Applicable states"]
        ];

        for (const [key, label] of arrayFields) {
            if (body[key] !== undefined) {
                const check = validateStringArray(body[key], label);
                if (check.error) {
                    return res.status(400).json({ success: false, message: check.error });
                }
                updates[key] = check.value;
            }
        }

        if (body.applicationUrl !== undefined) {
            const check = validateOptionalText(body.applicationUrl, "Application URL", 2000);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            updates.applicationUrl = check.value ?? "";
        }

        if (body.isActive !== undefined) {
            if (typeof body.isActive !== "boolean") {
                return res.status(400).json({
                    success: false,
                    message: "isActive must be a boolean value."
                });
            }
            updates.isActive = body.isActive;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update."
            });
        }

        const scheme = await prisma.scheme.update({
            where: { id: req.params.id },
            data: updates
        });

        return res.status(200).json({
            success: true,
            message: "Scheme updated successfully.",
            scheme
        });

    } catch (error) {
        if (isPrismaErrorCode(error, "P2025")) {
            return res.status(404).json({
                success: false,
                message: "Scheme not found."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to update scheme.",
            "Update Scheme Error"
        );
    }
};

// DELETE GOVERNMENT SCHEME (ADMIN ONLY)
export const deleteScheme = async (req, res) => {
    try {
        if (!isValidUUID(req.params.id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid scheme ID."
            });
        }

        await prisma.scheme.delete({
            where: { id: req.params.id }
        });

        return res.status(200).json({
            success: true,
            message: "Scheme deleted successfully."
        });

    } catch (error) {
        if (isPrismaErrorCode(error, "P2025")) {
            return res.status(404).json({
                success: false,
                message: "Scheme not found."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to delete scheme.",
            "Delete Scheme Error"
        );
    }
};

// SEARCH AND FILTER GOVERNMENT SCHEMES
export const searchSchemes = async (req, res) => {
    try {
        const { keyword, state, businessType, category } = req.query;

        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({
                success: false,
                message: pagination.error
            });
        }

        const where = { isActive: true };

        if (typeof keyword === "string" && keyword.trim()) {
            const safeKeyword = keyword.trim();
            where.OR = [
                { schemeName: { contains: safeKeyword, mode: "insensitive" } },
                { description: { contains: safeKeyword, mode: "insensitive" } },
                { benefits: { contains: safeKeyword, mode: "insensitive" } }
            ];
        }

        if (typeof state === "string" && state.trim()) {
            where.applicableStates = { hasSome: ["All", state.trim()] };
        }

        if (typeof businessType === "string" && businessType.trim()) {
            where.applicableBusinessTypes = { has: businessType.trim() };
        }

        if (typeof category === "string" && category.trim()) {
            where.applicableCategories = { has: category.trim() };
        }

        const fetched = await prisma.scheme.findMany({
            where,
            orderBy: { schemeName: "asc" },
            skip: pagination.skip,
            take: pagination.enabled ? pagination.take + 1 : pagination.take
        });

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const schemes = hasMore ? fetched.slice(0, pagination.take) : fetched;

        const response = {
            success: true,
            count: schemes.length,
            schemes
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
            "Unable to search government schemes.",
            "Search Schemes Error"
        );
    }
};

// SAVE GOVERNMENT SCHEME
export const saveScheme = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidUUID(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid scheme ID."
            });
        }

        const scheme = await prisma.scheme.findFirst({
            where: {
                id,
                isActive: true
            },
            select: { id: true }
        });

        if (!scheme) {
            return res.status(404).json({
                success: false,
                message: "Scheme not found or inactive."
            });
        }

        const user = await prisma.user.update({
            where: { id: req.user.id },
            data: {
                savedSchemes: {
                    connect: { id: scheme.id }
                }
            },
            select: {
                savedSchemes: {
                    select: { id: true }
                }
            }
        });

        return res.status(200).json({
            success: true,
            message: "Scheme saved successfully.",
            savedSchemes: user.savedSchemes.map((item) => item.id)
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
            "Unable to save scheme.",
            "Save Scheme Error"
        );
    }
};

// GET SAVED GOVERNMENT SCHEMES
export const getSavedSchemes = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({
                success: false,
                message: pagination.error
            });
        }

        const fetched = await prisma.scheme.findMany({
            where: {
                isActive: true,
                savedBy: {
                    some: { id: req.user.id }
                }
            },
            orderBy: { schemeName: "asc" },
            skip: pagination.skip,
            take: pagination.enabled ? pagination.take + 1 : pagination.take
        });

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const schemes = hasMore ? fetched.slice(0, pagination.take) : fetched;

        const response = {
            success: true,
            count: schemes.length,
            schemes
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
            "Unable to fetch saved schemes.",
            "Get Saved Schemes Error"
        );
    }
};

// REMOVE SAVED GOVERNMENT SCHEME (IDEMPOTENT)
export const removeSavedScheme = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidUUID(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid scheme ID."
            });
        }

        // Delete join-table row directly so removing an already-unsaved or deleted scheme
        // succeeds idempotently ("A" = Scheme.id, "B" = User.id in _SavedSchemes).
        await prisma.$executeRaw`
            DELETE FROM "_SavedSchemes"
            WHERE "A" = ${id}::uuid
              AND "B" = ${req.user.id}::uuid
        `;

        const saved = await prisma.scheme.findMany({
            where: {
                savedBy: {
                    some: { id: req.user.id }
                }
            },
            select: { id: true },
            orderBy: { schemeName: "asc" },
            take: 100
        });

        return res.status(200).json({
            success: true,
            message: "Saved scheme removed successfully.",
            savedSchemes: saved.map((item) => item.id)
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to remove saved scheme.",
            "Remove Saved Scheme Error"
        );
    }
};
