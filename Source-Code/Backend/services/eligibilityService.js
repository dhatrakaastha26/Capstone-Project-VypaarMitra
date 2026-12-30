import crypto from "node:crypto";
import prisma from "../config/prisma.js";
import generateAIResponse from "./geminiService.js";
import { decimalToNumber } from "../utils/mappers.js";
import { formatRagContextBlock, searchVerifiedKnowledgeChunks } from "./ragService.js";

export const ELIGIBILITY_STATUSES = {
    POTENTIALLY_ELIGIBLE: "Potentially Eligible",
    NOT_ELIGIBLE: "Not Eligible",
    MORE_INFO_REQUIRED: "More Information Required",
    UNVERIFIED: "Scheme Information Unverified",
    EXPIRED_OR_INACTIVE: "Scheme Expired or Inactive"
};

export const PRISMA_ELIGIBILITY_ENUM_MAP = {
    "Potentially Eligible": "PotentiallyEligible",
    "Not Eligible": "NotEligible",
    "More Information Required": "MoreInformationRequired",
    "Scheme Information Unverified": "SchemeInformationUnverified",
    "Scheme Expired or Inactive": "SchemeExpiredOrInactive"
};

/**
 * Normalize profile from business/idea + optional supplemental user inputs.
 * Only keeps fields relevant to eligibility evaluation.
 */
export const buildNormalizedEligibilityProfile = ({ target = null, overrides = {} } = {}) => {
    const raw = {
        state: overrides.state ?? target?.state ?? null,
        district: overrides.district ?? target?.district ?? null,
        locationType: overrides.locationType ?? null,
        businessType: overrides.businessType ?? target?.businessType ?? null,
        businessCategory: overrides.businessCategory ?? overrides.category ?? target?.category ?? null,
        businessStage: overrides.businessStage ?? (target?.title ? "Idea" : target?.businessName ? "Existing" : null),
        isRegistered: overrides.isRegistered ?? null,
        age: overrides.age ?? null,
        annualFamilyIncome: overrides.annualFamilyIncome ?? null,
        socialCategory: overrides.socialCategory ?? null,
        gender: overrides.gender ?? null,
        investmentBudget:
            overrides.investmentBudget ??
            (target?.estimatedBudget !== undefined && target?.estimatedBudget !== null
                ? decimalToNumber(target.estimatedBudget)
                : null),
        ...(typeof overrides.customAttributes === "object" && overrides.customAttributes !== null
            ? overrides.customAttributes
            : {})
    };

    // Trim string values cleanly
    for (const [k, v] of Object.entries(raw)) {
        if (typeof v === "string") {
            const t = v.trim();
            raw[k] = t === "" ? null : t;
        }
    }
    return raw;
};

const isMissingValue = (val) => val === undefined || val === null || val === "";

const normalizeStr = (val) => String(val || "").trim().toLowerCase();

/**
 * Evaluate a single deterministic rule against a normalized profile.
 * Returns { outcome: "matched" | "unmet" | "missing", reason: string }
 */
