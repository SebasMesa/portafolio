import { z } from 'zod';
import { LocalizedTextSchema } from './projects.schema.ts';

export const CraftTechItemSchema = z.union([z.string().min(1), LocalizedTextSchema]);

/**
 * Cada fila tiene dos registros:
 * - "Por fuera": título y explicación en palabras de cualquier dueño de negocio.
 * - "Por dentro": nombre técnico y tecnologías, en monoespaciada.
 */
export const CraftBandSchema = z
  .object({
    id: z.string().min(1),
    title: LocalizedTextSchema,
    plain: LocalizedTextSchema,
    technicalTitle: LocalizedTextSchema,
    technical: LocalizedTextSchema,
    technologies: z.array(CraftTechItemSchema).min(1),
  })
  .strict();

export type CraftBand = z.output<typeof CraftBandSchema>;
