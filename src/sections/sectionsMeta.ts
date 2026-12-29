import { parseSectionsMeta, type SectionMeta } from './registry.schema.ts';

const RAW_SECTIONS_META: readonly SectionMeta[] = [
  {
    id: 'hero',
    index: '01',
    polarity: 'paper',
    mood: 'mineral',
    nav: 'index',
    enabled: true,
    navLabel: { es: 'Inicio', en: 'Home' },
  },
  {
    id: 'works',
    index: '02',
    polarity: 'obsidian',
    mood: 'campus',
    nav: 'primary',
    enabled: true,
    navLabel: { es: 'Proyectos', en: 'Projects' },
  },
  {
    id: 'craft',
    index: '03',
    polarity: 'stone',
    mood: 'stone',
    nav: 'primary',
    enabled: true,
    navLabel: { es: 'Servicios', en: 'Services' },
  },
  {
    id: 'education',
    index: '04',
    polarity: 'obsidian',
    mood: 'education',
    nav: 'index',
    enabled: true,
    navLabel: { es: 'Formación', en: 'Education' },
  },
  {
    id: 'about',
    index: '05',
    polarity: 'stone',
    mood: 'stone',
    nav: 'primary',
    enabled: true,
    navLabel: { es: 'Sobre mí', en: 'About' },
  },
  {
    id: 'contact',
    index: '06',
    polarity: 'obsidian',
    mood: 'dusk',
    nav: 'index',
    enabled: true,
    navLabel: { es: 'Contacto', en: 'Contact' },
  },
];

export const SECTIONS_META: readonly SectionMeta[] = parseSectionsMeta(RAW_SECTIONS_META);

export function getEnabledSectionsMeta(): readonly SectionMeta[] {
  return SECTIONS_META.filter((section) => section.enabled);
}

export function getPrimaryNavSections(): readonly SectionMeta[] {
  return SECTIONS_META.filter((section) => section.enabled && section.nav === 'primary');
}
