import { z } from 'zod';
import { LocalizedTextSchema } from './projects.schema.ts';

export const ServiceRowSchema = z
  .object({
    id: z.string().min(1),
    index: z.string().min(2),
    title: LocalizedTextSchema,
    outside: LocalizedTextSchema,
    inside: LocalizedTextSchema,
  })
  .strict();

export type ServiceRow = z.output<typeof ServiceRowSchema>;

export const ProcessStepSchema = z
  .object({
    id: z.string().min(1),
    index: z.string().min(2),
    lead: LocalizedTextSchema,
    detail: LocalizedTextSchema,
  })
  .strict();

export type ProcessStep = z.output<typeof ProcessStepSchema>;
