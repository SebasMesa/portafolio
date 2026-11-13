import type { Locale } from '../i18n/types.ts';

export type BayLocalizedText = Readonly<Record<Locale, string>>;

export interface BayArchitecturalPlaqueSpec {
  readonly kicker: BayLocalizedText;
  readonly headline: string;
  readonly subline: BayLocalizedText;
  readonly modulesLine: string;
  readonly footerLine: string;
  readonly noteLine: BayLocalizedText;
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
      kicker: {
        es: '01 · PABELLÓN PRINCIPAL · ESTANCIA II',
        en: '01 · MAIN PAVILION · ROOM II',
      },
      headline: 'Campus',
      subline: {
        es: 'Plataforma Educativa & Arquitectura Web · Grados 10° y 11°',
        en: 'Educational Platform & Web Architecture · Grades 10th & 11th',
      },
      modulesLine: 'Monorepo pnpm  ·  apps/web  ·  packages/ui  ·  packages/db',
      footerLine: 'Next.js 16 · React 19 · TypeScript · Base UI · OKLCH · Supabase RLS · Vitest',
      noteLine: {
        es: 'Expediente técnico · #obra/campus',
        en: 'Technical dossier · #obra/campus',
      },
    },
  },
  bonco: {
    imageSrc: '/media/works/bonco-hero.webp',
    imageWidth: 1560,
    imageHeight: 638,
  },
};