export const evaluateSingleCondition = (condition, profile) => {
    const field = condition.field;
    const operator = condition.operator;
    const expected = condition.valueJson;
    const actual = profile[field];

    if (operator === "EXISTS") {
        return isMissingValue(actual)
            ? { outcome: "missing", reason: `${condition.label}: missing ${field}` }
            : { outcome: "matched", reason: condition.label };
    }

    if (isMissingValue(actual)) {
        return {
            outcome: "missing",
            reason: `Missing required information: ${field}`
        };
    }

    switch (operator) {
        case "EQ": {
            const pass =
                typeof actual === "number" || typeof expected === "number"
                    ? Number(actual) === Number(expected)
                    : normalizeStr(actual) === normalizeStr(expected);
            return {
                outcome: pass ? "matched" : "unmet",
                reason: condition.label
            };
        }
        case "NEQ": {
            const pass =
                typeof actual === "number" || typeof expected === "number"
                    ? Number(actual) !== Number(expected)
                    : normalizeStr(actual) !== normalizeStr(expected);
            return {
                outcome: pass ? "matched" : "unmet",
                reason: condition.label
            };
        }
        case "GT": {
            const num = Number(actual);
            if (!Number.isFinite(num)) return { outcome: "missing", reason: `Invalid numeric value for ${field}` };
            return { outcome: num > Number(expected) ? "matched" : "unmet", reason: condition.label };
        }
        case "GTE": {
            const num = Number(actual);
            if (!Number.isFinite(num)) return { outcome: "missing", reason: `Invalid numeric value for ${field}` };
            return { outcome: num >= Number(expected) ? "matched" : "unmet", reason: condition.label };
        }
        case "LT": {
            const num = Number(actual);
            if (!Number.isFinite(num)) return { outcome: "missing", reason: `Invalid numeric value for ${field}` };
            return { outcome: num < Number(expected) ? "matched" : "unmet", reason: condition.label };
        }
        case "LTE": {
            const num = Number(actual);
            if (!Number.isFinite(num)) return { outcome: "missing", reason: `Invalid numeric value for ${field}` };
            return { outcome: num <= Number(expected) ? "matched" : "unmet", reason: condition.label };
        }
        case "BETWEEN": {
            const num = Number(actual);
            if (!Number.isFinite(num) || !Array.isArray(expected) || expected.length < 2) {
                return { outcome: "missing", reason: `Invalid range check for ${field}` };
            }
            const [minVal, maxVal] = [Number(expected[0]), Number(expected[1])];
            return {
                outcome: num >= minVal && num <= maxVal ? "matched" : "unmet",
                reason: condition.label
            };
        }
        case "IN": {
            const list = Array.isArray(expected) ? expected.map(normalizeStr) : [];
            if (list.includes("all")) return { outcome: "matched", reason: condition.label };
            const pass = list.includes(normalizeStr(actual));
            return { outcome: pass ? "matched" : "unmet", reason: condition.label };
        }
        case "NOT_IN": {
            const list = Array.isArray(expected) ? expected.map(normalizeStr) : [];
            const pass = !list.includes(normalizeStr(actual));
            return { outcome: pass ? "matched" : "unmet", reason: condition.label };
        }
        case "CONTAINS": {
            const pass = Array.isArray(actual)
                ? actual.map(normalizeStr).includes(normalizeStr(expected))
                : normalizeStr(actual).includes(normalizeStr(expected));
            return { outcome: pass ? "matched" : "unmet", reason: condition.label };
        }
        case "IS_TRUE": {
            const pass = actual === true || normalizeStr(actual) === "true";
            return { outcome: pass ? "matched" : "unmet", reason: condition.label };
        }
        case "IS_FALSE": {
            const pass = actual === false || normalizeStr(actual) === "false";
            return { outcome: pass ? "matched" : "unmet", reason: condition.label };
        }
        default:
            return { outcome: "unmet", reason: `Unsupported rule operator: ${operator}` };
    }
};

/**
 * Derive fallback structured conditions from Scheme's built-in fields
 * when explicit SchemeEligibilityCondition rows are not present (or supplement them).
 */
