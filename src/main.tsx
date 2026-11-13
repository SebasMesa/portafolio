import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { bootstrapTheme } from './config/bootstrapTheme.ts';
import './styles/reset.css';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/global.css';
import { ES_DICTIONARY } from './i18n/es.ts';
import { loadDictionary, resolveInitialLocale } from './i18n/loadDictionary.ts';
import { I18nProvider } from './i18n/I18nProvider.tsx';
import type { Dictionary, Locale } from './i18n/types.ts';
import { App } from './App.tsx';

bootstrapTheme();

const rootContainer = document.getElementById('root');
if (!rootContainer) {
  throw new Error('Missing #root container element');
}

const root = createRoot(rootContainer);

function renderApp(locale: Locale, dict: Dictionary): void {
  root.render(
    <StrictMode>
      <I18nProvider initialLocale={locale} initialDict={dict}>
        <App />
      </I18nProvider>
    </StrictMode>,
  );
}

const initialLocale = resolveInitialLocale();
if (initialLocale === 'en') {
  void loadDictionary('en').then((dict) => {
    renderApp('en', dict);
  });
} else {
  // Arranque sincrono sin carga de en.ts en el camino critico por defecto
  renderApp('es', ES_DICTIONARY);
}
