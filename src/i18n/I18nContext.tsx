import { useEffect, useState, type ReactNode } from 'react';
import type { Language } from '../types/orchestrator';
import { translations } from './translations';
import { I18nContext } from './useI18n';

const LANG_STORAGE_KEY = 'ai-orc-lang-v1';

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'en' ? 'en' : 'tr';
  });

  useEffect(() => {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = (next: Language) => setLangState(next);
  const toggleLang = () => setLangState((prev) => (prev === 'tr' ? 'en' : 'tr'));
  const t = (key: string) => translations[lang][key] ?? translations.en[key] ?? key;

  return (
    <I18nContext.Provider value={{ lang, setLang, toggleLang, t }}>{children}</I18nContext.Provider>
  );
}
