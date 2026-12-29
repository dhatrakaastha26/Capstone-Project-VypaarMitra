import prisma from "../config/prisma.js";
import generateAIResponse, {
    DEFAULT_GROQ_MODEL,
    generateRollingSummary
} from "../services/geminiService.js";
import { findOwnedIdea } from "../services/ownershipService.js";
import {
    prepareAdvisorConversation,
    saveConversationTurn,
    maybeUpdateConversationSummarySafely
} from "../services/conversationService.js";
import {
    getRelevantMemories,
    saveInferredMemoriesSafely
} from "../services/memoryService.js";
import { createNotificationSafely } from "../services/notificationService.js";
import {
    isValidUUID,
    BUSINESS_TYPES,
    validateBusinessName,
    validatePincode,
    validatePhone,
    validateRequiredText,
    validateOptionalText,
    validateOptionalBudget,
    validateIdeaStatus,
    parsePagination
} from "../utils/validators.js";
import { validateLanguage } from "../utils/languages.js";
import { formatBusiness, formatIdea, formatEvaluation } from "../utils/mappers.js";
import { handlePrismaError, isPrismaErrorCode } from "../utils/prismaError.js";

const toStringArray = (val) =>
    Array.isArray(val)
        ? val
              .filter((item) => typeof item === "string" && item.trim())
              .map((item) => item.trim())
              .slice(0, 10)
        : [];

const parseEvaluationJSON = (rawText) => {
    const cleaned = String(rawText || "")
        .trim()
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "");

    try {
        const parsed = JSON.parse(cleaned);
        const rawScore = Number(parsed?.overallScore);
        const overallScore =
            Number.isInteger(rawScore) && rawScore >= 0 && rawScore <= 100
                ? rawScore
                : null;
        const summary =
            typeof parsed?.summary === "string" && parsed.summary.trim()
                ? parsed.summary.trim()
                : cleaned;

        return {
            overallScore,
            strengths: toStringArray(parsed?.strengths),
            weaknesses: toStringArray(parsed?.weaknesses),
            risks: toStringArray(parsed?.risks),
            improvementSuggestions: toStringArray(parsed?.improvementSuggestions),
            summary
        };
    } catch {
        return {
            overallScore: null,
            strengths: [],
            weaknesses: [],
            risks: [],
            improvementSuggestions: [],
            summary: String(rawText || "").trim() || "Evaluation completed."
        };
    }
};

// 1. CREATE A MANUAL BUSINESS IDEA
export const createIdea = async (req, res) => {
    try {
        const body = req.body || {};

        const titleCheck = validateRequiredText(body.title, "Idea title", 120);
        if (titleCheck.error) {
            return res.status(400).json({ success: false, message: titleCheck.error });
        }

        const categoryCheck = validateRequiredText(body.category, "Category");
        if (categoryCheck.error) {
            return res.status(400).json({ success: false, message: categoryCheck.error });
        }

        if (body.businessType !== undefined && body.businessType !== null) {
            if (!BUSINESS_TYPES.includes(body.businessType)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid business type."
                });
            }
        }

        const descCheck = validateOptionalText(body.description, "Description", 2000);
        if (descCheck.error) {
            return res.status(400).json({ success: false, message: descCheck.error });
        }

        const budgetCheck = validateOptionalBudget(body.estimatedBudget);
        if (budgetCheck.error) {
            return res.status(400).json({ success: false, message: budgetCheck.error });
        }

        let pincode = null;
        if (body.pincode !== undefined && body.pincode !== null && body.pincode !== "") {
            const pinCheck = validatePincode(body.pincode);
            if (pinCheck.error) {
                return res.status(400).json({ success: false, message: pinCheck.error });
            }
            pincode = pinCheck.value;
        }

        const villageCheck = validateOptionalText(body.village, "Village", 120);
        const talukaCheck = validateOptionalText(body.taluka, "Taluka", 120);
        const districtCheck = validateOptionalText(body.district, "District", 120);
        const stateCheck = validateOptionalText(body.state, "State", 120);
        if (villageCheck.error || talukaCheck.error || districtCheck.error || stateCheck.error) {
            return res.status(400).json({
                success: false,
                message:
                    villageCheck.error ||
                    talukaCheck.error ||
                    districtCheck.error ||
                    stateCheck.error
            });
        }

        let status = "Draft";
        if (body.status !== undefined) {
            if (!["Draft", "Saved"].includes(body.status)) {
                return res.status(400).json({
                    success: false,
                    message: "New ideas can only start with status Draft or Saved."
                });
            }
            status = body.status;
        }

        const idea = await prisma.businessIdea.create({
            data: {
                ownerId: req.user.id,
                title: titleCheck.value,
                category: categoryCheck.value,
                businessType: body.businessType ?? null,
                description: descCheck.value ?? null,
                estimatedBudget:
                    budgetCheck.value === undefined || budgetCheck.value === null
                        ? null
                        : budgetCheck.value.toFixed(2),
                village: villageCheck.value || null,
                taluka: talukaCheck.value || null,
                district: districtCheck.value || null,
                state: stateCheck.value || null,
                pincode,
                source: "Manual",
                status
            }
        });

        return res.status(201).json({
            success: true,
            message: "Business idea created successfully.",
            idea: formatIdea(idea)
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to create business idea.",
            "Create Idea Error"
        );
    }
};

