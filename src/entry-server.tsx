import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { App } from './App.tsx';
import { ABOUT_BLOCKS, ABOUT_FACTS } from './content/about.ts';
import { AboutBlockSchema, AboutFactSchema } from './content/about.schema.ts';
import { CRAFT_BANDS } from './content/craft.ts';
import { CraftBandSchema } from './content/craft.schema.ts';
import { EDUCATION_MILESTONES } from './content/education.ts';
import { EducationMilestoneSchema } from './content/education.schema.ts';
import { PROJECTS } from './content/projects.ts';
import { parseProjectsCatalog } from './content/projects.schema.ts';
import { PROCESS_STEPS, SERVICES } from './content/services.ts';
import { ProcessStepSchema, ServiceRowSchema } from './content/services.schema.ts';
import { ES_DICTIONARY } from './i18n/es.ts';
import { parseSectionsMeta } from './sections/registry.schema.ts';
import { SECTIONS_META } from './sections/sectionsMeta.ts';

function validateAllContentSchemas(): void {
  parseProjectsCatalog(PROJECTS);
  parseSectionsMeta(SECTIONS_META);
  for (const row of SERVICES) ServiceRowSchema.parse(row);
  for (const step of PROCESS_STEPS) ProcessStepSchema.parse(step);
  for (const band of CRAFT_BANDS) CraftBandSchema.parse(band);
  for (const milestone of EDUCATION_MILESTONES) EducationMilestoneSchema.parse(milestone);
  for (const fact of ABOUT_FACTS) AboutFactSchema.parse(fact);
  for (const block of ABOUT_BLOCKS) AboutBlockSchema.parse(block);
}

export function render(): string {
  validateAllContentSchemas();

  return renderToString(
    <StrictMode>
      <App initialLocale="es" initialDict={ES_DICTIONARY} />
    </StrictMode>,
  );
}
