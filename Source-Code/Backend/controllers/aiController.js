import prisma from "../config/prisma.js";
import generateAIResponse, {
    generateRollingSummary
} from "../services/geminiService.js";
import { translateTexts } from "../services/translationService.js";
import {
    buildSourceReferences,
    formatRagContextBlock,
    searchVerifiedKnowledgeChunks
} from "../services/ragService.js";
import {
    createConversationRecord,
    prepareAdvisorConversation,
    saveConversationTurn,
    maybeUpdateConversationSummarySafely
} from "../services/conversationService.js";
import {
    getRelevantMemories,
    saveInferredMemoriesSafely,
    createUserMemoryRecord,
    updateUserMemoryRecord,
    confirmUserMemoryRecord,
    deleteUserMemoryRecord,
    MAX_MEMORY_LABEL_LENGTH,
    MAX_MEMORY_CONTENT_LENGTH
} from "../services/memoryService.js";
import { findOwnedConversation } from "../services/ownershipService.js";
import {
    isValidUUID,
    validateRequiredText,
    validateOptionalText,
    validateAdvisorType,
    validateMemoryCategory,
    parsePagination
} from "../utils/validators.js";
import { validateLanguage } from "../utils/languages.js";
import {
    decimalToNumber,
    formatConversation,
    formatMemory
} from "../utils/mappers.js";
import { handlePrismaError, isPrismaErrorCode } from "../utils/prismaError.js";

