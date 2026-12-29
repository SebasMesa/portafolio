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
  portfolioRepoUrl: 'https://github.com/SebasMesa/portafolio',
  /** Número en formato internacional sin '+' ni espacios (ej. 573001234567). Vacío = no se muestra. */
  whatsappNumber: '573127490977' as string,
} as const;

const RAW_ABOUT_FACTS: readonly AboutFact[] = [
  {
    key: 'practice',
    label: { es: 'Enfoque', en: 'Focus' },
    value: { es: 'Sitios web, sistemas y automatización', en: 'Websites, systems & automation' },
  },
  {
    key: 'location',
    label: { es: 'Ubicación', en: 'Location' },
    value: { es: 'Medellín, Colombia', en: 'Medellín, Colombia' },
  },
  {
    key: 'availability',
    label: { es: 'Disponibilidad', en: 'Availability' },
    value: { es: 'Freelance / Proyectos nuevos', en: 'Freelance / New projects' },
  },
];

const RAW_ABOUT_BLOCKS: readonly AboutBlock[] = [
  {
    id: 'solid-inside-polished-outside',
    kind: 'essay',
    heading: {
      es: 'Sólido por dentro, cuidado por fuera.',
      en: 'Solid on the inside, polished on the outside.',
    },
    body: {
      es: 'Soy Sebastian, desarrollador en Medellín. Aprendí construyendo y hoy estudio Ingeniería de Sistemas. Me importa que lo que no se ve esté tan bien hecho como lo que se ve: datos ordenados, reglas claras y pantallas que cualquiera entiende.',
      en: 'I am Sebastian, a developer based in Medellín. I learned by building and I am currently studying Systems Engineering. I care that what is under the hood is built with the same care as what people see: clean data, clear rules, and screens anyone can understand.',
    },
  },
];

const SHOULD_VALIDATE = import.meta.env.DEV || import.meta.env.SSR || import.meta.env.MODE === 'test';

export const ABOUT_FACTS: readonly AboutFact[] = SHOULD_VALIDATE
  ? RAW_ABOUT_FACTS.map((fact) => AboutFactSchema.parse(fact))
  : RAW_ABOUT_FACTS;

export const ABOUT_BLOCKS: readonly AboutBlock[] = SHOULD_VALIDATE
  ? RAW_ABOUT_BLOCKS.map((block) => AboutBlockSchema.parse(block))
  : RAW_ABOUT_BLOCKS;
