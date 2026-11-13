import { lazy } from 'react';

export const RoomSecondaryPlaqueLazy = lazy(() => import('./RoomSecondaryPlaque.tsx'));

let preloaded = false;

/**
 * Precarga diferida tras el primer paint para tener el chunk listo antes de entrar a Estancias II-IV.
 */
export function preloadSecondaryPlaque(): void {
  if (preloaded) return;
  preloaded = true;
  void import('./RoomSecondaryPlaque.tsx');
}