// ============================================================
// ASK AI BUSINESS ADVISOR (backward-compatible + optional conversation & shared memory)
// ============================================================
export const askBusinessAdvisor = async (req, res) => {
    try {
        const {
            businessId,
            question,
            language,
            conversationId
        } = req.body || {};

        // 1. Validate core inputs
        if (!businessId || typeof question !== "string" || !question.trim()) {
            return res.status(400).json({
                success: false,
                message: "Business ID and question are required."
            });
        }

        if (!isValidUUID(businessId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid business ID."
            });
        }

        const trimmedQuestion = question.trim();
        if (trimmedQuestion.length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Question must not exceed 1000 characters."
            });
        }

        const langCheck = validateLanguage(language);
        if (langCheck.error) {
            return res.status(400).json({
                success: false,
                message: langCheck.error
            });
        }
        const selectedLanguage = langCheck.value;

        if (conversationId !== undefined && conversationId !== null) {
            if (!isValidUUID(conversationId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid conversation ID."
                });
            }
        }

        // 2. Find active business belonging to logged-in user (authoritative DB source)
        const business = await prisma.business.findFirst({
            where: {
                id: businessId,
                ownerId: req.user.id,
                isActive: true
            },
            select: {
                id: true,
                businessName: true,
                category: true,
                businessType: true,
                village: true,
                taluka: true,
                district: true,
                state: true
            }
        });

        if (!business) {
            return res.status(404).json({
                success: false,
                message: "Business not found."
            });
        }

        // 3. Validate optional conversation ownership, archived status & advisor separation
        let convContext = null;
        if (conversationId) {
            const prepared = await prepareAdvisorConversation({
                conversationId,
                ownerId: req.user.id,
                advisorType: "BusinessAdvisor",
                businessId: business.id
            });
            if (prepared.error) {
                return res.status(prepared.status).json({
                    success: false,
                    message: prepared.error
                });
            }
            convContext = prepared.convContext;
        }

        // 4. Aggregate authoritative business financial summary in PostgreSQL
        const grouped = await prisma.finance.groupBy({
            by: ["transactionType", "category"],
            where: {
                businessId: business.id,
                ownerId: req.user.id
            },
            _sum: {
                amount: true
            }
        });

        let totalIncomePaise = 0;
        let totalExpensesPaise = 0;
        const expenseByCategoryPaise = {};

        for (const row of grouped) {
            const paise = Math.round(decimalToNumber(row._sum?.amount) * 100);
            if (row.transactionType === "Income") {
                totalIncomePaise += paise;
            } else if (row.transactionType === "Expense") {
                totalExpensesPaise += paise;
                const category = row.category || "Other";
                expenseByCategoryPaise[category] =
                    (expenseByCategoryPaise[category] || 0) + paise;
            }
        }

        const totalIncome = totalIncomePaise / 100;
        const totalExpenses = totalExpensesPaise / 100;
        const netProfit = (totalIncomePaise - totalExpensesPaise) / 100;
        const expenseByCategory = Object.fromEntries(
            Object.entries(expenseByCategoryPaise).map(([k, v]) => [k, v / 100])
        );
        const expenseRatio =
            totalIncomePaise > 0
                ? ((totalExpensesPaise / totalIncomePaise) * 100).toFixed(2)
                : 0;

        // 5. Retrieve compact relevant shared memories (failure must NOT break main AI response)
        let memories = [];
        try {
            memories = await getRelevantMemories({
                ownerId: req.user.id,
                businessId: business.id
            });
        } catch (memErr) {
            console.error("Optional memory retrieval skipped:", memErr.message);
        }

        // 5b. Retrieve verified, active RAG knowledge chunks (failure or empty must NOT break advice)
        let ragChunks = [];
        let ragSources = [];
        try {
            const ragResult = await searchVerifiedKnowledgeChunks({
                query: `${trimmedQuestion} ${business.category} ${business.state}`,
                userId: req.user.id,
                limit: 3
            });
            ragChunks = ragResult.chunks || [];
            ragSources = buildSourceReferences(ragChunks);
        } catch (ragErr) {
            console.error("Optional RAG retrieval skipped:", ragErr.message);
        }
        const ragContextBlock = formatRagContextBlock(ragChunks);

        // 6. Build compact user prompt (no duplicate system/language rules)
        const prompt = `
BUSINESS INFORMATION (authoritative):
Business Name: ${business.businessName}
Category: ${business.category}
Business Type: ${business.businessType}
Location: ${[business.village, business.taluka, business.district, business.state].filter(Boolean).join(", ") || "Not provided"}

RECORDED FINANCIAL SUMMARY (all stored records, NOT necessarily monthly totals):
Total Income: Rs. ${totalIncome}
Total Expenses: Rs. ${totalExpenses}
Net Profit: Rs. ${netProfit}
Expense Ratio: ${expenseRatio}%
Expense Breakdown: ${JSON.stringify(expenseByCategory)}
${ragContextBlock ? `\n${ragContextBlock}\n` : ""}
USER QUESTION:
${trimmedQuestion}

OUTPUT REQUIREMENTS:
- Analyze available financial data and identify high-spending categories only when supported.
- Give exactly 3 practical, affordable recommendations for this business.
- Mention that figures represent available recorded data (not necessarily monthly).
- Keep response concise (250–350 words), plain text with simple numbered headings/lists (no Markdown bold, headings, tables, or asterisks).
`;

        // 7. Call Groq with bounded recent window, rolling summary, and up to 8 shared memories
        const aiResult = await generateAIResponse(prompt, selectedLanguage, {
            advisorType: "BusinessAdvisor",
            summary: convContext?.conversation?.summary || "",
            recentMessages: convContext?.recentMessages || [],
            memories,
            temperature: 0.7,
            maxCompletionTokens: 1500,
            returnUsage: true
        });
        const answer = aiResult.content;

        // 8. Optional persistence: save turn + conservative memory extraction + rolling summary
        if (convContext) {
            try {
                await saveConversationTurn({
                    conversationId: convContext.conversation.id,
                    userContent: trimmedQuestion,
                    assistantContent: answer,
                    language: selectedLanguage,
                    tokenCount: aiResult.tokenCount,
                    contextMeta: {
                        memoryIds: memories.map((m) => m.id),
                        businessId: business.id,
                        ragSourceIds: ragSources.map((s) => s.documentId)
                    }
                });
            } catch (saveErr) {
                console.error("Optional conversation persistence failed:", saveErr.message);
            }

            await maybeUpdateConversationSummarySafely({
                conversationId: convContext.conversation.id,
                ownerId: req.user.id,
                language: selectedLanguage,
                summarizeFn: generateRollingSummary
            });
        }

        // Conservative AIInferred extraction (never breaks response, zero extra Groq call)
        await saveInferredMemoriesSafely({
            ownerId: req.user.id,
            userMessage: trimmedQuestion,
            advisorType: "BusinessAdvisor",
            sourceConversationId: convContext?.conversation?.id || null,
            businessId: business.id
        });

        return res.status(200).json({
            success: true,
            message: "AI advice generated successfully.",
            business: business.businessName,
            financialSummary: {
                totalIncome,
                totalExpenses,
                netProfit
            },
            ...(convContext && { conversationId: convContext.conversation.id }),
            ragSources,
            answer
        });

    } catch (error) {
        if (error?.message === "Unable to generate AI response.") {
            console.error("AI Advisor Controller Error:", error.message);
            return res.status(500).json({
                success: false,
                message: "Unable to generate business advice. Please try again."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to generate business advice. Please try again.",
            "AI Advisor Controller Error"
        );
    }
};

// ============================================================
// CONVERSATION MANAGEMENT
// ============================================================
export const createConversation = async (req, res) => {
    try {
        const body = req.body || {};

        const advisorCheck = validateAdvisorType(body.advisorType);
        if (advisorCheck.error) {
            return res.status(400).json({ success: false, message: advisorCheck.error });
        }

        const langCheck = validateLanguage(
            body.language !== undefined
                ? body.language
                : req.user.preferredLanguage || "English"
        );
        if (langCheck.error) {
            return res.status(400).json({ success: false, message: langCheck.error });
        }

        const titleCheck = validateOptionalText(body.title, "Title", 120);
        if (titleCheck.error) {
            return res.status(400).json({ success: false, message: titleCheck.error });
        }

        if (body.businessId !== undefined && body.businessId !== null && !isValidUUID(body.businessId)) {
            return res.status(400).json({ success: false, message: "Invalid business ID." });
        }
        if (body.ideaId !== undefined && body.ideaId !== null && !isValidUUID(body.ideaId)) {
            return res.status(400).json({ success: false, message: "Invalid idea ID." });
        }

        const result = await createConversationRecord({
            ownerId: req.user.id,
            advisorType: advisorCheck.value,
            title: titleCheck.value || `${advisorCheck.value} Conversation`,
            language: langCheck.value,
            businessId: body.businessId ?? null,
            ideaId: body.ideaId ?? null
        });

        if (result.error) {
            return res.status(result.status || 400).json({
                success: false,
                message: result.error
            });
        }

        return res.status(201).json({
            success: true,
            message: "Conversation created successfully.",
            conversation: formatConversation(result.conversation)
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to create conversation.",
            "Create Conversation Error"
        );
    }
};

export const listConversations = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ success: false, message: pagination.error });
        }

        const where = { ownerId: req.user.id };

        if (req.query.advisorType !== undefined) {
            const check = validateAdvisorType(req.query.advisorType);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            where.advisorType = check.value;
        }

        if (req.query.includeArchived !== "true") {
            where.isArchived = req.query.isArchived === "true" ? true : false;
        }

        const fetched = await prisma.aIConversation.findMany({
            where,
            orderBy: { lastMessageAt: "desc" },
            skip: pagination.skip,
            take: pagination.enabled ? pagination.take + 1 : pagination.take
        });

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const conversations = (hasMore ? fetched.slice(0, pagination.take) : fetched).map(
            formatConversation
        );

        const response = {
            success: true,
            count: conversations.length,
            conversations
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
            "Unable to fetch conversations.",
            "List Conversations Error"
        );
    }
};