export const deriveSchemeFieldConditions = (scheme) => {
    const derived = [];

    const states = Array.isArray(scheme.applicableStates) ? scheme.applicableStates : [];
    if (states.length > 0 && !states.includes("All")) {
        derived.push({
            id: "scheme-state",
            field: "state",
            operator: "IN",
            valueJson: states,
            isMandatory: true,
            alternativeGroup: null,
            label: `Applicant must be in applicable state(s): ${states.join(", ")}`
        });
    }

    const districts = Array.isArray(scheme.applicableDistricts) ? scheme.applicableDistricts : [];
    if (districts.length > 0 && !districts.includes("All")) {
        derived.push({
            id: "scheme-district",
            field: "district",
            operator: "IN",
            valueJson: districts,
            isMandatory: true,
            alternativeGroup: null,
            label: `Applicant must be in applicable district(s): ${districts.join(", ")}`
        });
    }

    const types = Array.isArray(scheme.applicableBusinessTypes) ? scheme.applicableBusinessTypes : [];
    if (types.length > 0) {
        derived.push({
            id: "scheme-business-type",
            field: "businessType",
            operator: "IN",
            valueJson: types,
            isMandatory: true,
            alternativeGroup: null,
            label: `Business type must be one of: ${types.join(", ")}`
        });
    }

    const categories = Array.isArray(scheme.applicableCategories) ? scheme.applicableCategories : [];
    if (categories.length > 0) {
        derived.push({
            id: "scheme-category",
            field: "businessCategory",
            operator: "IN",
            valueJson: categories,
            isMandatory: true,
            alternativeGroup: null,
            label: `Business category must be one of: ${categories.join(", ")}`
        });
    }

    if (Number.isInteger(scheme.minAge)) {
        derived.push({
            id: "scheme-min-age",
            field: "age",
            operator: "GTE",
            valueJson: scheme.minAge,
            isMandatory: true,
            alternativeGroup: null,
            label: `Minimum applicant age: ${scheme.minAge} years`
        });
    }

    if (Number.isInteger(scheme.maxAge)) {
        derived.push({
            id: "scheme-max-age",
            field: "age",
            operator: "LTE",
            valueJson: scheme.maxAge,
            isMandatory: true,
            alternativeGroup: null,
            label: `Maximum applicant age: ${scheme.maxAge} years`
        });
    }

    if (scheme.maxAnnualIncome !== null && scheme.maxAnnualIncome !== undefined) {
        const maxInc = decimalToNumber(scheme.maxAnnualIncome);
        derived.push({
            id: "scheme-max-income",
            field: "annualFamilyIncome",
            operator: "LTE",
            valueJson: maxInc,
            isMandatory: true,
            alternativeGroup: null,
            label: `Annual family income must not exceed Rs. ${maxInc}`
        });
    }

    if (scheme.minInvestment !== null && scheme.minInvestment !== undefined) {
        const minInv = decimalToNumber(scheme.minInvestment);
        derived.push({
            id: "scheme-min-investment",
            field: "investmentBudget",
            operator: "GTE",
            valueJson: minInv,
            isMandatory: true,
            alternativeGroup: null,
            label: `Minimum investment budget: Rs. ${minInv}`
        });
    }

    if (scheme.maxInvestment !== null && scheme.maxInvestment !== undefined) {
        const maxInv = decimalToNumber(scheme.maxInvestment);
        derived.push({
            id: "scheme-max-investment",
            field: "investmentBudget",
            operator: "LTE",
            valueJson: maxInv,
            isMandatory: true,
            alternativeGroup: null,
            label: `Maximum investment budget: Rs. ${maxInv}`
        });
    }

    const socialCats = Array.isArray(scheme.allowedSocialCategories) ? scheme.allowedSocialCategories : [];
    if (socialCats.length > 0 && !socialCats.includes("All")) {
        derived.push({
            id: "scheme-social-category",
            field: "socialCategory",
            operator: "IN",
            valueJson: socialCats,
            isMandatory: true,
            alternativeGroup: null,
            label: `Social category must be one of: ${socialCats.join(", ")}`
        });
    }

    const genders = Array.isArray(scheme.allowedGenders) ? scheme.allowedGenders : [];
    if (genders.length > 0 && !genders.includes("All")) {
        derived.push({
            id: "scheme-gender",
            field: "gender",
            operator: "IN",
            valueJson: genders,
            isMandatory: true,
            alternativeGroup: null,
            label: `Eligible gender: ${genders.join(", ")}`
        });
    }

    if (typeof scheme.requiresRegistration === "boolean") {
        derived.push({
            id: "scheme-registration",
            field: "isRegistered",
            operator: scheme.requiresRegistration ? "IS_TRUE" : "IS_FALSE",
            valueJson: scheme.requiresRegistration,
            isMandatory: true,
            alternativeGroup: null,
            label: scheme.requiresRegistration
                ? "Business must be officially registered"
                : "Applicable to unregistered / new businesses"
        });
    }

    const stages = Array.isArray(scheme.requiredBusinessStages) ? scheme.requiredBusinessStages : [];
    if (stages.length > 0) {
        derived.push({
            id: "scheme-business-stage",
            field: "businessStage",
            operator: "IN",
            valueJson: stages,
            isMandatory: true,
            alternativeGroup: null,
            label: `Business stage must be one of: ${stages.join(", ")}`
        });
    }

    return derived;
};

/**
 * Deterministic rule-based eligibility evaluation.
 * Never delegates eligibility decision to an LLM.
 */
