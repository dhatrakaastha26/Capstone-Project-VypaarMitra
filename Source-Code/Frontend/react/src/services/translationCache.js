import { aiApi } from '../api/apiClient';
import { toApiLanguage } from '../utils/languages';

const STORAGE_PREFIX = 'vm_dyn_tr_v1:';
const memoryCache = new Map();

function makeKey(apiLang, text) {
  return `${apiLang}::${text}`;
}

function loadFromStorage(apiLang) {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${apiLang}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function saveToStorage(apiLang, entries) {
  try {
    const existing = loadFromStorage(apiLang);
    const merged = { ...existing, ...entries };
    // Keep storage bounded to ~300 entries per language
    const keys = Object.keys(merged);
    if (keys.length > 300) {
      for (const old of keys.slice(0, keys.length - 300)) {
        delete merged[old];
      }
    }
    localStorage.setItem(`${STORAGE_PREFIX}${apiLang}`, JSON.stringify(merged));
  } catch {
    // ignore quota errors
  }
}

export function getCachedTranslation(langCodeOrName, text) {
  if (!text || typeof text !== 'string') return text;
  const apiLang = toApiLanguage(langCodeOrName);
  if (apiLang === 'English') return text;
  const trimmed = text.trim();
  const key = makeKey(apiLang, trimmed);
  if (memoryCache.has(key)) return memoryCache.get(key);
  const stored = loadFromStorage(apiLang);
  if (stored[trimmed]) {
    memoryCache.set(key, stored[trimmed]);
    return stored[trimmed];
  }
  return undefined;
}

const SKIP_PATTERN = /^(https?:\/\/\S+|[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}|[\d\s₹$,.%+\-/():]+)$/i;

/**
 * Controlled batched dynamic content translation with in-memory + localStorage cache.
 * Never overwrites stored DB originals; returns { map, unavailable }.
 */
export async function translateDynamicBatch(texts, langCodeOrName) {
  const apiLang = toApiLanguage(langCodeOrName);
  const unique = Array.from(
    new Set(
      (texts || [])
        .filter((t) => typeof t === 'string' && t.trim().length > 0 && !SKIP_PATTERN.test(t.trim()))
        .map((t) => t.trim())
    )
  );

  const resultMap = {};
  if (apiLang === 'English' || unique.length === 0) {
    for (const s of unique) resultMap[s] = s;
    return { map: resultMap, unavailable: false };
  }

  const stored = loadFromStorage(apiLang);
  const missing = [];
  for (const s of unique) {
    const key = makeKey(apiLang, s);
    if (memoryCache.has(key)) {
      resultMap[s] = memoryCache.get(key);
    } else if (stored[s]) {
      memoryCache.set(key, stored[s]);
      resultMap[s] = stored[s];
    } else {
      missing.push(s);
    }
  }

  if (missing.length === 0) {
    return { map: resultMap, unavailable: false };
  }

  let unavailable = false;
  // Batch in chunks of 30 to respect backend limit of 40
  for (let i = 0; i < missing.length; i += 30) {
    const chunk = missing.slice(i, i + 30);
    try {
      const res = await aiApi.translate(chunk, apiLang);
      const translated = res?.translations || [];
      if (translated.length === chunk.length) {
        const toSave = {};
        chunk.forEach((orig, idx) => {
          const val = translated[idx];
          if (typeof val === 'string' && val.trim()) {
            memoryCache.set(makeKey(apiLang, orig), val);
            resultMap[orig] = val;
            toSave[orig] = val;
          }
        });
        saveToStorage(apiLang, toSave);
      } else {
        unavailable = true;
      }
    } catch {
      unavailable = true;
    }
  }

  return { map: resultMap, unavailable };
}
