import prisma from "../config/prisma.js";
import { isValidUUID } from "../utils/validators.js";

const DEFAULT_CACHE_MAX_AGE_HOURS = 24;
const PROVIDER_TIMEOUT_MS = 8000;

// Validate strict XOR: exactly ONE of businessId or ideaId must be supplied
export const validateMarketTarget = ({ businessId, ideaId } = {}) => {
    const hasBusiness = businessId !== undefined && businessId !== null && businessId !== "";
    const hasIdea = ideaId !== undefined && ideaId !== null && ideaId !== "";

    if (hasBusiness && hasIdea) {
        return {
            error: "Provide either businessId or ideaId, not both.",
            status: 400
        };
    }

    if (!hasBusiness && !hasIdea) {
        return {
            error: "Either businessId or ideaId is required.",
            status: 400
        };
    }

    if (hasBusiness) {
        if (!isValidUUID(businessId)) {
            return { error: "Invalid business ID.", status: 400 };
        }
        return { targetType: "Business", businessId: businessId.trim(), ideaId: null };
    }

    if (!isValidUUID(ideaId)) {
        return { error: "Invalid idea ID.", status: 400 };
    }
    return { targetType: "Idea", businessId: null, ideaId: ideaId.trim() };
};

export const isMarketProviderConfigured = () =>
    Boolean(process.env.MARKET_DATA_API_URL && process.env.MARKET_DATA_API_URL.trim());

// Modular external market-data fetcher.
// Never invents metrics when unconfigured or when the external provider fails.
export const fetchExternalMarketData = async (
    { category, village, taluka, district, state, pincode },
    { fetchImpl = globalThis.fetch } = {}
) => {
    if (!isMarketProviderConfigured()) {
        return {
            dataAvailability: "Unavailable",
            providerName: null,
            sourceUrl: null,
            sourceFetchedAt: null,
            marketMetrics: null,
            limitations:
                "No external market-data provider is configured. No market size, competitor counts, demand statistics, prices, or growth rates were retrieved or estimated."
        };
    }

    const baseUrl = process.env.MARKET_DATA_API_URL.trim();
    const url = new URL(baseUrl);
    if (category) url.searchParams.set("category", category);
    if (district) url.searchParams.set("district", district);
    if (state) url.searchParams.set("state", state);
    if (taluka) url.searchParams.set("taluka", taluka);
    if (village) url.searchParams.set("village", village);
    if (pincode) url.searchParams.set("pincode", pincode);

    const headers = { Accept: "application/json" };
    if (process.env.MARKET_DATA_API_KEY) {
        headers.Authorization = `Bearer ${process.env.MARKET_DATA_API_KEY}`;
    }

    try {
        const res = await fetchImpl(url.toString(), {
            method: "GET",
            headers,
            signal: AbortSignal.timeout(PROVIDER_TIMEOUT_MS)
        });

        if (!res.ok) {
            return {
                dataAvailability: "Unavailable",
                providerName: url.hostname,
                sourceUrl: url.origin,
                sourceFetchedAt: new Date(),
                marketMetrics: null,
                limitations: `External market-data provider returned HTTP ${res.status}. No market statistics were fabricated.`
            };
        }

        const payload = await res.json();
        const metrics =
            payload && typeof payload === "object" && Object.keys(payload).length > 0
                ? payload
                : null;

        return {
            dataAvailability: metrics ? "LiveData" : "Unavailable",
            providerName: url.hostname,
            sourceUrl: payload?.sourceUrl || url.origin,
            sourceFetchedAt: new Date(),
            marketMetrics: metrics,
            limitations: metrics
                ? "Market figures reflect the external provider snapshot at retrieval time and may not cover every rural location."
                : "External market-data provider returned no usable metrics for this location and category."
        };
    } catch (error) {
        return {
            dataAvailability: "Unavailable",
            providerName: url.hostname,
            sourceUrl: url.origin,
            sourceFetchedAt: new Date(),
            marketMetrics: null,
            limitations: `External market-data provider was unreachable (${error?.name || "request error"}). No market statistics were fabricated.`
        };
    }
};

// Reuse recent sourced analysis ONLY when target category, district, and state still match.
// Always marks reused results as CachedData (never LiveData).
const normalizeField = (value) =>
    typeof value === "string" ? value.trim().toLowerCase() : "";

export const findReusableCachedAnalysis = async ({
    ownerId,
    targetType,
    businessId,
    ideaId,
    category,
    district,
    state,
    maxAgeHours = DEFAULT_CACHE_MAX_AGE_HOURS,
    client = prisma
}) => {
    const cutoff = new Date(Date.now() - maxAgeHours * 60 * 60 * 1000);
    const normCategory = normalizeField(category);
    const normDistrict = normalizeField(district);
    const normState = normalizeField(state);

    const where = {
        ownerId,
        targetType,
        businessId: targetType === "Business" ? businessId : null,
        ideaId: targetType === "Idea" ? ideaId : null,
        dataAvailability: { in: ["LiveData", "CachedData", "PartialData"] },
        sourceFetchedAt: { gte: cutoff }
    };

    if (normCategory) {
        where.category = { equals: category.trim(), mode: "insensitive" };
    }
    if (normDistrict) {
        where.district = { equals: district.trim(), mode: "insensitive" };
    }
    if (normState) {
        where.state = { equals: state.trim(), mode: "insensitive" };
    }

    const cached = await client.marketAnalysis.findFirst({
        where,
        orderBy: { sourceFetchedAt: "desc" }
    });

    if (!cached || !cached.marketMetrics) {
        return null;
    }

    // Defense-in-depth exact target attribute match
    if (
        (normCategory && normalizeField(cached.category) !== normCategory) ||
        (normDistrict && normalizeField(cached.district) !== normDistrict) ||
        (normState && normalizeField(cached.state) !== normState)
    ) {
        return null;
    }

    return {
        ...cached,
        dataAvailability: "CachedData",
        limitations: [
            cached.limitations,
            `Reused cached snapshot retrieved at ${cached.sourceFetchedAt.toISOString()} (not a live fetch).`
        ]
            .filter(Boolean)
            .join(" ")
    };
};

// Build grounded prompt strictly separating sourced metrics from qualitative AI guidance
export const buildMarketInterpretationPrompt = ({
    category,
    locationLabel,
    dataAvailability,
    marketMetrics,
    language
}) => `
You are interpreting market analysis context for a rural Indian micro-entrepreneur.

CATEGORY: ${category}
LOCATION: ${locationLabel}
DATA AVAILABILITY: ${dataAvailability}
SOURCED MARKET METRICS: ${marketMetrics ? JSON.stringify(marketMetrics) : "NONE AVAILABLE"}
RESPONSE LANGUAGE: ${language}

STRICT RULES:
1. Respond entirely in ${language} in plain text (no Markdown).
2. NEVER invent competitor counts, market size, population figures, demand percentages, product prices, or growth rates.
3. If SOURCED MARKET METRICS is NONE AVAILABLE, explicitly state that verified local market statistics are currently unavailable and offer only general, non-numerical considerations for researching the local market directly.
4. Clearly separate any sourced figures from your practical interpretation.
5. Keep concise (150–250 words).
`;
