import { AboutBlockSchema, AboutFactSchema } from './about.schema.ts';
import { ABOUT_BLOCKS, ABOUT_FACTS } from './about.ts';
import { CraftBandSchema } from './craft.schema.ts';
import { CRAFT_BANDS } from './craft.ts';
import { EducationMilestoneSchema } from './education.schema.ts';
import { EDUCATION_MILESTONES } from './education.ts';
import { parseProjectsCatalog } from './projects.schema.ts';
import { PROJECTS } from './projects.ts';
import { parseSectionsMeta } from '../sections/registry.schema.ts';
import { SECTIONS_META } from '../sections/sectionsMeta.ts';

/**
 * Valida todo el contenido con Zod. Corre en las pruebas y al generar el HTML:
 * si algo está mal escrito, la compilación falla y no se publica.
 * El navegador no descarga Zod.
 */
export function validateAllContent(): void {
  parseProjectsCatalog(PROJECTS);
  parseSectionsMeta(SECTIONS_META);
  for (const band of CRAFT_BANDS) CraftBandSchema.parse(band);
  for (const milestone of EDUCATION_MILESTONES) EducationMilestoneSchema.parse(milestone);
  for (const fact of ABOUT_FACTS) AboutFactSchema.parse(fact);
  for (const block of ABOUT_BLOCKS) AboutBlockSchema.parse(block);
}
