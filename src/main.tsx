import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { bootstrapTheme } from './config/bootstrapTheme.ts';
import './styles/reset.css';
import './styles/fonts.css';
import './styles/tokens.css';
import './styles/global.css';
import { App } from './App.tsx';

bootstrapTheme();

const rootContainer = document.getElementById('root');
if (!rootContainer) {
  throw new Error('Missing #root container element');
}

createRoot(rootContainer).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
