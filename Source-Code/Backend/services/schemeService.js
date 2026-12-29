import prisma from "../config/prisma.js";

// Rule-based preliminary eligibility check (never guarantees eligibility)
export const evaluateSchemeEligibility = (scheme, target) => {
    const targetState = target.state || target.address?.state || null;
    const targetType = target.businessType || null;
    const targetCategory = target.category || null;

    const states = Array.isArray(scheme.applicableStates) ? scheme.applicableStates : [];
    const types = Array.isArray(scheme.applicableBusinessTypes)
        ? scheme.applicableBusinessTypes
        : [];
    const categories = Array.isArray(scheme.applicableCategories)
        ? scheme.applicableCategories
        : [];

    let stateCheck = "matched";
    if (states.length > 0 && !states.includes("All")) {
        if (!targetState) {
            stateCheck = "missing";
        } else if (!states.includes(targetState)) {
            stateCheck = "mismatch";
        }
    }

    let businessTypeCheck = "matched";
    if (types.length > 0) {
        if (!targetType) {
            businessTypeCheck = "missing";
        } else if (!types.includes(targetType)) {
            businessTypeCheck = "mismatch";
        }
    }

    let categoryCheck = "matched";
    if (categories.length > 0) {
        if (!targetCategory) {
            categoryCheck = "missing";
        } else if (!categories.includes(targetCategory)) {
            categoryCheck = "mismatch";
        }
    }

    const values = [stateCheck, businessTypeCheck, categoryCheck];
    let eligibilityStatus = "Appears eligible";
    if (values.includes("mismatch")) {
        eligibilityStatus = "Appears ineligible";
    } else if (values.includes("missing")) {
        eligibilityStatus = "More information required";
    }

    return {
        eligibilityStatus,
        checks: {
            state: stateCheck,
            businessType: businessTypeCheck,
            category: categoryCheck
        },
        requiredDocuments: Array.isArray(scheme.requiredDocuments)
            ? scheme.requiredDocuments
            : [],
        note: "Preliminary rule-based match only. Eligibility is not guaranteed; please verify on the official website."
    };
};

// MATCH GOVERNMENT SCHEMES WITH A BUSINESS OR BUSINESS IDEA IN POSTGRESQL
const getRecommendedSchemes = async (target, { includeIneligible = false } = {}) => {
    const state = target.state || target.address?.state || null;
    const businessType = target.businessType || null;
    const category = target.category || null;

    const where = { isActive: true };

    if (!includeIneligible) {
        const andConditions = [];

        if (state) {
            andConditions.push({
                OR: [
                    { applicableStates: { has: "All" } },
                    { applicableStates: { has: state } }
                ]
            });
        }

        if (businessType) {
            andConditions.push({
                OR: [
                    { applicableBusinessTypes: { equals: [] } },
                    { applicableBusinessTypes: { has: businessType } }
                ]
            });
        }

        if (category) {
            andConditions.push({
                OR: [
                    { applicableCategories: { equals: [] } },
                    { applicableCategories: { has: category } }
                ]
            });
        }

        if (andConditions.length > 0) {
            where.AND = andConditions;
        }
    }

    const schemes = await prisma.scheme.findMany({
        where,
        orderBy: { schemeName: "asc" },
        take: 100
    });

    return schemes.map((scheme) => ({
        ...scheme,
        eligibilityAssessment: evaluateSchemeEligibility(scheme, target)
    }));
};

export default getRecommendedSchemes;
