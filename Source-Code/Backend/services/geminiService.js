import Groq from "groq-sdk";
import { LANGUAGE_SCRIPTS, normalizeLanguage } from "../utils/languages.js";

export const DEFAULT_GROQ_MODEL = "openai/gpt-oss-20b";

let groqClient = null;

const getGroqClient = () => {
    if (!process.env.GROQ_API_KEY) {
        throw new Error("Groq API key is missing.");
    }

    if (!groqClient) {
        groqClient = new Groq({
            apiKey: process.env.GROQ_API_KEY
        });
    }

    return groqClient;
};

export const ADVISOR_SYSTEM_ROLES = {
    BusinessAdvisor:
        "You are Vyapaar Mitra, an AI business advisor for rural micro-entrepreneurs in India. Give practical, affordable advice grounded in recorded business and financial facts.",
    IdeaGenerator:
        "You are Vyapaar Mitra, a rural business idea generator for aspiring micro-entrepreneurs in India. Suggest practical, affordable ideas without inventing market statistics or scheme eligibility.",
    IdeaEvaluator:
        "You are Vyapaar Mitra, a rural business idea evaluator in India. Assess strengths, weaknesses, risks, and improvements honestly without fabricating market data or guaranteeing profits.",
    MarketAnalyst:
        "You are Vyapaar Mitra, a hyperlocal market analysis assistant in India. Interpret only supplied sourced data and clearly acknowledge missing or unavailable market information."
};

export const buildSystemPrompt = ({
    advisorType = "BusinessAdvisor",
    language = "English",
    customSystemPrompt = null
} = {}) => {
    if (customSystemPrompt) {
        return customSystemPrompt;
    }

    const targetLanguage = normalizeLanguage(language) || "English";
    const scriptHint = LANGUAGE_SCRIPTS[targetLanguage];
    const roleText =
        ADVISOR_SYSTEM_ROLES[advisorType] || ADVISOR_SYSTEM_ROLES.BusinessAdvisor;

    return `${roleText}

SELECTED RESPONSE LANGUAGE: ${targetLanguage} (${scriptHint})
RULES:
1. Respond entirely in ${targetLanguage} using ${scriptHint}, regardless of the user's question language.
2. Use simple, natural language suited for rural Indian micro-entrepreneurs.
3. Preserve all financial figures, currency amounts, percentages, dates, and business names accurately. Never invent facts, schemes, or market prices, and never guarantee profits.
4. Use authoritative database figures over any memory notes if there is ever a conflict.`;
};

export const formatMemoryContextBlock = (memories = []) => {
    if (!Array.isArray(memories) || memories.length === 0) {
        return "";
    }

    const lines = memories.slice(0, 8).map((m) => {
        const tag =
            m.source === "UserConfirmed" || m.source === "UserEdited"
                ? "User-confirmed"
                : `AI-inferred, ${m.confidence || "Medium"}`;
        return `- [${m.category} | ${tag}] ${m.label}: ${m.content}`;
    });

    return `SAVED USER CONTEXT (do not treat as financial totals):\n${lines.join("\n")}`;
};

// Build compact Groq messages: system + optional summary + optional memories + bounded recent window + user prompt
export const buildCompactMessages = ({
    systemPrompt,
    summary = "",
    memories = [],
    recentMessages = [],
    userPrompt
}) => {
    const messages = [{ role: "system", content: systemPrompt }];

    const contextSections = [];
    if (typeof summary === "string" && summary.trim()) {
        contextSections.push(`CONVERSATION SUMMARY:\n${summary.trim()}`);
    }

    const memoryBlock = formatMemoryContextBlock(memories);
    if (memoryBlock) {
        contextSections.push(memoryBlock);
    }

    if (contextSections.length > 0) {
        messages.push({
            role: "system",
            content: contextSections.join("\n\n")
        });
    }

    if (Array.isArray(recentMessages)) {
        for (const msg of recentMessages.slice(-8)) {
            if (
                (msg.role === "user" || msg.role === "assistant") &&
                typeof msg.content === "string" &&
                msg.content.trim()
            ) {
                messages.push({
                    role: msg.role,
                    content: msg.content
                });
            }
        }
    }

    messages.push({ role: "user", content: userPrompt });
    return messages;
};

const generateAIResponse = async (
    prompt,
    language = "English",
    options = {}
) => {
    try {
        const groq = getGroqClient();
        const systemPrompt = buildSystemPrompt({
            advisorType: options.advisorType || "BusinessAdvisor",
            language,
            customSystemPrompt: options.systemPrompt || null
        });

        const messages = buildCompactMessages({
            systemPrompt,
            summary: options.summary || "",
            memories: options.memories || [],
            recentMessages: options.recentMessages || [],
            userPrompt: prompt
        });

        const response = await groq.chat.completions.create({
            model: options.model || DEFAULT_GROQ_MODEL,
            messages,
            temperature: options.temperature ?? 0.7,
            max_completion_tokens: options.maxCompletionTokens ?? 1500
        });

        const content = response.choices[0]?.message?.content || "";

        if (options.returnUsage) {
            return {
                content,
                tokenCount: response.usage?.total_tokens ?? null
            };
        }

        return content;

    } catch (error) {
        console.error("Groq AI Error:", error.message);
        throw new Error("Unable to generate AI response.");
    }
};

export const generateRollingSummary = async ({
    previousSummary = "",
    transcript = "",
    language = "English"
}) => {
    const prompt = `Update the concise conversation summary below (maximum 200 words, plain text, no Markdown). Preserve important user goals, decisions, preferences, and business context. Do NOT store passwords, tokens, or authoritative income/expense/profit figures.

PREVIOUS SUMMARY:
${previousSummary || "None"}

NEW MESSAGES:
${transcript}`;

    return generateAIResponse(prompt, language, {
        advisorType: "BusinessAdvisor",
        temperature: 0.3,
        maxCompletionTokens: 400
    });
};

export default generateAIResponse;
