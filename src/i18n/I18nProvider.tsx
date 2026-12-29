import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { I18nContext, type I18nContextValue } from './i18nContext.ts';
import type { Dictionary, Locale } from './types.ts';
import { loadDictionary, persistLocale, resolveInitialLocale } from './loadDictionary.ts';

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
  const hydratedRef = useRef<boolean>(false);

  // Sincroniza ?lang=en o idioma guardado en cliente tras hidratar SSR sin desajustes
  useEffect(() => {
    if (hydratedRef.current) return;
    hydratedRef.current = true;
    const desired = resolveInitialLocale();
    if (desired !== initialLocale) {
      void loadDictionary(desired).then((nextDict) => {
        setDict(nextDict);
        setLocaleState(desired);
      });
    }
  }, [initialLocale]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = dict.htmlTitle;
    if (hydratedRef.current) {
      persistLocale(locale);
    }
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
