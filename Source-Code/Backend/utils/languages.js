export const SUPPORTED_LANGUAGES = [
    "English",
    "Marathi",
    "Hindi",
    "Gujarati",
    "Tamil",
    "Telugu"
];

export const LANGUAGE_SCRIPTS = {
    English: "English (Latin script)",
    Marathi: "Marathi (Devanagari script)",
    Hindi: "Hindi (Devanagari script)",
    Gujarati: "Gujarati (Gujarati script)",
    Tamil: "Tamil (Tamil script)",
    Telugu: "Telugu (Telugu script)"
};

const LANGUAGE_MAP = Object.fromEntries(
    SUPPORTED_LANGUAGES.map((lang) => [lang.toLowerCase(), lang])
);

export const normalizeLanguage = (value) => {
    if (typeof value !== "string") return null;
    return LANGUAGE_MAP[value.trim().toLowerCase()] || null;
};

export const validateLanguage = (
    value,
    { required = false, defaultValue = "English" } = {}
) => {
    if (value === undefined) {
        if (required) {
            return {
                error: `Language is required. Supported languages are: ${SUPPORTED_LANGUAGES.join(", ")}.`
            };
        }
        return { value: defaultValue };
    }

    const normalized = normalizeLanguage(value);
    if (!normalized) {
        return {
            error: `Unsupported language. Supported languages are: ${SUPPORTED_LANGUAGES.join(", ")}.`
        };
    }

    return { value: normalized };
};