// 2. LIST AUTHENTICATED USER'S IDEAS (paginated + filtered)
export const getMyIdeas = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ success: false, message: pagination.error });
        }

        const where = { ownerId: req.user.id };

        if (req.query.status !== undefined) {
            const statusCheck = validateIdeaStatus(req.query.status);
            if (statusCheck.error) {
                return res.status(400).json({ success: false, message: statusCheck.error });
            }
            where.status = statusCheck.value;
        } else if (req.query.includeArchived !== "true") {
            where.status = { not: "Archived" };
        }

        if (typeof req.query.category === "string" && req.query.category.trim()) {
            where.category = { equals: req.query.category.trim(), mode: "insensitive" };
        }

        if (typeof req.query.source === "string" && req.query.source.trim()) {
            if (!["Manual", "AIGenerated"].includes(req.query.source)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid source filter. Allowed values: Manual, AIGenerated."
                });
            }
            where.source = req.query.source;
        }

        const fetched = await prisma.businessIdea.findMany({
            where,
            orderBy: { updatedAt: "desc" },
            skip: pagination.skip,
            take: pagination.enabled ? pagination.take + 1 : pagination.take
        });

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const ideas = (hasMore ? fetched.slice(0, pagination.take) : fetched).map(formatIdea);

        const response = {
            success: true,
            count: ideas.length,
            ideas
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
            "Unable to fetch business ideas.",
            "Get Ideas Error"
        );
    }
};

// 3. GET SINGLE IDEA BY ID
export const getIdeaById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid idea ID." });
        }

        const idea = await prisma.businessIdea.findFirst({
            where: {
                id,
                ownerId: req.user.id
            }
        });

        if (!idea) {
            return res.status(404).json({
                success: false,
                message: "Business idea not found."
            });
        }

        return res.status(200).json({
            success: true,
            idea: formatIdea(idea)
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch business idea.",
            "Get Idea Error"
        );
    }
};

