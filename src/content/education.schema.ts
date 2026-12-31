import { z } from 'zod';
import { LocalizedTextSchema } from './projects.schema.ts';

export const EducationStatusSchema = z.enum(['in-progress', 'completed']);

export const EducationMilestoneSchema = z
  .object({
    id: z.string().min(1),
    index: z.string().min(2),
    yearDisplay: z.string().regex(/^\d{4}$/),
    period: LocalizedTextSchema,
    status: EducationStatusSchema,
    statusLabel: LocalizedTextSchema,
    title: LocalizedTextSchema,
    institution: LocalizedTextSchema,
    stageLabel: LocalizedTextSchema,
    summary: LocalizedTextSchema,
  })
  .strict();

export type EducationMilestone = z.output<typeof EducationMilestoneSchema>;
