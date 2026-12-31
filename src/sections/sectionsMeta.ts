import { parseSectionsMeta, type SectionMeta } from './registry.schema.ts';

const RAW_SECTIONS_META: readonly SectionMeta[] = [
  {
    id: 'hero',
    index: '01',
    polarity: 'paper',
    mood: 'mineral',
    enabled: true,
    navLabel: { es: 'Inicio', en: 'Home' },
    nav: 'index',
  },
  {
    id: 'works',
    index: '02',
    polarity: 'obsidian',
    mood: 'campus',
    enabled: true,
    navLabel: { es: 'Proyectos', en: 'Projects' },
    nav: 'primary',
  },
  {
    id: 'craft',
    index: '03',
    polarity: 'stone',
    mood: 'stone',
    enabled: true,
    navLabel: { es: 'Qué hago', en: 'What I do' },
    nav: 'primary',
  },
  {
    id: 'education',
    index: '04',
    polarity: 'obsidian',
    mood: 'education',
    enabled: true,
    navLabel: { es: 'Formación', en: 'Education' },
    nav: 'index',
  },
  {
    id: 'about',
    index: '05',
    polarity: 'stone',
    mood: 'stone',
    enabled: true,
    navLabel: { es: 'Sobre mí', en: 'About' },
    nav: 'primary',
  },
  {
    id: 'contact',
    index: '06',
    polarity: 'obsidian',
    mood: 'dusk',
    enabled: true,
    navLabel: { es: 'Contacto', en: 'Contact' },
    nav: 'index',
  },
];

export const SECTIONS_META: readonly SectionMeta[] = parseSectionsMeta(RAW_SECTIONS_META);

export function getEnabledSectionsMeta(): readonly SectionMeta[] {
  return SECTIONS_META.filter((section) => section.enabled);
}