// 4. UPDATE AN OWNED IDEA
export const updateIdea = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid idea ID." });
        }

        const body = req.body || {};
        if ("convertedBusinessId" in body || body.status === "Converted") {
            return res.status(400).json({
                success: false,
                message: "Use the convert-to-business endpoint to convert an idea."
            });
        }

        const data = {};

        if (body.title !== undefined) {
            const check = validateRequiredText(body.title, "Idea title", 120);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            data.title = check.value;
        }

        if (body.category !== undefined) {
            const check = validateRequiredText(body.category, "Category");
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            data.category = check.value;
        }

        if (body.businessType !== undefined) {
            if (body.businessType !== null && !BUSINESS_TYPES.includes(body.businessType)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid business type."
                });
            }
            data.businessType = body.businessType;
        }

        if (body.description !== undefined) {
            const check = validateOptionalText(body.description, "Description", 2000);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            data.description = check.value;
        }

        if (body.estimatedBudget !== undefined) {
            const check = validateOptionalBudget(body.estimatedBudget);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            data.estimatedBudget =
                check.value === null ? null : check.value.toFixed(2);
        }

        for (const [key, label] of [
            ["village", "Village"],
            ["taluka", "Taluka"],
            ["district", "District"],
            ["state", "State"]
        ]) {
            if (body[key] !== undefined) {
                const check = validateOptionalText(body[key], label, 120);
                if (check.error) {
                    return res.status(400).json({ success: false, message: check.error });
                }
                data[key] = check.value || null;
            }
        }

        if (body.pincode !== undefined) {
            if (body.pincode === null || body.pincode === "") {
                data.pincode = null;
            } else {
                const check = validatePincode(body.pincode);
                if (check.error) {
                    return res.status(400).json({ success: false, message: check.error });
                }
                data.pincode = check.value;
            }
        }

        if (body.status !== undefined) {
            const check = validateIdeaStatus(body.status);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            data.status = check.value;
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid idea fields to update."
            });
        }

        const updated = await prisma.businessIdea.update({
            where: {
                id,
                ownerId: req.user.id
            },
            data
        });

        return res.status(200).json({
            success: true,
            message: "Business idea updated successfully.",
            idea: formatIdea(updated)
        });

    } catch (error) {
        if (isPrismaErrorCode(error, "P2025")) {
            return res.status(404).json({
                success: false,
                message: "Business idea not found or access denied."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to update business idea.",
            "Update Idea Error"
        );
    }
};

// 5. GENERATE BUSINESS IDEAS USING GROQ (no business registration required)
export const generateIdeas = async (req, res) => {
    try {
        const {
            skills,
            interests,
            budget,
            district,
            state,
            village,
            count = 3,
            language,
            saveIdeas = false,
            conversationId
        } = req.body || {};

        if (conversationId !== undefined && conversationId !== null && !isValidUUID(conversationId)) {
            return res.status(400).json({ success: false, message: "Invalid conversation ID." });
        }

        const langCheck = validateLanguage(
            language !== undefined ? language : req.user.preferredLanguage || "English"
        );
        if (langCheck.error) {
            return res.status(400).json({ success: false, message: langCheck.error });
        }

        const budgetCheck = validateOptionalBudget(budget);
        if (budgetCheck.error) {
            return res.status(400).json({ success: false, message: budgetCheck.error });
        }

        const parsedCount = Number(count);
        if (!Number.isInteger(parsedCount) || parsedCount < 1 || parsedCount > 5) {
            return res.status(400).json({
                success: false,
                message: "Idea count must be an integer between 1 and 5."
            });
        }

        const skillsText = typeof skills === "string" ? skills.trim().slice(0, 500) : "";
        const interestsText = typeof interests === "string" ? interests.trim().slice(0, 500) : "";
        if (!skillsText && !interestsText) {
            return res.status(400).json({
                success: false,
                message: "Please provide skills or interests to generate relevant ideas."
            });
        }

        const safeLocation = [village, district, state]
            .filter((v) => typeof v === "string" && v.trim())
            .map((v) => v.trim())
            .join(", ");

        const prompt = `
Generate exactly ${parsedCount} practical rural micro-business ideas in India.

USER INPUT:
Skills: ${skillsText || "Not specified"}
Interests: ${interestsText || "Not specified"}
Estimated Budget: ${budgetCheck.value != null ? `Rs. ${budgetCheck.value}` : "Not specified"}
Location: ${safeLocation || "Not specified"}
Response Language: ${langCheck.value}

STRICT RULES:
1. Respond in ${langCheck.value} inside text fields.
2. Return ONLY valid JSON array with ${parsedCount} objects having these exact keys:
   [{"title":"...","category":"...","businessType":"Retail|Wholesale|Manufacturing|Service|Other","description":"...","estimatedBudget":null}]
3. Do NOT invent local market prices, demand statistics, guaranteed profits, or government scheme eligibility.
4. Keep descriptions concise, practical, and affordable for rural micro-entrepreneurs.
`;

        let convContext = null;
        if (conversationId) {
            const prepared = await prepareAdvisorConversation({
                conversationId,
                ownerId: req.user.id,
                advisorType: "IdeaGenerator"
            });
            if (prepared.error) {
                return res.status(prepared.status).json({
                    success: false,
                    message: prepared.error
                });
            }
            convContext = prepared.convContext;
        }

        let memories = [];
        try {
            memories = await getRelevantMemories({ ownerId: req.user.id });
        } catch (memErr) {
            console.error("Optional memory retrieval skipped:", memErr.message);
        }

        const rawAnswer = await generateAIResponse(prompt, langCheck.value, {
            advisorType: "IdeaGenerator",
            summary: convContext?.conversation?.summary || "",
            recentMessages: convContext?.recentMessages || [],
            memories,
            temperature: 0.7,
            maxCompletionTokens: 1500
        });

        if (convContext) {
            try {
                await saveConversationTurn({
                    conversationId: convContext.conversation.id,
                    userContent: `Generate ${parsedCount} ideas. Skills: ${skillsText || "N/A"}. Interests: ${interestsText || "N/A"}.`,
                    assistantContent: rawAnswer,
                    language: langCheck.value,
                    contextMeta: { memoryIds: memories.map((m) => m.id) }
                });
            } catch (saveErr) {
                console.error("Optional idea-generator persistence failed:", saveErr.message);
            }
            await maybeUpdateConversationSummarySafely({
                conversationId: convContext.conversation.id,
                ownerId: req.user.id,
                language: langCheck.value,
                summarizeFn: generateRollingSummary
            });
        }

        await saveInferredMemoriesSafely({
            ownerId: req.user.id,
            userMessage: `${skillsText} ${interestsText}`.trim(),
            advisorType: "IdeaGenerator",
            sourceConversationId: convContext?.conversation?.id || null
        });

        let generatedIdeas = [];
        try {
            const cleaned = rawAnswer
                .trim()
                .replace(/^```(?:json)?\s*/i, "")
                .replace(/\s*```$/, "");
            const parsed = JSON.parse(cleaned);
            if (Array.isArray(parsed)) {
                generatedIdeas = parsed.slice(0, parsedCount).map((item) => ({
                    title: String(item?.title || "Business Idea").trim().slice(0, 120),
                    category: String(item?.category || "General").trim(),
                    businessType: BUSINESS_TYPES.includes(item?.businessType)
                        ? item.businessType
                        : "Other",
                    description: String(item?.description || "").trim().slice(0, 2000) || null,
                    estimatedBudget:
                        budgetCheck.value != null
                            ? budgetCheck.value
                            : Number.isFinite(Number(item?.estimatedBudget)) &&
                                Number(item.estimatedBudget) >= 0
                              ? Math.round(Number(item.estimatedBudget) * 100) / 100
                              : null
                }));
            }
        } catch {
            // Fall back safely with raw text instead of failing silently
            return res.status(200).json({
                success: true,
                language: langCheck.value,
                ideas: [],
                rawResponse: rawAnswer,
                saved: false
            });
        }

        let savedIdeas = [];
        if (saveIdeas === true && generatedIdeas.length > 0) {
            savedIdeas = await prisma.businessIdea.createManyAndReturn({
                data: generatedIdeas.map((idea) => ({
                    ownerId: req.user.id,
                    title: idea.title,
                    category: idea.category,
                    businessType: idea.businessType,
                    description: idea.description,
                    estimatedBudget:
                        idea.estimatedBudget === null ? null : idea.estimatedBudget.toFixed(2),
                    village: typeof village === "string" && village.trim() ? village.trim() : null,
                    district: typeof district === "string" && district.trim() ? district.trim() : null,
                    state: typeof state === "string" && state.trim() ? state.trim() : null,
                    source: "AIGenerated",
                    status: "Saved"
                }))
            });
        }

        return res.status(200).json({
            success: true,
            language: langCheck.value,
            count: generatedIdeas.length,
            ideas: saveIdeas === true ? savedIdeas.map(formatIdea) : generatedIdeas,
            saved: saveIdeas === true,
            ...(convContext && { conversationId: convContext.conversation.id })
        });

    } catch (error) {
        if (error?.message === "Unable to generate AI response.") {
            return res.status(500).json({
                success: false,
                message: "Unable to generate business ideas right now. Please try again."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to generate business ideas right now.",
            "Generate Ideas Error"
        );
    }
};

// 6. EVALUATE AN IDEA USING GROQ & SAVE HISTORY
export const evaluateIdea = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid idea ID." });
        }

        const langCheck = validateLanguage(
            req.body?.language !== undefined
                ? req.body.language
                : req.user.preferredLanguage || "English"
        );
        if (langCheck.error) {
            return res.status(400).json({ success: false, message: langCheck.error });
        }

        const conversationId = req.body?.conversationId;
        if (conversationId !== undefined && conversationId !== null && !isValidUUID(conversationId)) {
            return res.status(400).json({ success: false, message: "Invalid conversation ID." });
        }

        const idea = await findOwnedIdea(id, req.user.id, {
            includeArchived: false,
            select: {
                id: true,
                title: true,
                category: true,
                businessType: true,
                description: true,
                estimatedBudget: true,
                village: true,
                taluka: true,
                district: true,
                state: true,
                status: true
            }
        });

        if (!idea) {
            return res.status(404).json({
                success: false,
                message: "Active business idea not found or access denied."
            });
        }

        const prompt = `
Evaluate the following rural micro-business idea in India.

IDEA DETAILS:
Title: ${idea.title}
Category: ${idea.category}
Business Type: ${idea.businessType || "Not specified"}
Description: ${idea.description || "Not provided"}
Estimated Budget: ${idea.estimatedBudget != null ? `Rs. ${Number(idea.estimatedBudget)}` : "Not provided"}
Location: ${[idea.village, idea.taluka, idea.district, idea.state].filter(Boolean).join(", ") || "Not provided"}
Response Language: ${langCheck.value}

STRICT RULES:
1. Write all descriptive text values in ${langCheck.value}.
2. Return ONLY valid JSON with these exact keys:
   {"overallScore": 0-100 or null, "strengths": ["..."], "weaknesses": ["..."], "risks": ["..."], "improvementSuggestions": ["..."], "summary": "..."}
3. Do NOT invent market prices, demand statistics, guaranteed profits, or government scheme eligibility.
4. Clearly note when information is insufficient.
`;

        let convContext = null;
        if (conversationId) {
            const prepared = await prepareAdvisorConversation({
                conversationId,
                ownerId: req.user.id,
                advisorType: "IdeaEvaluator",
                ideaId: idea.id
            });
            if (prepared.error) {
                return res.status(prepared.status).json({
                    success: false,
                    message: prepared.error
                });
            }
            convContext = prepared.convContext;
        }

        let memories = [];
        try {
            memories = await getRelevantMemories({
                ownerId: req.user.id,
                ideaId: idea.id
            });
        } catch (memErr) {
            console.error("Optional memory retrieval skipped:", memErr.message);
        }

        const rawAnswer = await generateAIResponse(prompt, langCheck.value, {
            advisorType: "IdeaEvaluator",
            summary: convContext?.conversation?.summary || "",
            recentMessages: convContext?.recentMessages || [],
            memories,
            temperature: 0.5,
            maxCompletionTokens: 1500
        });

        const parsed = parseEvaluationJSON(rawAnswer);

        const evaluation = await prisma.$transaction(async (tx) => {
            const created = await tx.ideaEvaluation.create({
                data: {
                    ideaId: idea.id,
                    ownerId: req.user.id,
                    conversationId: convContext?.conversation?.id || null,
                    language: langCheck.value,
                    overallScore: parsed.overallScore,
                    strengths: parsed.strengths,
                    weaknesses: parsed.weaknesses,
                    risks: parsed.risks,
                    improvementSuggestions: parsed.improvementSuggestions,
                    summary: parsed.summary,
                    modelName: DEFAULT_GROQ_MODEL
                }
            });

            if (idea.status === "Draft" || idea.status === "Saved") {
                await tx.businessIdea.update({
                    where: { id: idea.id, ownerId: req.user.id },
                    data: { status: "Evaluated" },
                    select: { id: true }
                });
            }

            return created;
        });

        if (convContext) {
            try {
                await saveConversationTurn({
                    conversationId: convContext.conversation.id,
                    userContent: `Evaluate idea: ${idea.title}`,
                    assistantContent: parsed.summary,
                    language: langCheck.value,
                    contextMeta: {
                        memoryIds: memories.map((m) => m.id),
                        evaluationId: evaluation.id
                    }
                });
            } catch (saveErr) {
                console.error("Optional idea-evaluator persistence failed:", saveErr.message);
            }
            await maybeUpdateConversationSummarySafely({
                conversationId: convContext.conversation.id,
                ownerId: req.user.id,
                language: langCheck.value,
                summarizeFn: generateRollingSummary
            });
        }

        await createNotificationSafely({
            userId: req.user.id,
            type: "IdeaEvaluated",
            title: "Idea evaluation ready",
            message: `Evaluation completed for "${idea.title}".`,
            relatedEntityType: "BusinessIdea",
            relatedEntityId: idea.id
        });

        return res.status(201).json({
            success: true,
            message: "Business idea evaluated successfully.",
            evaluation: formatEvaluation(evaluation)
        });

    } catch (error) {
        if (error?.message === "Unable to generate AI response.") {
            return res.status(500).json({
                success: false,
                message: "Unable to evaluate business idea right now. Please try again."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to evaluate business idea.",
            "Evaluate Idea Error"
        );
    }
};

// 7. GET EVALUATION HISTORY FOR AN IDEA
export const getIdeaEvaluations = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid idea ID." });
        }

        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ success: false, message: pagination.error });
        }

        const idea = await findOwnedIdea(id, req.user.id, { includeArchived: true });
        if (!idea) {
            return res.status(404).json({
                success: false,
                message: "Business idea not found or access denied."
            });
        }

        const fetched = await prisma.ideaEvaluation.findMany({
            where: {
                ideaId: idea.id,
                ownerId: req.user.id
            },
            orderBy: { createdAt: "desc" },
            skip: pagination.skip,
            take: pagination.enabled ? pagination.take + 1 : pagination.take
        });

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const evaluations = (hasMore ? fetched.slice(0, pagination.take) : fetched).map(
            formatEvaluation
        );

        const response = {
            success: true,
            count: evaluations.length,
            evaluations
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
            "Unable to fetch idea evaluation history.",
            "Get Idea Evaluations Error"
        );
    }
};

