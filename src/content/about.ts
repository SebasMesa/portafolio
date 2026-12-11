import { z } from 'zod';
import { LocalizedTextSchema } from './projects.schema.ts';

export const AboutFactSchema = z
  .object({
    key: z.string().min(1),
    label: LocalizedTextSchema,
    value: LocalizedTextSchema,
  })
  .strict();

export const AboutBlockSchema = z
  .object({
    id: z.string().min(1),
    kind: z.enum(['essay', 'principles', 'slot']),
    heading: LocalizedTextSchema,
    body: LocalizedTextSchema,
  })
  .strict();

export type AboutFact = z.output<typeof AboutFactSchema>;
export type AboutBlock = z.output<typeof AboutBlockSchema>;

export const AUTHOR_PROFILE = {
  name: 'Sebastian Mesa',
  email: 'sebasmesadev@gmail.com',
  githubUrl: 'https://github.com/SebasMesa',
  githubHandle: '@SebasMesa',
  instagramUrl: 'https://instagram.com/lefiamma',
  instagramHandle: '@lefiamma',
} as const;

const RAW_ABOUT_FACTS: readonly AboutFact[] = [
  {
    key: 'practice',
    label: { es: 'Práctica', en: 'Practice' }, // COPY-GEN
    value: { es: 'Desarrollador Full Stack', en: 'Full Stack Developer' },
  },
  {
    key: 'location',
    label: { es: 'Base', en: 'Base' }, // COPY-GEN
    value: { es: 'Medellín, Colombia', en: 'Medellín, Colombia' },
  },
  {
    key: 'availability',
    label: { es: 'Disponibilidad', en: 'Availability' }, // COPY-GEN
    value: { es: 'Freelance / Full-time', en: 'Freelance / Full-time' },
  },
];

/**
 * Bloques modulares de la sección "Sobre Mí".
 * Para añadir nueva historia personal, notas o trayectoria en el futuro:
 * agrega un objeto aquí (sin inventar datos) o crea una nueva sección en `src/sections/registry.tsx`.
 */
const RAW_ABOUT_BLOCKS: readonly AboutBlock[] = [
  {
    id: 'craft-ethos',
    kind: 'essay',
    heading: {
      es: 'Entre la ingeniería de sistemas y la precisión visual.',
      en: 'Between systems engineering and visual precision.',
    }, // COPY-GEN
    body: {
      es: 'Trabajo entre la arquitectura de datos y el detalle perceptible de la interfaz: tipografía calibrada, movimiento con sentido físico y código estricto que responde bien incluso bajo hardware modesto.',
      en: 'I work across data architecture and the tactile edge of an interface: calibrated typography, motion grounded in physics, and strict code that stays responsive even on modest hardware.',
    }, // COPY-GEN
  },
  {
    id: 'execution-standard',
    kind: 'principles',
    heading: {
      es: 'Código legible, medidas reales y cero artificio.',
      en: 'Readable code, measured budgets, zero artifice.',
    }, // COPY-GEN
    body: {
      es: 'Cada decisión técnica —desde el modelado de esquemas hasta el último shader o transición— busca durabilidad, contraste accesible y claridad para quien usa el producto y para quien mantendrá el código.',
      en: 'Every engineering choice—from schema modeling down to the final shader or transition—aims for longevity, accessible contrast, and clarity for both end users and future maintainers.',
    }, // COPY-GEN
  },
];

export const ABOUT_FACTS: readonly AboutFact[] = RAW_ABOUT_FACTS.map((fact) =>
  AboutFactSchema.parse(fact),
);

export const ABOUT_BLOCKS: readonly AboutBlock[] = RAW_ABOUT_BLOCKS.map((block) =>
  AboutBlockSchema.parse(block),
);
