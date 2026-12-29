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

/**
 * Recorrido académico verificado de Sebastian Mesa.
 * Nombre oficial de la institución universitaria confirmado por el autor:
 * Fundación de Educación Superior San José (sin traducir en inglés).
 */
const RAW_EDUCATION_MILESTONES: readonly EducationMilestone[] = [
  {
    id: 'systems-engineering-san-jose',
    index: '01',
    yearDisplay: '2025',
    period: {
      es: '2025 · Actualidad',
      en: '2025 · Present',
    },
    status: 'in-progress',
    statusLabel: {
      es: 'En curso',
      en: 'In progress',
    },
    title: {
      es: 'Ingeniería de Sistemas',
      en: 'Systems Engineering',
    },
    institution: {
      es: 'Fundación de Educación Superior San José',
      en: 'Fundación de Educación Superior San José',
    },
    stageLabel: {
      es: 'Pregrado universitario',
      en: 'Undergraduate degree',
    },
    summary: {
      es: 'Formación universitaria en curso, iniciada en 2025, enfocada en fundamentos de ingeniería, diseño de software y arquitectura de sistemas.',
      en: 'Ongoing university degree started in 2025, focused on engineering fundamentals, software design, and systems architecture.',
    },
  },
  {
    id: 'software-technician-pascual-bravo',
    index: '02',
    yearDisplay: '2024',
    period: {
      es: 'Media técnica · 2024',
      en: 'Technical track · 2024',
    },
    status: 'completed',
    statusLabel: {
      es: 'Graduado',
      en: 'Completed',
    },
    title: {
      es: 'Técnico de Software',
      en: 'Software Technician',
    },
    institution: {
      es: 'Pascual Bravo · Colegio Gilberto Alzate Avendaño',
      en: 'Pascual Bravo · Gilberto Alzate Avendaño School',
    },
    stageLabel: {
      es: 'Media técnica en secundaria',
      en: 'High school technical track',
    },
    summary: {
      es: 'Programa de media técnica cursado durante la secundaria en articulación con Pascual Bravo, construyendo mis bases formales en programación.',
      en: 'Technical software program completed during secondary school in partnership with Pascual Bravo, establishing my formal foundation in programming.',
    },
  },
];

const SHOULD_VALIDATE = import.meta.env.DEV || import.meta.env.SSR || import.meta.env.MODE === 'test';

export const EDUCATION_MILESTONES: readonly EducationMilestone[] = SHOULD_VALIDATE
  ? RAW_EDUCATION_MILESTONES.map((milestone) => EducationMilestoneSchema.parse(milestone))
  : RAW_EDUCATION_MILESTONES;
