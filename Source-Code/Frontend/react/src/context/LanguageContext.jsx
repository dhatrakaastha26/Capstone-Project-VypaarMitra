import { useCallback, useEffect, useState } from 'react';
import { translations } from '../data/translations';
import { toApiLanguage, toLangCode } from '../utils/languages';
import { LanguageContext } from './contexts';

/**
 * Unified 6-language provider (en, mr, hi, gu, ta, te) shared across
 * Public Website, Customer Dashboard, and Admin Dashboard.
 */
export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      return toLangCode(localStorage.getItem('vm_language') || 'en');
    } catch {
      return 'en';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('vm_language', language);
    } catch {
      // ignore storage errors
    }
    document.documentElement.lang = language;
  }, [language]);

  // Sync language when backend profile hydrates after login / refresh
  useEffect(() => {
    const onSync = (event) => {
      const code = toLangCode(event?.detail?.code);
      setLanguageState((prev) => (prev === code ? prev : code));
    };
    window.addEventListener('vm:sync-language', onSync);
    return () => window.removeEventListener('vm:sync-language', onSync);
  }, []);

  const setLanguage = useCallback((nextCodeOrName) => {
    const code = toLangCode(nextCodeOrName);
    setLanguageState(code);
  }, []);

  const t = translations[language] || translations.en;
  const apiLanguage = toApiLanguage(language);

  return (
    <LanguageContext.Provider value={{ language, apiLanguage, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
