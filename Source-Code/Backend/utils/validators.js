const UUID_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NAME_REGEX = /^[a-zA-Z\s.'-]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^[0-9]{6}$/;

export const BUSINESS_TYPES = [
    "Retail",
    "Wholesale",
    "Manufacturing",
    "Service",
    "Other"
];

export const VERIFICATION_STATUSES = ["Pending", "Verified", "Rejected"];
export const TRANSACTION_TYPES = ["Income", "Expense"];
export const PAYMENT_METHODS_API = ["Cash", "UPI", "Bank Transfer", "Other"];
export const ONBOARDING_JOURNEYS = ["ExistingBusiness", "HasIdea", "NeedIdea"];
export const IDEA_STATUSES = [
    "Draft",
    "Saved",
    "Evaluated",
    "Refined",
    "ReadyToStart",
    "Converted",
    "Archived"
];
export const IDEA_SOURCES = ["Manual", "AIGenerated"];
export const ADVISOR_TYPES = [
    "BusinessAdvisor",
    "IdeaGenerator",
    "IdeaEvaluator",
    "MarketAnalyst"
];
export const MEMORY_CATEGORIES = [
    "UserProfile",
    "GoalsAndPlanning",
    "Conversation",
    "DecisionAndPreference",
    "ProgressAndTask",
    "BusinessContext"
];
export const MEMORY_CONFIDENCES = ["High", "Medium", "Low"];

export const validateAdvisorType = (value) => {
    if (typeof value !== "string" || !ADVISOR_TYPES.includes(value)) {
        return {
            error: `Invalid advisorType. Allowed values: ${ADVISOR_TYPES.join(", ")}.`
        };
    }
    return { value };
};

export const validateMemoryCategory = (value) => {
    if (typeof value !== "string" || !MEMORY_CATEGORIES.includes(value)) {
        return {
            error: `Invalid memory category. Allowed values: ${MEMORY_CATEGORIES.join(", ")}.`
        };
    }
    return { value };
};

export const validateMemoryConfidence = (value) => {
    if (typeof value !== "string" || !MEMORY_CONFIDENCES.includes(value)) {
        return {
            error: `Invalid confidence. Allowed values: ${MEMORY_CONFIDENCES.join(", ")}.`
        };
    }
    return { value };
};

export const validateOnboardingJourney = (value) => {
    if (typeof value !== "string" || !ONBOARDING_JOURNEYS.includes(value)) {
        return {
            error: `Invalid onboarding journey. Allowed values: ${ONBOARDING_JOURNEYS.join(", ")}.`
        };
    }
    return { value };
};

export const validateIdeaStatus = (value) => {
    if (typeof value !== "string" || !IDEA_STATUSES.includes(value)) {
        return {
            error: `Invalid idea status. Allowed values: ${IDEA_STATUSES.join(", ")}.`
        };
    }
    return { value };
};

export const validateOptionalBudget = (value) => {
    if (value === undefined) return { value: undefined };
    if (value === null || value === "") return { value: null };
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0) {
        return { error: "Estimated budget must be a valid non-negative number." };
    }
    if (num > 9999999999.99) {
        return { error: "Estimated budget exceeds the maximum allowed limit." };
    }
    const rounded = Math.round(num * 100) / 100;
    if (Math.abs(num - rounded) > 1e-9) {
        return { error: "Estimated budget can have at most 2 decimal places." };
    }
    return { value: rounded };
};

export const isValidUUID = (value) =>
    typeof value === "string" && UUID_REGEX.test(value.trim());

export const normalizeEmail = (value) =>
    typeof value === "string" ? value.trim().toLowerCase() : "";

export const validateName = (value) => {
    if (typeof value !== "string") {
        return { error: "Name must be a valid text value." };
    }
    const name = value.trim();
    if (name.length < 2) {
        return { error: "Name must contain at least 2 characters." };
    }
    if (name.length > 50) {
        return { error: "Name cannot exceed 50 characters." };
    }
    if (!NAME_REGEX.test(name)) {
        return {
            error: "Name can contain only letters, spaces and basic punctuation."
        };
    }
    return { value: name };
};

export const validateEmail = (value) => {
    if (typeof value !== "string") {
        return { error: "Email must be a valid text value." };
    }
    const email = normalizeEmail(value);
    if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) {
        return { error: "Please enter a valid email address." };
    }
    return { value: email };
};

export const validatePhone = (value, label = "Phone number") => {
    if (typeof value !== "string") {
        return { error: `Please enter a valid 10-digit Indian ${label.toLowerCase()}.` };
    }
    const phone = value.trim();
    if (!PHONE_REGEX.test(phone)) {
        return { error: "Please enter a valid 10-digit Indian mobile number." };
    }
    return { value: phone };
};

