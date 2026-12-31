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
    value: { es: 'Páginas web, sistemas y automatizaciones', en: 'Websites, systems and automations' },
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
    id: 'who',
    kind: 'essay',
    heading: {
      es: 'Sólido por dentro, cuidado por fuera.',
      en: 'Solid inside, polished outside.',
    },
    body: {
      es: 'Soy Sebastian, desarrollador en Medellín. Aprendí construyendo y hoy estudio Ingeniería de Sistemas. Me importa que lo que no se ve esté tan bien hecho como lo que se ve: datos ordenados, cuentas que cuadran y pantallas que cualquiera entiende a la primera.',
      en: 'I’m Sebastian, a developer in Medellín. I learned by building things, and today I study Systems Engineering. I care that what you can’t see is as well made as what you can: tidy data, numbers that add up and screens anyone understands at first glance.',
    },
  },
  {
    id: 'how',
    kind: 'principles',
    heading: {
      es: 'Cómo trabajo contigo.',
      en: 'How I work with you.',
    },
    body: {
      es: 'Te hablo sin tecnicismos, te muestro avances que puedes probar desde tu celular y no doy nada por terminado hasta que funciona bien en cualquier pantalla.',
      en: 'I explain things without jargon, show you progress you can try on your phone and don’t call anything finished until it works well on every screen.',
    },
  },
];

export const ABOUT_FACTS: readonly AboutFact[] = RAW_ABOUT_FACTS.map((fact) =>
  AboutFactSchema.parse(fact),
);

export const ABOUT_BLOCKS: readonly AboutBlock[] = RAW_ABOUT_BLOCKS.map((block) =>
  AboutBlockSchema.parse(block),
);
