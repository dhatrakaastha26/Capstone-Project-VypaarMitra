import crypto from "node:crypto";
import prisma from "../config/prisma.js";
import getRecommendedSchemes from "../services/schemeService.js";
import { findOwnedActiveBusiness, findOwnedIdea } from "../services/ownershipService.js";
import {
    buildNormalizedEligibilityProfile,
    evaluateDeterministicEligibility,
    generateEligibilityAIExplanation,
    saveEligibilityAssessment
} from "../services/eligibilityService.js";
import { answerWithVerifiedRag } from "../services/ragService.js";
import { validateLanguage } from "../utils/languages.js";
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
            },
            include: {
                conditions: { orderBy: { orderIndex: "asc" } },
                documents: {
                    include: {
                        document: {
                            select: {
                                id: true,
                                title: true,
                                category: true,
                                language: true,
                                officialSourceUrl: true,
                                verificationStatus: true,
                                lifecycleStatus: true,
                                verifiedAt: true
                            }
                        }
                    }
                }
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

        const {
            department,
            schemeLevel,
            applicableDistricts,
            targetBeneficiaries,
            financialAssistance,
            applicationProcedure,
            minAge,
            maxAge,
            maxAnnualIncome,
            minInvestment,
            maxInvestment,
            allowedSocialCategories,
            allowedGenders,
            requiresRegistration,
            requiredBusinessStages,
            publicationDate,
            validFrom,
            validUntil,
            status
        } = req.body || {};

        const validLevels = new Set(["Central", "State", "District"]);
        const validStatuses = new Set(["Draft", "Verified", "Active", "Inactive", "Expired"]);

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
                }),
                ...(typeof department === "string" && department.trim() && {
                    department: department.trim().slice(0, 180)
                }),
                ...(validLevels.has(schemeLevel) && { schemeLevel }),
                ...(Array.isArray(applicableDistricts) && { applicableDistricts }),
                ...(Array.isArray(targetBeneficiaries) && { targetBeneficiaries }),
                ...(typeof financialAssistance === "string" && { financialAssistance: financialAssistance.trim() || null }),
                ...(typeof applicationProcedure === "string" && { applicationProcedure: applicationProcedure.trim() || null }),
                ...(Number.isInteger(Number(minAge)) && minAge !== "" && minAge !== null && { minAge: Number(minAge) }),
                ...(Number.isInteger(Number(maxAge)) && maxAge !== "" && maxAge !== null && { maxAge: Number(maxAge) }),
                ...(maxAnnualIncome !== undefined && maxAnnualIncome !== null && maxAnnualIncome !== "" && { maxAnnualIncome: Number(maxAnnualIncome) }),
                ...(minInvestment !== undefined && minInvestment !== null && minInvestment !== "" && { minInvestment: Number(minInvestment) }),
                ...(maxInvestment !== undefined && maxInvestment !== null && maxInvestment !== "" && { maxInvestment: Number(maxInvestment) }),
                ...(Array.isArray(allowedSocialCategories) && { allowedSocialCategories }),
                ...(Array.isArray(allowedGenders) && { allowedGenders }),
                ...(typeof requiresRegistration === "boolean" && { requiresRegistration }),
                ...(Array.isArray(requiredBusinessStages) && { requiredBusinessStages }),
                ...(publicationDate && { publicationDate: new Date(publicationDate) }),
                ...(validFrom && { validFrom: new Date(validFrom) }),
                ...(validUntil && { validUntil: new Date(validUntil) }),
                ...(validStatuses.has(status) && { status })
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

        if (body.department !== undefined) updates.department = typeof body.department === "string" ? body.department.trim().slice(0, 180) || null : null;
        if (["Central", "State", "District"].includes(body.schemeLevel)) updates.schemeLevel = body.schemeLevel;
        if (Array.isArray(body.applicableDistricts)) updates.applicableDistricts = body.applicableDistricts;
        if (Array.isArray(body.targetBeneficiaries)) updates.targetBeneficiaries = body.targetBeneficiaries;
        if (body.financialAssistance !== undefined) updates.financialAssistance = typeof body.financialAssistance === "string" ? body.financialAssistance.trim() || null : null;
        if (body.applicationProcedure !== undefined) updates.applicationProcedure = typeof body.applicationProcedure === "string" ? body.applicationProcedure.trim() || null : null;
        if (body.minAge !== undefined) updates.minAge = body.minAge === null || body.minAge === "" ? null : Number(body.minAge);
        if (body.maxAge !== undefined) updates.maxAge = body.maxAge === null || body.maxAge === "" ? null : Number(body.maxAge);
        if (body.maxAnnualIncome !== undefined) updates.maxAnnualIncome = body.maxAnnualIncome === null || body.maxAnnualIncome === "" ? null : Number(body.maxAnnualIncome);
        if (body.minInvestment !== undefined) updates.minInvestment = body.minInvestment === null || body.minInvestment === "" ? null : Number(body.minInvestment);
        if (body.maxInvestment !== undefined) updates.maxInvestment = body.maxInvestment === null || body.maxInvestment === "" ? null : Number(body.maxInvestment);
        if (Array.isArray(body.allowedSocialCategories)) updates.allowedSocialCategories = body.allowedSocialCategories;
        if (Array.isArray(body.allowedGenders)) updates.allowedGenders = body.allowedGenders;
        if (typeof body.requiresRegistration === "boolean" || body.requiresRegistration === null) updates.requiresRegistration = body.requiresRegistration;
        if (Array.isArray(body.requiredBusinessStages)) updates.requiredBusinessStages = body.requiredBusinessStages;
        if (body.validUntil !== undefined) updates.validUntil = body.validUntil ? new Date(body.validUntil) : null;
        if (["Draft", "Verified", "Active", "Inactive", "Expired"].includes(body.status)) updates.status = body.status;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided for update."
            });
        }

        const scheme = await prisma.scheme.update({
            where: { id: req.params.id },
            data: {
                ...updates,
                schemeVersion: { increment: 1 }
            }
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

// ============================================================
// ADMIN: LIST ALL SCHEMES (including Draft, Inactive, Expired)
// ============================================================
export const getAllSchemesAdmin = async (req, res) => {
    try {
        const schemes = await prisma.scheme.findMany({
            include: {
                conditions: { orderBy: { orderIndex: "asc" } },
                documents: {
                    include: {
                        document: {
                            select: {
                                id: true,
                                title: true,
                                verificationStatus: true,
                                lifecycleStatus: true
                            }
                        }
                    }
                },
                _count: { select: { assessments: true } }
            },
            orderBy: { updatedAt: "desc" },
            take: 150
        });

        return res.status(200).json({ success: true, count: schemes.length, schemes });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to fetch admin schemes.", "Admin Schemes Error");
    }
};

// ============================================================
// ADMIN: UPDATE SCHEME STATUS (Verify / Activate / Deactivate / Expire)
// ============================================================
export const updateSchemeStatus = async (req, res) => {
    try {
        if (!isValidUUID(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid scheme ID." });
        }

        const { status } = req.body || {};
        if (!["Draft", "Verified", "Active", "Inactive", "Expired"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Draft, Verified, Active, Inactive, or Expired."
            });
        }

        const isActive = status === "Active" || status === "Verified";
        const scheme = await prisma.scheme.update({
            where: { id: req.params.id },
            data: {
                status,
                isActive,
                ...(status === "Verified" && { lastVerifiedDate: new Date() })
            }
        });

        return res.status(200).json({
            success: true,
            message: `Scheme status updated to ${status}.`,
            scheme
        });
    } catch (error) {
        if (isPrismaErrorCode(error, "P2025")) {
            return res.status(404).json({ success: false, message: "Scheme not found." });
        }
        return handlePrismaError(res, error, "Unable to update scheme status.", "Scheme Status Error");
    }
};

// ============================================================
// ADMIN: REPLACE STRUCTURED ELIGIBILITY CONDITIONS
// ============================================================
const VALID_RULE_OPERATORS = new Set([
    "EQ", "NEQ", "GT", "GTE", "LT", "LTE", "BETWEEN",
    "IN", "NOT_IN", "CONTAINS", "IS_TRUE", "IS_FALSE", "EXISTS"
]);

export const updateSchemeConditions = async (req, res) => {
    try {
        if (!isValidUUID(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid scheme ID." });
        }

        const { conditions } = req.body || {};
        if (!Array.isArray(conditions)) {
            return res.status(400).json({ success: false, message: "conditions must be an array." });
        }

        for (const c of conditions) {
            if (!c || typeof c.field !== "string" || !c.field.trim()) {
                return res.status(400).json({ success: false, message: "Each condition requires a field." });
            }
            if (!VALID_RULE_OPERATORS.has(c.operator)) {
                return res.status(400).json({ success: false, message: `Invalid operator: ${c.operator}` });
            }
            if (typeof c.label !== "string" || !c.label.trim()) {
                return res.status(400).json({ success: false, message: "Each condition requires a label." });
            }
        }

        const existing = await prisma.scheme.findUnique({ where: { id: req.params.id } });
        if (!existing) {
            return res.status(404).json({ success: false, message: "Scheme not found." });
        }

        const nextRuleVersion = existing.ruleVersion + 1;

        const updated = await prisma.$transaction(async (tx) => {
            await tx.schemeEligibilityCondition.deleteMany({
                where: { schemeId: existing.id }
            });

            if (conditions.length > 0) {
                await tx.schemeEligibilityCondition.createMany({
                    data: conditions.map((c, idx) => ({
                        id: crypto.randomUUID(),
                        schemeId: existing.id,
                        ruleVersion: nextRuleVersion,
                        field: c.field.trim().slice(0, 60),
                        operator: c.operator,
                        valueJson: c.valueJson ?? null,
                        isMandatory: c.isMandatory !== false,
                        alternativeGroup: c.alternativeGroup ? String(c.alternativeGroup).trim().slice(0, 60) : null,
                        label: c.label.trim().slice(0, 250),
                        orderIndex: idx
                    }))
                });
            }

            return tx.scheme.update({
                where: { id: existing.id },
                data: { ruleVersion: nextRuleVersion },
                include: { conditions: { orderBy: { orderIndex: "asc" } } }
            });
        });

        return res.status(200).json({
            success: true,
            message: "Structured eligibility conditions updated.",
            scheme: updated
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to update scheme conditions.", "Scheme Conditions Error");
    }
};

// ============================================================
// ADMIN: LINK SUPPORTING KNOWLEDGE DOCUMENTS TO A SCHEME
// ============================================================
export const linkSchemeDocuments = async (req, res) => {
    try {
        if (!isValidUUID(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid scheme ID." });
        }

        const { documentIds } = req.body || {};
        if (!Array.isArray(documentIds) || documentIds.some((id) => !isValidUUID(id))) {
            return res.status(400).json({ success: false, message: "documentIds must be an array of valid UUIDs." });
        }

        const scheme = await prisma.scheme.findUnique({ where: { id: req.params.id } });
        if (!scheme) {
            return res.status(404).json({ success: false, message: "Scheme not found." });
        }

        await prisma.$transaction(async (tx) => {
            await tx.schemeDocument.deleteMany({ where: { schemeId: scheme.id } });
            if (documentIds.length > 0) {
                await tx.schemeDocument.createMany({
                    data: [...new Set(documentIds)].map((docId) => ({
                        id: crypto.randomUUID(),
                        schemeId: scheme.id,
                        documentId: docId
                    }))
                });
            }
        });

        return res.status(200).json({
            success: true,
            message: "Supporting documents linked to scheme."
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to link scheme documents.", "Link Scheme Docs Error");
    }
};

// ============================================================
// CUSTOMER: DETERMINISTIC ELIGIBILITY CHECK + HISTORY + AI EXPLANATION
// ============================================================
export const checkSchemeEligibility = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid scheme ID." });
        }

        const {
            businessId,
            ideaId,
            profile = {},
            includeAiExplanation = false,
            language = req.user.preferredLanguage || "English"
        } = req.body || {};

        if (businessId && ideaId) {
            return res.status(400).json({ success: false, message: "Provide either businessId or ideaId, not both." });
        }

        const langCheck = validateLanguage(language);
        if (langCheck.error) {
            return res.status(400).json({ success: false, message: langCheck.error });
        }

        const scheme = await prisma.scheme.findUnique({
            where: { id },
            include: {
                conditions: { orderBy: { orderIndex: "asc" } },
                documents: {
                    include: {
                        document: {
                            select: {
                                id: true,
                                title: true,
                                officialSourceUrl: true,
                                verificationStatus: true,
                                lifecycleStatus: true,
                                verifiedAt: true
                            }
                        }
                    }
                }
            }
        });

        if (!scheme) {
            return res.status(404).json({ success: false, message: "Scheme not found." });
        }

        let target = null;
        if (businessId) {
            if (!isValidUUID(businessId)) return res.status(400).json({ success: false, message: "Invalid business ID." });
            target = await findOwnedActiveBusiness(businessId, req.user.id);
            if (!target) return res.status(404).json({ success: false, message: "Active business not found." });
        } else if (ideaId) {
            if (!isValidUUID(ideaId)) return res.status(400).json({ success: false, message: "Invalid idea ID." });
            target = await findOwnedIdea(ideaId, req.user.id, { includeArchived: false });
            if (!target) return res.status(404).json({ success: false, message: "Active business idea not found." });
        }

        const normalizedProfile = buildNormalizedEligibilityProfile({
            target,
            overrides: profile
        });

        const assessment = evaluateDeterministicEligibility({
            scheme,
            profile: normalizedProfile
        });

        let aiExplanation = null;
        if (includeAiExplanation) {
            try {
                aiExplanation = await generateEligibilityAIExplanation({
                    assessment,
                    scheme,
                    language: langCheck.value
                });
            } catch (aiErr) {
                console.error("Optional eligibility AI explanation failed:", aiErr.message);
            }
        }

        const saved = await saveEligibilityAssessment({
            userId: req.user.id,
            schemeId: scheme.id,
            businessId: businessId || null,
            ideaId: ideaId || null,
            assessment,
            profileSnapshot: normalizedProfile,
            aiExplanation,
            language: langCheck.value
        });

        return res.status(200).json({
            success: true,
            assessmentId: saved.id,
            assessment: {
                ...assessment,
                aiExplanation,
                language: langCheck.value,
                assessedAt: saved.createdAt
            }
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to evaluate scheme eligibility.", "Eligibility Check Error");
    }
};

export const getEligibilityHistory = async (req, res) => {
    try {
        const assessments = await prisma.eligibilityAssessment.findMany({
            where: { userId: req.user.id },
            include: {
                scheme: {
                    select: {
                        id: true,
                        schemeName: true,
                        officialWebsite: true,
                        applicationUrl: true,
                        status: true
                    }
                }
            },
            orderBy: { createdAt: "desc" },
            take: 50
        });

        return res.status(200).json({
            success: true,
            count: assessments.length,
            assessments
        });
    } catch (error) {
        return handlePrismaError(res, error, "Unable to fetch eligibility history.", "Eligibility History Error");
    }
};

// ============================================================
// CUSTOMER: RAG-GROUNDED GOVERNMENT SCHEME Q&A
// ============================================================
export const askSchemeRagAdvisor = async (req, res) => {
    try {
        const { question, language = req.user.preferredLanguage || "English" } = req.body || {};
        if (typeof question !== "string" || !question.trim()) {
            return res.status(400).json({ success: false, message: "Question is required." });
        }
        if (question.trim().length > 1000) {
            return res.status(400).json({ success: false, message: "Question must not exceed 1000 characters." });
        }

        const langCheck = validateLanguage(language);
        if (langCheck.error) {
            return res.status(400).json({ success: false, message: langCheck.error });
        }

        const result = await answerWithVerifiedRag({
            question: question.trim(),
            userId: req.user.id,
            language: langCheck.value,
            category: "GovernmentSchemes",
            limit: 5
        });

        return res.status(200).json({
            success: true,
            language: langCheck.value,
            ...result
        });
    } catch (error) {
        console.error("Scheme RAG Q&A Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to answer scheme question right now."
        });
    }
};