export const validatePassword = (value, label = "Password") => {
    if (typeof value !== "string") {
        return { error: `${label} must be a valid text value.` };
    }
    if (value.length < 8 || value.length > 128) {
        return { error: `${label} must contain between 8 and 128 characters.` };
    }
    return { value };
};

export const validateBusinessName = (value) => {
    if (typeof value !== "string") {
        return { error: "Business name is required." };
    }
    const businessName = value.trim();
    if (businessName.length < 6 || businessName.length > 100) {
        return { error: "Business name must contain between 6 and 100 characters." };
    }
    return { value: businessName };
};

export const validatePincode = (value) => {
    if (typeof value !== "string") {
        return { error: "Enter a valid 6-digit PIN code." };
    }
    const pincode = value.trim();
    if (!PINCODE_REGEX.test(pincode)) {
        return { error: "Enter a valid 6-digit PIN code." };
    }
    return { value: pincode };
};

export const validateRequiredText = (value, fieldLabel, maxLength = null) => {
    if (typeof value !== "string") {
        return { error: `${fieldLabel} is required.` };
    }
    const trimmed = value.trim();
    if (!trimmed) {
        return { error: `${fieldLabel} is required.` };
    }
    if (maxLength !== null && trimmed.length > maxLength) {
        return { error: `${fieldLabel} cannot exceed ${maxLength} characters.` };
    }
    return { value: trimmed };
};

export const validateOptionalText = (value, fieldLabel, maxLength) => {
    if (value === undefined) {
        return { value: undefined };
    }
    if (value === null) {
        return { value: null };
    }
    if (typeof value !== "string") {
        return { error: `${fieldLabel} must be a valid text value.` };
    }
    const trimmed = value.trim();
    if (trimmed.length > maxLength) {
        return { error: `${fieldLabel} cannot exceed ${maxLength} characters.` };
    }
    return { value: trimmed };
};

export const validateAmount = (value) => {
    if (value === null || value === undefined || value === "") {
        return { error: "Amount is required." };
    }
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0.01) {
        return { error: "Amount must be a valid number greater than zero." };
    }
    if (num > 9999999999.99) {
        return { error: "Amount exceeds the maximum allowed limit." };
    }
    const rounded = Math.round(num * 100) / 100;
    if (Math.abs(num - rounded) > 1e-9) {
        return { error: "Amount can have at most 2 decimal places." };
    }
    return { value: rounded };
};

export const validateNonNegativeAmount = (value, label = "Amount") => {
    if (value === null || value === undefined || value === "") {
        return { error: `${label} is required.` };
    }
    const num = Number(value);
    if (!Number.isFinite(num) || num < 0) {
        return { error: `${label} must be a valid non-negative number.` };
    }
    if (num > 9999999999.99) {
        return { error: `${label} exceeds the maximum allowed limit.` };
    }
    const rounded = Math.round(num * 100) / 100;
    if (Math.abs(num - rounded) > 1e-9) {
        return { error: `${label} can have at most 2 decimal places.` };
    }
    return { value: rounded };
};

export const parseTransactionDate = (value) => {
    if (value === undefined) {
        return { value: undefined };
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return { error: "Please provide a valid date." };
    }
    return { value: parsed };
};

export const validateStringArray = (value, fieldLabel) => {
    if (value === undefined) {
        return { value: undefined };
    }
    if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
        return { error: `${fieldLabel} must be an array of text values.` };
    }
    return { value: value.map((item) => item.trim()).filter(Boolean) };
};

export const parsePagination = (query = {}, { defaultLimit = 20, maxLimit = 100 } = {}) => {
    const hasPaginationParams =
        query.page !== undefined || query.limit !== undefined;

    if (!hasPaginationParams) {
        return {
            enabled: false,
            page: 1,
            limit: maxLimit,
            skip: 0,
            take: maxLimit
        };
    }

    const rawPage = query.page === undefined ? 1 : Number(query.page);
    const rawLimit = query.limit === undefined ? defaultLimit : Number(query.limit);

    if (!Number.isInteger(rawPage) || rawPage < 1) {
        return { error: "Page must be a positive integer." };
    }
    if (!Number.isInteger(rawLimit) || rawLimit < 1 || rawLimit > maxLimit) {
        return { error: `Limit must be an integer between 1 and ${maxLimit}.` };
    }

    return {
        enabled: true,
        page: rawPage,
        limit: rawLimit,
        skip: (rawPage - 1) * rawLimit,
        take: rawLimit
    };
};