export const getConversationById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid conversation ID." });
        }

        const conversation = await prisma.aIConversation.findFirst({
            where: { id, ownerId: req.user.id }
        });

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found or access denied."
            });
        }

        return res.status(200).json({
            success: true,
            conversation: formatConversation(conversation)
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch conversation.",
            "Get Conversation Error"
        );
    }
};

export const getConversationMessages = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid conversation ID." });
        }

        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ success: false, message: pagination.error });
        }

        const conv = await findOwnedConversation(id, req.user.id, { id: true });
        if (!conv) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found or access denied."
            });
        }

        const fetched = await prisma.aIMessage.findMany({
            where: { conversationId: conv.id },
            orderBy: { createdAt: "asc" },
            skip: pagination.skip,
            take: pagination.enabled ? pagination.take + 1 : pagination.take
        });

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const messages = hasMore ? fetched.slice(0, pagination.take) : fetched;

        const response = {
            success: true,
            count: messages.length,
            messages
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
            "Unable to fetch conversation messages.",
            "Get Conversation Messages Error"
        );
    }
};

export const updateConversation = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid conversation ID." });
        }

        const body = req.body || {};
        const data = {};

        if (body.title !== undefined) {
            const check = validateRequiredText(body.title, "Title", 120);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            data.title = check.value;
        }

        if (body.isArchived !== undefined) {
            if (typeof body.isArchived !== "boolean") {
                return res.status(400).json({
                    success: false,
                    message: "isArchived must be a boolean value."
                });
            }
            data.isArchived = body.isArchived;
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide title or isArchived to update."
            });
        }

        const updated = await prisma.aIConversation.update({
            where: {
                id,
                ownerId: req.user.id
            },
            data
        });

        return res.status(200).json({
            success: true,
            message: "Conversation updated successfully.",
            conversation: formatConversation(updated)
        });

    } catch (error) {
        if (isPrismaErrorCode(error, "P2025")) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found or access denied."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to update conversation.",
            "Update Conversation Error"
        );
    }
};