export const evaluateDeterministicEligibility = ({
    scheme,
    profile = {},
    now = new Date()
}) => {
    const supportingSources = Array.isArray(scheme.documents)
        ? scheme.documents
              .map((sd) => sd.document || sd)
              .filter((d) => d && d.verificationStatus === "Verified" && d.lifecycleStatus === "Active")
              .map((d) => ({
                  documentId: d.id,
                  title: d.title,
                  officialSourceUrl: d.officialSourceUrl || null,
                  verifiedAt: d.verifiedAt || null
              }))
        : [];

    const basePayload = {
        schemeId: scheme.id,
        schemeName: scheme.schemeName,
        schemeVersion: scheme.schemeVersion || 1,
        ruleVersion: scheme.ruleVersion || 1,
        benefits: scheme.benefits,
        financialAssistance: scheme.financialAssistance || null,
        requiredDocuments: Array.isArray(scheme.requiredDocuments) ? scheme.requiredDocuments : [],
        officialApplicationUrl: scheme.applicationUrl || scheme.officialWebsite || "",
        supportingSources,
        disclaimer:
            "Automated preliminary assessment only. This does not guarantee government approval. Verify final eligibility on the official government portal."
    };

    // 1. Check scheme lifecycle / expiry
    const isExpiredByDate = scheme.validUntil && new Date(scheme.validUntil) < now;
    if (
        !scheme.isActive ||
        scheme.status === "Inactive" ||
        scheme.status === "Expired" ||
        isExpiredByDate
    ) {
        return {
            ...basePayload,
            status: ELIGIBILITY_STATUSES.EXPIRED_OR_INACTIVE,
            matchedConditions: [],
            unmetConditions: [
                {
                    field: "schemeStatus",
                    label: isExpiredByDate
                        ? `Scheme validity expired on ${new Date(scheme.validUntil).toISOString().slice(0, 10)}`
                        : `Scheme is currently ${scheme.status || "Inactive"}`
                }
            ],
            missingFields: [],
            explanation:
                "This scheme is currently expired or inactive and cannot be assessed for active applications."
        };
    }

    // 2. Check scheme verification status
    if (scheme.status === "Draft") {
        return {
            ...basePayload,
            status: ELIGIBILITY_STATUSES.UNVERIFIED,
            matchedConditions: [],
            unmetConditions: [],
            missingFields: [],
            explanation:
                "This scheme's rules and official details have not yet been verified by an administrator."
        };
    }

    // 3. Collect explicit structured rules + derived scheme-level rules
    const explicitRules = Array.isArray(scheme.conditions) ? scheme.conditions : [];
    const derivedRules = deriveSchemeFieldConditions(scheme);
    const allRules = explicitRules.length > 0 ? explicitRules : derivedRules;

    const matchedConditions = [];
    const unmetConditions = [];
    const missingFieldsSet = new Set();
    const altGroups = new Map();

    let mandatoryFailed = false;

    for (const rule of allRules) {
        const res = evaluateSingleCondition(rule, profile);
        const record = {
            field: rule.field,
            operator: rule.operator,
            label: rule.label,
            isMandatory: rule.isMandatory !== false,
            alternativeGroup: rule.alternativeGroup || null
        };

        if (rule.alternativeGroup) {
            if (!altGroups.has(rule.alternativeGroup)) {
                altGroups.set(rule.alternativeGroup, []);
            }
            altGroups.get(rule.alternativeGroup).push({ rule: record, res });
            continue;
        }

        if (res.outcome === "matched") {
            matchedConditions.push(record);
        } else if (res.outcome === "missing") {
            if (record.isMandatory) {
                missingFieldsSet.add(rule.field);
            }
        } else {
            unmetConditions.push(record);
            if (record.isMandatory) {
                mandatoryFailed = true;
            }
        }
    }

    // Evaluate alternative (OR) condition groups
    for (const [groupName, items] of altGroups.entries()) {
        const matchedItem = items.find((i) => i.res.outcome === "matched");
        if (matchedItem) {
            matchedConditions.push({
                ...matchedItem.rule,
                label: `${matchedItem.rule.label} (Alternative group: ${groupName})`
            });
            continue;
        }

        const missingItems = items.filter((i) => i.res.outcome === "missing");
        const isGroupMandatory = items.some((i) => i.rule.isMandatory);

        if (missingItems.length > 0) {
            if (isGroupMandatory) {
                for (const m of missingItems) {
                    missingFieldsSet.add(m.rule.field);
                }
            }
        } else {
            // Every option in the alternative group failed
            for (const failed of items) {
                unmetConditions.push(failed.rule);
            }
            if (isGroupMandatory) {
                mandatoryFailed = true;
            }
        }
    }

    const missingFields = [...missingFieldsSet];

    let status;
    let explanation;
    if (mandatoryFailed) {
        status = ELIGIBILITY_STATUSES.NOT_ELIGIBLE;
        explanation = `One or more mandatory eligibility conditions were not met (${unmetConditions.map((u) => u.label).join("; ")}).`;
    } else if (missingFields.length > 0) {
        status = ELIGIBILITY_STATUSES.MORE_INFO_REQUIRED;
        explanation = `Additional profile information is needed to complete the check: ${missingFields.join(", ")}.`;
    } else {
        status = ELIGIBILITY_STATUSES.POTENTIALLY_ELIGIBLE;
        explanation =
            matchedConditions.length > 0
                ? `All ${matchedConditions.length} evaluated scheme conditions matched your profile.`
                : "No restrictive eligibility exclusions apply based on the recorded scheme rules.";
    }

    return {
        ...basePayload,
        status,
        matchedConditions,
        unmetConditions,
        missingFields,
        explanation
    };
};

