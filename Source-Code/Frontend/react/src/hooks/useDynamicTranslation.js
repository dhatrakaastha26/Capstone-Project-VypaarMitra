import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getCachedTranslation, translateDynamicBatch } from '../services/translationCache';
import { toApiLanguage } from '../utils/languages';

/**
 * Translates dynamic display strings (idea titles/descriptions, evaluations, schemes,
 * notifications, market notes) into the currently selected language using a batched,
 * cached backend translation call.
 *
 * - Never overwrites original database content.
 * - Switching back to English immediately returns exact originals (0 requests).
 * - Never fires repeated requests for already-cached strings.
 * - Exposes `unavailable: true` honestly if translation service fails.
 */
export function useDynamicTranslation(texts, language) {
  const apiLang = toApiLanguage(language);
  const [map, setMap] = useState({});
  const [unavailable, setUnavailable] = useState(false);
  const [loading, setLoading] = useState(false);
  const requestedSigRef = useRef('');

  const stableTexts = useMemo(() => {
    const out = [];
    const seen = new Set();
    for (const t of texts || []) {
      if (typeof t === 'string') {
        const trimmed = t.trim();
        if (trimmed && !seen.has(trimmed)) {
          seen.add(trimmed);
          out.push(trimmed);
        }
      }
    }
    return out;
  }, [texts]);

  const signature = useMemo(() => `${apiLang}::${stableTexts.join('\u0001')}`, [apiLang, stableTexts]);

  useEffect(() => {
    if (apiLang === 'English' || stableTexts.length === 0) {
      setUnavailable(false);
      setLoading(false);
      requestedSigRef.current = signature;
      return;
    }

    if (requestedSigRef.current === signature) {
      return;
    }

    // Check if every text is already cached synchronously
    const cachedMap = {};
    let hasMissing = false;
    for (const item of stableTexts) {
      const hit = getCachedTranslation(apiLang, item);
      if (hit !== undefined) {
        cachedMap[item] = hit;
      } else {
        hasMissing = true;
      }
    }

    if (!hasMissing) {
      requestedSigRef.current = signature;
      setMap((prev) => ({ ...prev, ...cachedMap }));
      setUnavailable(false);
      setLoading(false);
      return;
    }

    let cancelled = false;
    requestedSigRef.current = signature;
    setLoading(true);
    setUnavailable(false);

    translateDynamicBatch(stableTexts, apiLang)
      .then((res) => {
        if (cancelled) return;
        setMap((prev) => ({ ...prev, ...res.map }));
        setUnavailable(Boolean(res.unavailable));
      })
      .catch(() => {
        if (!cancelled) setUnavailable(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [apiLang, stableTexts, signature]);

  const tr = useCallback(
    (text) => {
      if (typeof text !== 'string' || !text.trim()) return text;
      if (apiLang === 'English') return text;
      const trimmed = text.trim();
      if (map[trimmed]) return map[trimmed];
      const hit = getCachedTranslation(apiLang, trimmed);
      return hit !== undefined ? hit : text;
    },
    [apiLang, map]
  );

  return { tr, unavailable, loading };
}
