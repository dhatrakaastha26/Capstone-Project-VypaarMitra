import prisma from "../config/prisma.js";
import generateAIResponse, {
    generateRollingSummary
} from "../services/geminiService.js";
import {
    prepareAdvisorConversation,
    saveConversationTurn,
    maybeUpdateConversationSummarySafely
} from "../services/conversationService.js";
import { getRelevantMemories } from "../services/memoryService.js";
import {
    validateMarketTarget,
    fetchExternalMarketData,
    findReusableCachedAnalysis,
    buildMarketInterpretationPrompt
} from "../services/marketService.js";
import { createNotificationSafely } from "../services/notificationService.js";
import {
    findOwnedActiveBusiness,
    findOwnedIdea
} from "../services/ownershipService.js";
import { isValidUUID, parsePagination } from "../utils/validators.js";
import { validateLanguage } from "../utils/languages.js";
import { formatMarketAnalysis } from "../utils/mappers.js";
import { handlePrismaError } from "../utils/prismaError.js";

// POST /api/market/analyze (XOR: businessId OR ideaId)
export const analyzeMarket = async (req, res) => {
    try {
        const {
            businessId,
            ideaId,
            language,
            includeQualitativeGuidance = false,
            forceRefresh = false,
            conversationId
        } = req.body || {};

        if (conversationId !== undefined && conversationId !== null && !isValidUUID(conversationId)) {
            return res.status(400).json({ success: false, message: "Invalid conversation ID." });
        }

        const targetCheck = validateMarketTarget({ businessId, ideaId });
        if (targetCheck.error) {
            return res.status(targetCheck.status || 400).json({
                success: false,
                message: targetCheck.error
            });
        }

        const langCheck = validateLanguage(
            language !== undefined
                ? language
                : req.user.preferredLanguage || "English"
        );
        if (langCheck.error) {
            return res.status(400).json({ success: false, message: langCheck.error });
        }

        let target = null;
        if (targetCheck.targetType === "Business") {
            target = await findOwnedActiveBusiness(
                targetCheck.businessId,
                req.user.id,
                {
                    id: true,
                    businessName: true,
                    category: true,
                    village: true,
                    taluka: true,
                    district: true,
                    state: true,
                    pincode: true
                }
            );
            if (!target) {
                return res.status(404).json({
                    success: false,
                    message: "Active business not found or access denied."
                });
            }
        } else {
            target = await findOwnedIdea(targetCheck.ideaId, req.user.id, {
                includeArchived: false,
                select: {
                    id: true,
                    title: true,
                    category: true,
                    village: true,
                    taluka: true,
                    district: true,
                    state: true,
                    pincode: true
                }
            });
            if (!target) {
                return res.status(404).json({
                    success: false,
                    message: "Active business idea not found or access denied."
                });
            }
            if (!target.district || !target.state) {
                return res.status(400).json({
                    success: false,
                    message: "Business idea must include district and state before market analysis."
                });
            }
        }

        // Validate optional MarketAnalyst conversation ownership & archived state
        let convContext = null;
        if (conversationId) {
            const prepared = await prepareAdvisorConversation({
                conversationId,
                ownerId: req.user.id,
                advisorType: "MarketAnalyst",
                businessId: targetCheck.businessId,
                ideaId: targetCheck.ideaId
            });
            if (prepared.error) {
                return res.status(prepared.status).json({
                    success: false,
                    message: prepared.error
                });
            }
            convContext = prepared.convContext;
        }

        // Reuse valid recent cached snapshot unless refresh explicitly requested
        let sourceResult = null;
        let reusedFromCache = false;
        let cachedAnalysisRow = null;
        if (forceRefresh !== true) {
            const cached = await findReusableCachedAnalysis({
                ownerId: req.user.id,
                targetType: targetCheck.targetType,
                businessId: targetCheck.businessId,
                ideaId: targetCheck.ideaId,
                category: target.category,
                district: target.district,
                state: target.state
            });
            if (cached) {
                cachedAnalysisRow = cached;
                sourceResult = {
                    dataAvailability: "CachedData",
                    providerName: cached.providerName,
                    sourceUrl: cached.sourceUrl,
                    sourceFetchedAt: cached.sourceFetchedAt,
                    marketMetrics: cached.marketMetrics,
                    limitations: cached.limitations
                };
                reusedFromCache = true;
            }
        }

        // Avoid creating duplicate MarketAnalysis rows when an identical cached analysis already matches language
        if (
            reusedFromCache &&
            cachedAnalysisRow &&
            cachedAnalysisRow.language === langCheck.value &&
            !convContext
        ) {
            return res.status(200).json({
                success: true,
                message: "Returned recent cached market analysis (no duplicate row created).",
                reusedFromCache: true,
                analysis: formatMarketAnalysis(cachedAnalysisRow)
            });
        }

        if (!sourceResult) {
            sourceResult = await fetchExternalMarketData({
                category: target.category,
                village: target.village,
                taluka: target.taluka,
                district: target.district,
                state: target.state,
                pincode: target.pincode
            });
        }

        let memories = [];
        try {
            memories = await getRelevantMemories({
                ownerId: req.user.id,
                businessId: targetCheck.businessId,
                ideaId: targetCheck.ideaId
            });
        } catch (memErr) {
            console.error("Optional memory retrieval skipped:", memErr.message);
        }

        // Generate AI interpretation ONLY from sourced metrics (or explicitly requested non-numerical guidance)
        let aiSummary = reusedFromCache && cachedAnalysisRow?.language === langCheck.value
            ? cachedAnalysisRow.aiSummary
            : null;
        const shouldInterpret =
            aiSummary === null &&
            (sourceResult.marketMetrics !== null || includeQualitativeGuidance === true);

        if (shouldInterpret) {
            try {
                const locationLabel = [
                    target.village,
                    target.taluka,
                    target.district,
                    target.state
                ]
                    .filter(Boolean)
                    .join(", ");

                const prompt = buildMarketInterpretationPrompt({
                    category: target.category,
                    locationLabel,
                    dataAvailability: sourceResult.dataAvailability,
                    marketMetrics: sourceResult.marketMetrics,
                    language: langCheck.value
                });

                aiSummary = await generateAIResponse(prompt, langCheck.value, {
                    advisorType: "MarketAnalyst",
                    summary: convContext?.conversation?.summary || "",
                    recentMessages: convContext?.recentMessages || [],
                    memories,
                    temperature: 0.4,
                    maxCompletionTokens: 700
                });
            } catch (aiErr) {
                console.error("Optional market AI summary skipped:", aiErr.message);
                aiSummary = null;
            }
        }

        const analysis =
            reusedFromCache && cachedAnalysisRow?.language === langCheck.value
                ? cachedAnalysisRow
                : await prisma.marketAnalysis.create({
                      data: {
                          ownerId: req.user.id,
                          targetType: targetCheck.targetType,
                          businessId: targetCheck.businessId,
                          ideaId: targetCheck.ideaId,
                          category: target.category,
                          village: target.village ?? null,
                          taluka: target.taluka ?? null,
                          district: target.district,
                          state: target.state,
                          pincode: target.pincode ?? null,
                          language: langCheck.value,
                          dataAvailability: sourceResult.dataAvailability,
                          providerName: sourceResult.providerName,
                          sourceUrl: sourceResult.sourceUrl,
                          sourceFetchedAt: sourceResult.sourceFetchedAt,
                          marketMetrics: sourceResult.marketMetrics,
                          aiSummary,
                          limitations: sourceResult.limitations
                      }
                  });

        const targetLabel =
            targetCheck.targetType === "Business" ? target.businessName : target.title;

        if (convContext) {
            try {
                await saveConversationTurn({
                    conversationId: convContext.conversation.id,
                    userContent: `Market analysis for ${targetLabel} (${target.category}, ${target.district}, ${target.state})`,
                    assistantContent: aiSummary || sourceResult.limitations,
                    language: langCheck.value,
                    contextMeta: {
                        memoryIds: memories.map((m) => m.id),
                        analysisId: analysis.id,
                        dataAvailability: sourceResult.dataAvailability
                    }
                });
            } catch (saveErr) {
                console.error("Optional market-analyst persistence failed:", saveErr.message);
            }
            await maybeUpdateConversationSummarySafely({
                conversationId: convContext.conversation.id,
                ownerId: req.user.id,
                language: langCheck.value,
                summarizeFn: generateRollingSummary
            });
        }

        // Only emit notification when a fresh analysis row was created
        if (!reusedFromCache || cachedAnalysisRow?.language !== langCheck.value) {
            await createNotificationSafely({
                userId: req.user.id,
                type: "MarketAnalysisReady",
                title: "Market analysis saved",
                message: `Market analysis for "${targetLabel}" is ready (${sourceResult.dataAvailability}).`,
                relatedEntityType: "MarketAnalysis",
                relatedEntityId: analysis.id
            });
        }

        return res.status(reusedFromCache && cachedAnalysisRow?.language === langCheck.value ? 200 : 201).json({
            success: true,
            message:
                sourceResult.dataAvailability === "Unavailable"
                    ? "Market analysis saved. Verified external market data is currently unavailable."
                    : reusedFromCache
                      ? "Returned recent cached market analysis."
                      : "Market analysis completed and saved.",
            reusedFromCache,
            ...(convContext && { conversationId: convContext.conversation.id }),
            analysis: formatMarketAnalysis(analysis)
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to perform market analysis.",
            "Analyze Market Error"
        );
    }
};

// GET /api/market/analyses (paginated, filterable by businessId or ideaId)
export const listMarketAnalyses = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ success: false, message: pagination.error });
        }

        const { businessId, ideaId } = req.query;
        if (businessId && ideaId) {
            return res.status(400).json({
                success: false,
                message: "Filter by either businessId or ideaId, not both."
            });
        }

        const where = { ownerId: req.user.id };

        if (businessId !== undefined) {
            if (!isValidUUID(businessId)) {
                return res.status(400).json({ success: false, message: "Invalid business ID." });
            }
            where.businessId = businessId;
            where.targetType = "Business";
        }

        if (ideaId !== undefined) {
            if (!isValidUUID(ideaId)) {
                return res.status(400).json({ success: false, message: "Invalid idea ID." });
            }
            where.ideaId = ideaId;
            where.targetType = "Idea";
        }

        const fetched = await prisma.marketAnalysis.findMany({
            where,
            orderBy: { createdAt: "desc" },
            skip: pagination.skip,
            take: pagination.enabled ? pagination.take + 1 : pagination.take
        });

        const hasMore = pagination.enabled && fetched.length > pagination.take;
        const analyses = (hasMore ? fetched.slice(0, pagination.take) : fetched).map(
            formatMarketAnalysis
        );

        const response = {
            success: true,
            count: analyses.length,
            analyses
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
            "Unable to fetch market analyses.",
            "List Market Analyses Error"
        );
    }
};

// GET /api/market/analyses/:id
export const getMarketAnalysisById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!isValidUUID(id)) {
            return res.status(400).json({ success: false, message: "Invalid analysis ID." });
        }

        const analysis = await prisma.marketAnalysis.findFirst({
            where: {
                id,
                ownerId: req.user.id
            }
        });

        if (!analysis) {
            return res.status(404).json({
                success: false,
                message: "Market analysis not found or access denied."
            });
        }

        return res.status(200).json({
            success: true,
            analysis: formatMarketAnalysis(analysis)
        });

    } catch (error) {
        return handlePrismaError(
            res,
            error,
            "Unable to fetch market analysis.",
            "Get Market Analysis Error"
        );
    }
};