// 8. ARCHIVE AN IDEA (ordinary DELETE preserves all evaluation & market history)
export const archiveIdea = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid idea ID." });
        }

        const result = await prisma.businessIdea.updateMany({
            where: {
                id,
                ownerId: req.user.id,
                status: { not: "Archived" }
            },
            data: { status: "Archived" }
        });

        if (result.count === 0) {
            return res.status(404).json({
                success: false,
                message: "Business idea not found or already archived."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Business idea archived successfully. Evaluation and analysis history are preserved."
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to archive business idea.",
            "Archive Idea Error"
        );
    }
};

// 9. PERMANENTLY DELETE AN IDEA (explicit confirmation required)
export const permanentlyDeleteIdea = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid idea ID." });
        }

        if (req.body?.confirmPermanentDelete !== true) {
            return res.status(400).json({
                success: false,
                message: "Permanent deletion requires confirmPermanentDelete: true."
            });
        }

        const result = await prisma.businessIdea.deleteMany({
            where: {
                id,
                ownerId: req.user.id
            }
        });

        if (result.count === 0) {
            return res.status(404).json({
                success: false,
                message: "Business idea not found or access denied."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Business idea and its attached evaluations/analyses were permanently deleted."
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to permanently delete business idea.",
            "Permanent Delete Idea Error"
        );
    }
};

