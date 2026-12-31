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

  const locale = resolveInitialLocale();
  const dict = locale === 'en' ? await loadDictionary('en') : ES_DICTIONARY;

  const tree = (
    <StrictMode>
      <App initialLocale={locale} initialDict={dict} />
    </StrictMode>
  );

  // El HTML ya viene escrito en español: se hidrata. En inglés se dibuja de nuevo.
  if (rootEl.hasChildNodes() && locale === 'es') {
    hydrateRoot(rootEl, tree, {
      onRecoverableError: (error) => {
        console.warn('[hydration]', error);
      },
    });
  } else {
    rootEl.textContent = '';
    createRoot(rootEl).render(tree);
  }
}

void mountApp();
