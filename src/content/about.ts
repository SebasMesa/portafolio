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
  /** Número en formato internacional sin '+' ni espacios (ej. 573001234567). Vacío = no se muestra. */
  whatsappNumber: '573127490977' as string,
} as const;

const RAW_ABOUT_FACTS: readonly AboutFact[] = [
  {
    key: 'practice',
    label: { es: 'Rol', en: 'Role' }, // COPY-GEN
    value: { es: 'Desarrollo web y automatización', en: 'Web development & automation' },
  },
  {
    key: 'location',
    label: { es: 'Ubicación', en: 'Location' }, // COPY-GEN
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
      es: 'Arquitectura sólida por dentro, detalle visual por fuera.',
      en: 'Solid architecture underneath, visual care on top.',
    }, // COPY-GEN
    body: {
      es: 'Me gusta construir aplicaciones completas donde tanto el modelo de datos como la interfaz respondan bien: código limpio en el backend, buena tipografía, animaciones con propósito y rendimiento real en cualquier dispositivo.',
      en: 'I enjoy building end-to-end applications where both the data layer and the interface feel right: clean backend architecture, sharp typography, purposeful motion, and real performance across devices.',
    }, // COPY-GEN
  },
  {
    id: 'execution-standard',
    kind: 'principles',
    heading: {
      es: 'Código claro, medidas reales y enfoque práctico.',
      en: 'Clear code, real measurements, practical mindset.',
    }, // COPY-GEN
    body: {
      es: 'Cada decisión, desde una política RLS en PostgreSQL hasta un shader o una transición CSS, busca que el producto sea rápido, accesible y fácil de mantener para quien venga después.',
      en: 'Every engineering choice, from a PostgreSQL RLS policy to a shader or CSS transition, aims to keep the product fast, accessible, and easy for any engineer to maintain.',
    }, // COPY-GEN
  },
];

export const ABOUT_FACTS: readonly AboutFact[] = RAW_ABOUT_FACTS.map((fact) =>
  AboutFactSchema.parse(fact),
);

export const ABOUT_BLOCKS: readonly AboutBlock[] = RAW_ABOUT_BLOCKS.map((block) =>
  AboutBlockSchema.parse(block),
);