// 10. CONVERT AN IDEA INTO A REGISTERED BUSINESS (atomic transaction, prevents duplicates)
export const convertIdeaToBusiness = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid idea ID." });
        }

        const body = req.body || {};

        const existingIdea = await prisma.businessIdea.findFirst({
            where: { id, ownerId: req.user.id }
        });

        if (!existingIdea) {
            return res.status(404).json({
                success: false,
                message: "Business idea not found or access denied."
            });
        }

        if (existingIdea.status === "Archived") {
            return res.status(400).json({
                success: false,
                message: "Archived ideas cannot be converted to a business."
            });
        }

        if (existingIdea.convertedBusinessId || existingIdea.status === "Converted") {
            return res.status(409).json({
                success: false,
                message: "This idea has already been converted to a business."
            });
        }

        const nameCheck = validateBusinessName(body.businessName ?? existingIdea.title);
        if (nameCheck.error) {
            return res.status(400).json({ success: false, message: nameCheck.error });
        }

        const categoryCheck = validateRequiredText(
            body.category ?? existingIdea.category,
            "Business category"
        );
        if (categoryCheck.error) {
            return res.status(400).json({ success: false, message: categoryCheck.error });
        }

        const businessType = body.businessType ?? existingIdea.businessType;
        if (!BUSINESS_TYPES.includes(businessType)) {
            return res.status(400).json({
                success: false,
                message: "Valid businessType is required to register a business."
            });
        }

        const descCheck = validateOptionalText(
            body.description ?? existingIdea.description ?? undefined,
            "Description",
            500
        );
        if (descCheck.error) {
            return res.status(400).json({ success: false, message: descCheck.error });
        }

        const addr = body.address || {};
        const villageCheck = validateRequiredText(addr.village ?? existingIdea.village, "Village");
        const talukaCheck = validateRequiredText(addr.taluka ?? existingIdea.taluka, "Taluka");
        const districtCheck = validateRequiredText(addr.district ?? existingIdea.district, "District");
        const stateCheck =
            (addr.state ?? existingIdea.state) !== undefined &&
            (addr.state ?? existingIdea.state) !== null
                ? validateRequiredText(addr.state ?? existingIdea.state, "State")
                : { value: "Maharashtra" };
        const pincodeCheck = validatePincode(addr.pincode ?? existingIdea.pincode);
        const contactCheck = validatePhone(body.contactNumber, "Contact number");

        if (
            villageCheck.error ||
            talukaCheck.error ||
            districtCheck.error ||
            stateCheck.error ||
            pincodeCheck.error ||
            contactCheck.error
        ) {
            return res.status(400).json({
                success: false,
                message:
                    villageCheck.error ||
                    talukaCheck.error ||
                    districtCheck.error ||
                    stateCheck.error ||
                    pincodeCheck.error ||
                    "Enter a valid mobile number"
            });
        }

        const converted = await prisma.$transaction(async (tx) => {
            const business = await tx.business.create({
                data: {
                    ownerId: req.user.id,
                    businessName: nameCheck.value,
                    category: categoryCheck.value,
                    description: descCheck.value ?? null,
                    businessType,
                    village: villageCheck.value,
                    taluka: talukaCheck.value,
                    district: districtCheck.value,
                    state: stateCheck.value,
                    pincode: pincodeCheck.value,
                    contactNumber: contactCheck.value
                }
            });

            // Guarded atomic claim prevents duplicate concurrent conversion
            const claimed = await tx.businessIdea.updateMany({
                where: {
                    id: existingIdea.id,
                    ownerId: req.user.id,
                    status: { not: "Archived" },
                    convertedBusinessId: null
                },
                data: {
                    convertedBusinessId: business.id,
                    status: "Converted"
                }
            });

            if (claimed.count === 0) {
                const err = new Error("ALREADY_CONVERTED");
                err.isAlreadyConverted = true;
                throw err;
            }

            const updatedIdea = await tx.businessIdea.findUnique({
                where: { id: existingIdea.id }
            });

            return { business, idea: updatedIdea };
        });

        return res.status(201).json({
            success: true,
            message: "Business idea converted and registered successfully!",
            business: formatBusiness(converted.business),
            idea: formatIdea(converted.idea)
        });

    } catch (error) {
        if (error?.isAlreadyConverted || isPrismaErrorCode(error, "P2002")) {
            return res.status(409).json({
                success: false,
                message: "This idea has already been converted to a business."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to convert business idea.",
            "Convert Idea Error"
        );
    }
};
