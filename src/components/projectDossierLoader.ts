import { lazy } from 'react';

export const ProjectDossierLazy = lazy(() => import('./ProjectDossier.tsx'));

let dossierPreloaded = false;

/**
 * Precarga diferida de <ProjectDossier /> y del registro Zod al entrar en Estancia II
 * o al invocar #obra/<slug>, manteniendo <= 75 KB gzip en el arranque inicial.
 */
export function preloadProjectDossier(): void {
  if (dossierPreloaded) return;
  dossierPreloaded = true;
  void import('./ProjectDossier.tsx');
}