/**
 * Generate an AI explanation in the user's preferred language using Groq,
 * strictly grounded in the deterministic assessment and verified RAG documents.
 */
export const generateEligibilityAIExplanation = async ({
    assessment,
    scheme,
    language = "English"
}) => {
    let ragContext = "";
    try {
        const rag = await searchVerifiedKnowledgeChunks({
            query: `${scheme.schemeName} eligibility benefits required documents application`,
            limit: 3
        });
        ragContext = formatRagContextBlock(rag.chunks);
    } catch {
        ragContext = "";
    }

    const prompt = `Explain the following deterministic government scheme eligibility assessment to a rural entrepreneur in simple, helpful ${language}.

SCHEME: ${scheme.schemeName}
OFFICIAL URL: ${assessment.officialApplicationUrl || "Not specified"}
DETERMINISTIC STATUS: ${assessment.status} (YOU MUST NOT CHANGE OR OVERRIDE THIS STATUS)
MATCHED CONDITIONS: ${JSON.stringify(assessment.matchedConditions.map((c) => c.label))}
UNMET CONDITIONS: ${JSON.stringify(assessment.unmetConditions.map((c) => c.label))}
MISSING INFORMATION: ${JSON.stringify(assessment.missingFields)}
REQUIRED DOCUMENTS: ${JSON.stringify(assessment.requiredDocuments)}
BENEFITS: ${scheme.benefits}
${ragContext ? `\n${ragContext}\n` : ""}
STRICT RULES:
1. Do NOT override the deterministic status "${assessment.status}".
2. Explain clearly why conditions matched or failed, what information is missing (if any), and what documents to prepare.
3. Never guarantee government approval and never invent URLs or deadlines.`;

    return generateAIResponse(prompt, language, {
        advisorType: "BusinessAdvisor",
        temperature: 0.25,
        maxCompletionTokens: 700
    });
};

/**
 * Persist an EligibilityAssessment record for historical auditability.
 */
export const saveEligibilityAssessment = async ({
    userId,
    schemeId,
    businessId = null,
    ideaId = null,
    assessment,
    profileSnapshot,
    aiExplanation = null,
    language = "English"
}) => {
    const prismaStatus =
        PRISMA_ELIGIBILITY_ENUM_MAP[assessment.status] || "MoreInformationRequired";

    return prisma.eligibilityAssessment.create({
        data: {
            id: crypto.randomUUID(),
            userId,
            schemeId,
            businessId,
            ideaId,
            schemeVersion: assessment.schemeVersion || 1,
            ruleVersion: assessment.ruleVersion || 1,
            status: prismaStatus,
            profileSnapshot,
            matchedConditions: assessment.matchedConditions,
            unmetConditions: assessment.unmetConditions,
            missingFields: assessment.missingFields,
            explanation: assessment.explanation,
            aiExplanation,
            language
        }
    });
};