export const deleteConversation = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid conversation ID." });
        }

        const result = await prisma.aIConversation.deleteMany({
            where: {
                id,
                ownerId: req.user.id
            }
        });

        if (result.count === 0) {
            return res.status(404).json({
                success: false,
                message: "Conversation not found or access denied."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Conversation deleted successfully."
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to delete conversation.",
            "Delete Conversation Error"
        );
    }
};

// ============================================================
// SHARED USER MEMORY MANAGEMENT (hard delete, provenance enforced)
// ============================================================
export const listMemories = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ success: false, message: pagination.error });
        }

        const where = { ownerId: req.user.id };

        if (req.query.category !== undefined) {
            const check = validateMemoryCategory(req.query.category);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            where.category = check.value;
        }

        if (req.query.source !== undefined) {
            if (!["UserConfirmed", "UserEdited", "AIInferred"].includes(req.query.source)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid source filter. Allowed values: UserConfirmed, UserEdited, AIInferred."
                });
            }
            where.source = req.query.source;
        }

        const fetched = await prisma.userMemory.findMany({
            where,
            orderBy: { updatedAt: "desc" },
            skip: pagination.skip,
            take: pagination.enabled ? pagination.take + 1 : pagination.take
        });

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const memories = (hasMore ? fetched.slice(0, pagination.take) : fetched).map(
            formatMemory
        );

        const response = {
            success: true,
            count: memories.length,
            memories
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
            "Unable to fetch memories.",
            "List Memories Error"
        );
    }
};

export const getMemoryById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid memory ID." });
        }

        const memory = await prisma.userMemory.findFirst({
            where: { id, ownerId: req.user.id }
        });

        if (!memory) {
            return res.status(404).json({
                success: false,
                message: "Memory not found or access denied."
            });
        }

        return res.status(200).json({
            success: true,
            memory: formatMemory(memory)
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch memory.",
            "Get Memory Error"
        );
    }
};

