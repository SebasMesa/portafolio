import { parseSectionsMeta, type SectionMeta } from './registry.schema.ts';

const RAW_SECTIONS_META: readonly SectionMeta[] = [
  {
    id: 'hero',
    index: '01',
    polarity: 'obsidian',
    mood: 'mineral',
    enabled: true,
    navLabel: { es: 'Inicio', en: 'Home' }, // COPY-GEN
  },
  {
    id: 'works',
    index: '02',
    polarity: 'obsidian',
    mood: 'campus',
    enabled: true,
    navLabel: { es: 'Proyectos', en: 'Projects' }, // COPY-GEN
  },
  {
    id: 'craft',
    index: '03',
    polarity: 'stone',
    mood: 'stone',
    enabled: true,
    navLabel: { es: 'Stack', en: 'Stack' }, // COPY-GEN
  },
  {
    id: 'about',
    index: '04',
    polarity: 'stone',
    mood: 'stone',
    enabled: true,
    navLabel: { es: 'Sobre mí', en: 'About' }, // COPY-GEN
  },
  {
    id: 'contact',
    index: '05',
    polarity: 'obsidian',
    mood: 'dusk',
    enabled: true,
    navLabel: { es: 'Contacto', en: 'Contact' }, // COPY-GEN
  },
];

export const SECTIONS_META: readonly SectionMeta[] = parseSectionsMeta(RAW_SECTIONS_META);

export function getEnabledSectionsMeta(): readonly SectionMeta[] {
  return SECTIONS_META.filter((section) => section.enabled);
}
