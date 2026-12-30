import test from "node:test";
import assert from "node:assert/strict";
import {
    buildNormalizedEligibilityProfile,
    ELIGIBILITY_STATUSES,
    evaluateDeterministicEligibility
} from "../services/eligibilityService.js";

const baseScheme = {
    id: "scheme-1",
    schemeName: "Rural Micro Enterprise Subsidy",
    benefits: "25% capital subsidy up to Rs. 5,00,000",
    requiredDocuments: ["Aadhaar", "PAN", "Project Report"],
    officialWebsite: "https://msme.gov.in",
    applicationUrl: "https://msme.gov.in/apply",
    isActive: true,
    status: "Verified",
    schemeVersion: 2,
    ruleVersion: 3,
    applicableStates: ["Maharashtra", "Gujarat"],
    applicableBusinessTypes: ["Manufacturing", "Service"],
    conditions: [
        {
            field: "age",
            operator: "BETWEEN",
            valueJson: [18, 45],
            isMandatory: true,
            alternativeGroup: null,
            label: "Applicant age must be between 18 and 45"
        },
        {
            field: "annualFamilyIncome",
            operator: "LTE",
            valueJson: 500000,
            isMandatory: true,
            alternativeGroup: null,
            label: "Annual family income must be <= Rs. 5,00,000"
        },
        {
            field: "state",
            operator: "IN",
            valueJson: ["Maharashtra", "Gujarat"],
            isMandatory: true,
            alternativeGroup: null,
            label: "Applicant must be in Maharashtra or Gujarat"
        },
        {
            field: "locationType",
            operator: "EQ",
            valueJson: "Rural",
            isMandatory: false,
            alternativeGroup: null,
            label: "Rural preference (optional)"
        }
    ]
};

test("All mandatory conditions satisfied -> Potentially Eligible", () => {
    const profile = buildNormalizedEligibilityProfile({
        target: { state: "Maharashtra", businessType: "Manufacturing", category: "Dairy" },
        overrides: { age: 28, annualFamilyIncome: 250000, locationType: "Rural" }
    });
    const result = evaluateDeterministicEligibility({ scheme: baseScheme, profile });
    assert.equal(result.status, ELIGIBILITY_STATUSES.POTENTIALLY_ELIGIBLE);
    assert.equal(result.matchedConditions.length, 4);
    assert.equal(result.unmetConditions.length, 0);
    assert.equal(result.missingFields.length, 0);
    assert.equal(result.schemeVersion, 2);
    assert.equal(result.ruleVersion, 3);
});

test("Mandatory condition failed -> Not Eligible", () => {
    const profile = buildNormalizedEligibilityProfile({
        target: { state: "Maharashtra", businessType: "Manufacturing" },
        overrides: { age: 52, annualFamilyIncome: 250000 }
    });
    const result = evaluateDeterministicEligibility({ scheme: baseScheme, profile });
    assert.equal(result.status, ELIGIBILITY_STATUSES.NOT_ELIGIBLE);
    assert.ok(result.unmetConditions.some((c) => c.field === "age"));
});

test("Missing mandatory user information -> More Information Required", () => {
    const profile = buildNormalizedEligibilityProfile({
        target: { state: "Maharashtra" },
        overrides: {}
    });
    const result = evaluateDeterministicEligibility({ scheme: baseScheme, profile });
    assert.equal(result.status, ELIGIBILITY_STATUSES.MORE_INFO_REQUIRED);
    assert.ok(result.missingFields.includes("age"));
    assert.ok(result.missingFields.includes("annualFamilyIncome"));
});

test("Optional condition failing does not disqualify applicant", () => {
    const profile = buildNormalizedEligibilityProfile({
        target: { state: "Gujarat" },
        overrides: { age: 30, annualFamilyIncome: 300000, locationType: "Urban" }
    });
    const result = evaluateDeterministicEligibility({ scheme: baseScheme, profile });
    assert.equal(result.status, ELIGIBILITY_STATUSES.POTENTIALLY_ELIGIBLE);
    assert.ok(result.unmetConditions.some((c) => c.field === "locationType" && !c.isMandatory));
});

test("Alternative (OR) condition group passes if any condition in group matches", () => {
    const schemeWithOr = {
        ...baseScheme,
        conditions: [
            {
                field: "socialCategory",
                operator: "IN",
                valueJson: ["SC", "ST"],
                isMandatory: true,
                alternativeGroup: "special_priority",
                label: "Applicant belongs to SC/ST"
            },
            {
                field: "gender",
                operator: "EQ",
                valueJson: "Female",
                isMandatory: true,
                alternativeGroup: "special_priority",
                label: "Applicant is a woman entrepreneur"
            }
        ]
    };
    const profile = { socialCategory: "General", gender: "Female" };
    const result = evaluateDeterministicEligibility({ scheme: schemeWithOr, profile });
    assert.equal(result.status, ELIGIBILITY_STATUSES.POTENTIALLY_ELIGIBLE);
});

test("Expired or inactive scheme -> Scheme Expired or Inactive", () => {
    const expiredScheme = {
        ...baseScheme,
        validUntil: "2020-01-01T00:00:00.000Z"
    };
    const result = evaluateDeterministicEligibility({
        scheme: expiredScheme,
        profile: { age: 25 },
        now: new Date("2026-12-29T00:00:00.000Z")
    });
    assert.equal(result.status, ELIGIBILITY_STATUSES.EXPIRED_OR_INACTIVE);
});

test("Unverified Draft scheme -> Scheme Information Unverified", () => {
    const draftScheme = {
        ...baseScheme,
        status: "Draft"
    };
    const result = evaluateDeterministicEligibility({ scheme: draftScheme, profile: { age: 25 } });
    assert.equal(result.status, ELIGIBILITY_STATUSES.UNVERIFIED);
});
