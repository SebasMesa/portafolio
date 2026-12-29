import { z } from 'zod';
import { LocalizedTextSchema } from './projects.schema.ts';

export const CraftTechItemSchema = z.union([z.string().min(1), LocalizedTextSchema]);

export const CraftBandSchema = z
  .object({
    id: z.string().min(1),
    index: z.string().min(2),
    title: LocalizedTextSchema,
    description: LocalizedTextSchema,
    technologies: z.array(CraftTechItemSchema).min(1),
  })
  .strict();

export type CraftBand = z.output<typeof CraftBandSchema>;
