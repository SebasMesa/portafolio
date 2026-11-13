import type { Dictionary, Locale } from './types.ts';
import { ES_DICTIONARY } from './es.ts';

const STORAGE_KEY = 'portfolio-art:lang';

function isLocale(value: string | null): value is Locale {
  return value === 'es' || value === 'en';
}

export function resolveInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'es';
  const queryLang = new URLSearchParams(window.location.search).get('lang');
  if (isLocale(queryLang)) return queryLang;
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    // storage restringido en contexto privado
  }
  return 'es';
}

export function persistLocale(locale: Locale): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // ignore
  }
}

export async function loadDictionary(locale: Locale): Promise<Dictionary> {
  if (locale === 'en') {
    const mod = await import('./en.ts');
    return mod.EN_DICTIONARY;
  }
  return ES_DICTIONARY;
}
