/**
 * Single source of truth for the six backend-supported languages.
 * Frontend codes: en | mr | hi | gu | ta | te
 * Backend enum values: English | Marathi | Hindi | Gujarati | Tamil | Telugu
 */
export const SUPPORTED_LANGUAGES = [
  { code: 'en', apiValue: 'English', label: 'English', nativeLabel: 'English', short: 'EN' },
  { code: 'mr', apiValue: 'Marathi', label: 'Marathi (मराठी)', nativeLabel: 'मराठी', short: 'MR' },
  { code: 'hi', apiValue: 'Hindi', label: 'Hindi (हिन्दी)', nativeLabel: 'हिन्दी', short: 'HI' },
  { code: 'gu', apiValue: 'Gujarati', label: 'Gujarati (ગુજરાતી)', nativeLabel: 'ગુજરાતી', short: 'GU' },
  { code: 'ta', apiValue: 'Tamil', label: 'Tamil (தமிழ்)', nativeLabel: 'தமிழ்', short: 'TA' },
  { code: 'te', apiValue: 'Telugu', label: 'Telugu (తెలుగు)', nativeLabel: 'తెలుగు', short: 'TE' },
];

export const CODE_TO_API_LANG = Object.fromEntries(
  SUPPORTED_LANGUAGES.map((l) => [l.code, l.apiValue])
);

export const API_TO_CODE_LANG = Object.fromEntries(
  SUPPORTED_LANGUAGES.map((l) => [l.apiValue.toLowerCase(), l.code])
);

export function toApiLanguage(codeOrName) {
  if (!codeOrName || typeof codeOrName !== 'string') return 'English';
  const trimmed = codeOrName.trim().toLowerCase();
  if (CODE_TO_API_LANG[trimmed]) return CODE_TO_API_LANG[trimmed];
  const matched = SUPPORTED_LANGUAGES.find((l) => l.apiValue.toLowerCase() === trimmed);
  return matched ? matched.apiValue : 'English';
}

export function toLangCode(codeOrName) {
  if (!codeOrName || typeof codeOrName !== 'string') return 'en';
  const trimmed = codeOrName.trim().toLowerCase();
  if (CODE_TO_API_LANG[trimmed]) return trimmed;
  return API_TO_CODE_LANG[trimmed] || 'en';
}