export const createMemory = async (req, res) => {
    try {
        const body = req.body || {};

        const catCheck = validateMemoryCategory(body.category);
        if (catCheck.error) {
            return res.status(400).json({ success: false, message: catCheck.error });
        }

        const labelCheck = validateRequiredText(body.label, "Label", MAX_MEMORY_LABEL_LENGTH);
        if (labelCheck.error) {
            return res.status(400).json({ success: false, message: labelCheck.error });
        }

        const contentCheck = validateRequiredText(
            body.content,
            "Content",
            MAX_MEMORY_CONTENT_LENGTH
        );
        if (contentCheck.error) {
            return res.status(400).json({ success: false, message: contentCheck.error });
        }

        let sourceAdvisor = null;
        if (body.sourceAdvisor !== undefined && body.sourceAdvisor !== null) {
            const advCheck = validateAdvisorType(body.sourceAdvisor);
            if (advCheck.error) {
                return res.status(400).json({ success: false, message: advCheck.error });
            }
            sourceAdvisor = advCheck.value;
        }

        const result = await createUserMemoryRecord({
            ownerId: req.user.id,
            category: catCheck.value,
            label: labelCheck.value,
            content: contentCheck.value,
            sourceAdvisor,
            sourceConversationId: body.sourceConversationId ?? null,
            businessId: body.businessId ?? null,
            ideaId: body.ideaId ?? null
        });

        if (result.error) {
            return res.status(result.status || 400).json({
                success: false,
                message: result.error
            });
        }

        return res.status(201).json({
            success: true,
            message: "Memory saved successfully.",
            memory: formatMemory(result.memory)
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to save memory.",
            "Create Memory Error"
        );
    }
};

export const updateMemory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid memory ID." });
        }

        const body = req.body || {};
        const updates = {};

        if (body.category !== undefined) {
            const check = validateMemoryCategory(body.category);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            updates.category = check.value;
        }

        if (body.label !== undefined) {
            const check = validateRequiredText(body.label, "Label", MAX_MEMORY_LABEL_LENGTH);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            updates.label = check.value;
        }

        if (body.content !== undefined) {
            const check = validateRequiredText(body.content, "Content", MAX_MEMORY_CONTENT_LENGTH);
            if (check.error) {
                return res.status(400).json({ success: false, message: check.error });
            }
            updates.content = check.value;
        }

        if (body.businessId !== undefined) {
            if (body.businessId !== null && !isValidUUID(body.businessId)) {
                return res.status(400).json({ success: false, message: "Invalid business ID." });
            }
            updates.businessId = body.businessId;
        }

        if (body.ideaId !== undefined) {
            if (body.ideaId !== null && !isValidUUID(body.ideaId)) {
                return res.status(400).json({ success: false, message: "Invalid idea ID." });
            }
            updates.ideaId = body.ideaId;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid memory fields to update."
            });
        }

        const result = await updateUserMemoryRecord({
            memoryId: id,
            ownerId: req.user.id,
            updates
        });

        if (result.error) {
            return res.status(result.status || 400).json({
                success: false,
                message: result.error
            });
        }

        return res.status(200).json({
            success: true,
            message: "Memory updated successfully.",
            memory: formatMemory(result.memory)
        });

    } catch (error) {
        if (isPrismaErrorCode(error, "P2025")) {
            return res.status(404).json({
                success: false,
                message: "Memory not found or access denied."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to update memory.",
            "Update Memory Error"
        );
    }
};

export const confirmMemory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid memory ID." });
        }

        const memory = await confirmUserMemoryRecord({
            memoryId: id,
            ownerId: req.user.id
        });

        return res.status(200).json({
            success: true,
            message: "Memory confirmed successfully.",
            memory: formatMemory(memory)
        });

    } catch (error) {
        if (isPrismaErrorCode(error, "P2025")) {
            return res.status(404).json({
                success: false,
                message: "Memory not found or access denied."
            });
        }

        return handlePrismaError(
            res,
            error,
            "Unable to confirm memory.",
            "Confirm Memory Error"
        );
    }
};

