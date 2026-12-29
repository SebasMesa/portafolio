import type { ComponentType } from 'react';
import { HeroSection } from './HeroSection.tsx';
import { WorksSection } from './WorksSection.tsx';
import { ServicesSection } from './ServicesSection.tsx';
import { ProcessSection } from './ProcessSection.tsx';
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
  services: ServicesSection,
  process: ProcessSection,
  education: EducationSection,
  about: AboutSection,
  contact: ContactSection,
};

export function getRegisteredSections(): readonly SectionRegistration[] {
  return getEnabledSectionsMeta().flatMap((meta) => {
    const Component = SECTION_COMPONENTS[meta.id];
    if (Component === undefined) return [];
    return [{ ...meta, Component }];
  });
}
