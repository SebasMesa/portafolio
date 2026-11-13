export interface BayArchitecturalPlaqueSpec {
  readonly kicker: string;
  readonly headline: string;
  readonly subline: string;
  readonly modulesLine: string;
  readonly footerLine: string;
}

export interface BayMediaDescriptor {
  readonly imageSrc?: string;
  readonly imageWidth?: number;
  readonly imageHeight?: number;
  readonly plaque?: BayArchitecturalPlaqueSpec;
}

/**
 * Metadatos ligeros para los vanos 3D de Estancia II sin arrastrar Zod al grafo del canvas.
 * Sincronizado con `src/content/projects.ts` y verificado en `src/content/projects.test.ts`.
 */
export const BAY_MEDIA_CATALOG: Readonly<Record<string, BayMediaDescriptor>> = {
  campus: {
    plaque: {
      kicker: '01 · PABELLÓN PRINCIPAL · ESTANCIA II',
      headline: 'Campus',
      subline: 'Plataforma Educativa & Arquitectura Web · Grados 10° y 11°',
      modulesLine: 'Monorepo pnpm  ·  apps/web  ·  packages/ui  ·  packages/db',
      footerLine: 'Next.js 16 · React 19 · TypeScript · Base UI · OKLCH · Supabase RLS · Vitest',
    },
  },
  bonco: {
    imageSrc: '/media/works/bonco-hero.webp',
    imageWidth: 1560,
    imageHeight: 638,
  },
};
