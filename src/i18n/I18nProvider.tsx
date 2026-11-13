import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { I18nContext, type I18nContextValue } from './i18nContext.ts';
import type { Dictionary, Locale } from './types.ts';
import { loadDictionary, persistLocale } from './loadDictionary.ts';

interface I18nProviderProps {
  readonly initialLocale: Locale;
  readonly initialDict: Dictionary;
  readonly children: ReactNode;
}

export function I18nProvider({
  initialLocale,
  initialDict,
  children,
}: I18nProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [dict, setDict] = useState<Dictionary>(initialDict);
  const [announcement, setAnnouncement] = useState<string>('');

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = dict.htmlTitle;
    persistLocale(locale);
  }, [dict.htmlTitle, locale]);

  const setLocale = useCallback((next: Locale) => {
    void loadDictionary(next).then((nextDict) => {
      setDict(nextDict);
      setLocaleState((prev) => {
        if (prev !== next) {
          setAnnouncement(nextDict.header.languageChangedTo);
        }
        return next;
      });
    });
  }, []);

  const contextValue = useMemo<I18nContextValue>(
    () => ({
      locale,
      dict,
      setLocale,
    }),
    [dict, locale, setLocale],
  );

  return (
    <I18nContext.Provider value={contextValue}>
      {children}
      <div aria-live="polite" aria-atomic="true" className="sr-only" data-testid="i18n-announcer">
        {announcement}
      </div>
    </I18nContext.Provider>
  );
}
