import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App.tsx';
import { ES_DICTIONARY } from './i18n/es.ts';

export function render(): string {
  return renderToString(
    <StrictMode>
      <App initialLocale="es" initialDict={ES_DICTIONARY} />
    </StrictMode>,
  );
}
