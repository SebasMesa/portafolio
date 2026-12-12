import type { ComponentType } from 'react';
import { HeroSection } from './HeroSection.tsx';
import { WorksSection } from './WorksSection.tsx';
import { CraftSection } from './CraftSection.tsx';
import { EducationSection } from './EducationSection.tsx';
import { AboutSection } from './AboutSection.tsx';
import { ContactSection } from './ContactSection.tsx';
import { getEnabledSectionsMeta } from './sectionsMeta.ts';
import type { SectionMeta } from './registry.schema.ts';
import type { SectionComponentProps } from './sectionTypes.ts';

export interface SectionRegistration extends SectionMeta {
  readonly Component: ComponentType<SectionComponentProps>;
}

const SECTION_COMPONENTS: Readonly<Record<string, ComponentType<SectionComponentProps>>> = {
  hero: HeroSection,
  works: WorksSection,
  craft: CraftSection,
  education: EducationSection,
  about: AboutSection,
  contact: ContactSection,
};

/**
 * Registro maestro de capítulos del portafolio.
 * Para agregar una nueva sección sobre ti en el futuro (p. ej. Notas, Fotografía o Lab):
 * 1. Agrega sus metadatos en `src/sections/sectionsMeta.ts`.
 * 2. Registra su componente en `SECTION_COMPONENTS` aquí.
 * El dock flotante, el scroll continuo y las transiciones de atmósfera se integran solos.
 */
export function getRegisteredSections(): readonly SectionRegistration[] {
  return getEnabledSectionsMeta().flatMap((meta) => {
    const Component = SECTION_COMPONENTS[meta.id];
    if (Component === undefined) return [];
    return [{ ...meta, Component }];
  });
}