export const deleteMemory = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid memory ID." });
        }

        const result = await deleteUserMemoryRecord({
            memoryId: id,
            ownerId: req.user.id
        });

        if (result.count === 0) {
            return res.status(404).json({
                success: false,
                message: "Memory not found or access denied."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Memory permanently deleted."
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to delete memory.",
            "Delete Memory Error"
        );
    }
};

// ============================================================
// UNIFIED 4-ADVISOR CONVERSATION CHAT
// POST /api/ai/conversations/:id/messages
// Supports BusinessAdvisor, IdeaGenerator, IdeaEvaluator, MarketAnalyst
// with separate histories, rolling summaries, shared memory & selected language.
// ============================================================
export const sendConversationMessage = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid conversation ID." });
        }

        const { message, language } = req.body || {};
        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({ success: false, message: "Message is required." });
        }
        const trimmedMessage = message.trim();
        if (trimmedMessage.length > 1000) {
            return res.status(400).json({ success: false, message: "Message must not exceed 1000 characters." });
        }

        const conv = await findOwnedConversation(id, req.user.id);
        if (!conv) {
            return res.status(404).json({ success: false, message: "Conversation not found or access denied." });
        }

        const langCheck = validateLanguage(
            language !== undefined ? language : conv.language || req.user.preferredLanguage || "English"
        );
        if (langCheck.error) {
            return res.status(400).json({ success: false, message: langCheck.error });
        }
        const selectedLanguage = langCheck.value;

        const prepared = await prepareAdvisorConversation({
            conversationId: conv.id,
            ownerId: req.user.id,
            advisorType: conv.advisorType,
            businessId: conv.businessId,
            ideaId: conv.ideaId
        });
        if (prepared.error) {
            return res.status(prepared.status).json({ success: false, message: prepared.error });
        }
        const { convContext } = prepared;

        // Ground prompt in authoritative DB context when conversation references a business or idea
        let contextHeader = "";
        if (conv.businessId) {
            const biz = await prisma.business.findFirst({
                where: { id: conv.businessId, ownerId: req.user.id, isActive: true },
                select: { businessName: true, category: true, businessType: true, district: true, state: true }
            });
            if (biz) {
                const grouped = await prisma.finance.groupBy({
                    by: ["transactionType"],
                    where: { businessId: conv.businessId, ownerId: req.user.id },
                    _sum: { amount: true }
                });
                let inc = 0;
                let exp = 0;
                for (const row of grouped) {
                    if (row.transactionType === "Income") inc = decimalToNumber(row._sum?.amount);
                    if (row.transactionType === "Expense") exp = decimalToNumber(row._sum?.amount);
                }
                contextHeader = `AUTHORITATIVE BUSINESS CONTEXT: ${biz.businessName} (${biz.category}, ${biz.businessType}, ${biz.district}, ${biz.state}). Recorded Totals: Income ₹${inc.toFixed(2)}, Expenses ₹${exp.toFixed(2)}, Net Profit ₹${(inc - exp).toFixed(2)}.\n\n`;
            }
        } else if (conv.ideaId) {
            const idea = await prisma.businessIdea.findFirst({
                where: { id: conv.ideaId, ownerId: req.user.id },
                select: { title: true, category: true, businessType: true, estimatedBudget: true, district: true, state: true, status: true }
            });
            if (idea) {
                contextHeader = `LINKED BUSINESS IDEA: ${idea.title} (${idea.category}${idea.businessType ? `, ${idea.businessType}` : ""}, status: ${idea.status}${idea.estimatedBudget != null ? `, budget: ₹${decimalToNumber(idea.estimatedBudget).toFixed(2)}` : ""}${idea.district ? `, location: ${idea.district}, ${idea.state || ""}` : ""}).\n\n`;
            }
        }

        // Remind MarketAnalyst strictly not to fabricate unavailable stats
        const marketGuard =
            conv.advisorType === "MarketAnalyst"
                ? "IMPORTANT: No live external market-data feed is attached. Do NOT invent competitor counts, market size, demand percentages, sales figures, or market share. Clearly distinguish general qualitative research steps from sourced facts.\n\n"
                : "";

        let memories = [];
        try {
            memories = await getRelevantMemories({
                ownerId: req.user.id,
                businessId: conv.businessId,
                ideaId: conv.ideaId
            });
        } catch (memErr) {
            console.error("Optional memory retrieval skipped:", memErr.message);
        }

        // Optional RAG retrieval for BusinessAdvisor conversations (keeps IdeaGenerator/IdeaEvaluator/MarketAnalyst untouched)
        let ragChunks = [];
        let ragSources = [];
        if (conv.advisorType === "BusinessAdvisor") {
            try {
                const ragResult = await searchVerifiedKnowledgeChunks({
                    query: trimmedMessage,
                    userId: req.user.id,
                    limit: 3
                });
                ragChunks = ragResult.chunks || [];
                ragSources = buildSourceReferences(ragChunks);
            } catch (ragErr) {
                console.error("Optional conversation RAG retrieval skipped:", ragErr.message);
            }
        }
        const ragContextBlock = formatRagContextBlock(ragChunks);

        const prompt = `${contextHeader}${marketGuard}${ragContextBlock ? `${ragContextBlock}\n\n` : ""}USER MESSAGE:\n${trimmedMessage}`;
        const aiResult = await generateAIResponse(prompt, selectedLanguage, {
            advisorType: conv.advisorType,
            summary: convContext.conversation.summary || "",
            recentMessages: convContext.recentMessages || [],
            memories,
            returnUsage: true,
            temperature: 0.6,
            maxCompletionTokens: 1000
        });

        const saved = await saveConversationTurn({
            conversationId: conv.id,
            userContent: trimmedMessage,
            assistantContent: aiResult.content,
            language: selectedLanguage,
            tokenCount: aiResult.tokenCount,
            contextMeta: {
                memoryIds: memories.map((m) => m.id),
                ragSourceIds: ragSources.map((s) => s.documentId)
            }
        });

        await maybeUpdateConversationSummarySafely({
            conversationId: conv.id,
            ownerId: req.user.id,
            language: selectedLanguage,
            summarizeFn: generateRollingSummary
        });

        await saveInferredMemoriesSafely({
            ownerId: req.user.id,
            userMessage: trimmedMessage,
            advisorType: conv.advisorType,
            sourceConversationId: conv.id,
            businessId: conv.businessId,
            ideaId: conv.ideaId
        });

        return res.status(200).json({
            success: true,
            conversationId: conv.id,
            advisorType: conv.advisorType,
            language: selectedLanguage,
            answer: aiResult.content,
            ragSources,
            messages: saved
        });
    } catch (error) {
        console.error("Send Conversation Message Error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to generate advisor response right now."
        });
    }
};

// ============================================================
// CONTROLLED DYNAMIC TRANSLATION (in-memory LRU cached)
// POST /api/ai/translate
// ============================================================
export const translateContent = async (req, res) => {
    try {
        const { texts, targetLanguage } = req.body || {};
        const result = await translateTexts(texts, targetLanguage);
        return res.status(200).json({
            success: true,
            ...result
        });
    } catch (error) {
        const status = error?.status || 503;
        return res.status(status).json({
            success: false,
            translationUnavailable: status === 503,
            message:
                status === 400
                    ? error.message
                    : "Dynamic translation is temporarily unavailable."
        });
    }
};
