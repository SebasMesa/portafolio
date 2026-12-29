import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './styles/reset.css';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/global.css';
import { App } from './App.tsx';
import { ES_DICTIONARY } from './i18n/es.ts';
import { loadDictionary, resolveInitialLocale } from './i18n/loadDictionary.ts';

async function mountApp(): Promise<void> {
  const rootEl = document.getElementById('root');
  if (rootEl === null) {
    throw new Error('Root mount element #root was not found.');
  }

  const hasPrerenderedHtml = rootEl.firstElementChild !== null;
  if (hasPrerenderedHtml) {
    // Hidratación 1:1 con el HTML pre-renderizado en español (cero avisos de hidratación).
    // Si el visitante pidió ?lang=en o tenía EN guardado, I18nProvider cambia el idioma tras hidratar.
    hydrateRoot(
      rootEl,
      <StrictMode>
        <App initialLocale="es" initialDict={ES_DICTIONARY} />
      </StrictMode>,
    );
    return;
  }

  const locale = resolveInitialLocale();
  const dict = locale === 'en' ? await loadDictionary('en') : ES_DICTIONARY;

  createRoot(rootEl).render(
    <StrictMode>
      <App initialLocale={locale} initialDict={dict} />
    </StrictMode>,
  );
}

void mountApp();
