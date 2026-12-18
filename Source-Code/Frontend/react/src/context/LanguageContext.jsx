import { useEffect, useState } from 'react';
import { translations } from '../data/translations';
import { LanguageContext } from './contexts';

/**
 * Provides global language state for the Navbar globe switcher (EN / HI / GU).
 */
export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('vm_language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('vm_language', language);
    document.documentElement.lang = language;
  }, [language]);

  const t = translations[language] || translations.en;

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}
