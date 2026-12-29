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
