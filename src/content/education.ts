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
 * Hechos estrictamente confirmados por el autor (cero datos o métricas inventadas).
 */
const RAW_EDUCATION_MILESTONES: readonly EducationMilestone[] = [
  {
    id: 'software-engineering-san-jose',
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
    }, // COPY-GEN
    title: {
      es: 'Ingeniería de Software',
      en: 'Software Engineering',
    },
    institution: {
      es: 'Universidad San José',
      en: 'Universidad San José',
    },
    stageLabel: {
      es: 'Pregrado universitario',
      en: 'Undergraduate degree',
    }, // COPY-GEN
    summary: {
      es: 'Formación universitaria en curso, iniciada en 2025, enfocada en fundamentos de ingeniería, diseño de software y arquitectura de sistemas.',
      en: 'Ongoing university degree started in 2025, focused on software engineering fundamentals, software design, and systems architecture.',
    }, // COPY-GEN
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
    }, // COPY-GEN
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
    }, // COPY-GEN
    summary: {
      es: 'Programa de media técnica cursado durante la secundaria en articulación con Pascual Bravo, construyendo mis bases formales en programación.',
      en: 'Technical software program completed during secondary school in partnership with Pascual Bravo, establishing my formal foundation in programming.',
    }, // COPY-GEN
  },
  {
    id: 'primary-secondary-gilberto-alzate',
    index: '03',
    yearDisplay: '2024',
    period: {
      es: 'Primaria y Secundaria · 2024',
      en: 'Primary & Secondary · 2024',
    },
    status: 'completed',
    statusLabel: {
      es: 'Graduado',
      en: 'Graduated',
    }, // COPY-GEN
    title: {
      es: 'Primaria y Secundaria',
      en: 'Primary & Secondary School',
    },
    institution: {
      es: 'Colegio Gilberto Alzate Avendaño',
      en: 'Gilberto Alzate Avendaño School',
    },
    stageLabel: {
      es: 'Formación escolar completa',
      en: 'Complete K-12 schooling',
    }, // COPY-GEN
    summary: {
      es: 'Recorrido escolar completo desde primaria hasta bachillerato en la misma institución, culminado con mi graduación en 2024.',
      en: 'Complete schooling from primary through secondary graduation in 2024 at the same institution.',
    }, // COPY-GEN
  },
];

export const EDUCATION_MILESTONES: readonly EducationMilestone[] = RAW_EDUCATION_MILESTONES.map(
  (milestone) => EducationMilestoneSchema.parse(milestone),
);
