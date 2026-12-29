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
    mood: 'bodega',
    nav: 'primary',
    enabled: true,
    navLabel: { es: 'Proyectos', en: 'Projects' },
  },
  {
    id: 'services',
    index: '03',
    polarity: 'stone',
    mood: 'stone',
    nav: 'primary',
    enabled: true,
    navLabel: { es: 'Servicios', en: 'Services' },
  },
  {
    id: 'process',
    index: '04',
    polarity: 'paper',
    mood: 'process',
    nav: 'index',
    enabled: true,
    navLabel: { es: 'Cómo trabajo', en: 'How I work' },
  },
  {
    id: 'education',
    index: '05',
    polarity: 'obsidian',
    mood: 'education',
    nav: 'index',
    enabled: true,
    navLabel: { es: 'Formación', en: 'Education' },
  },
  {
    id: 'about',
    index: '06',
    polarity: 'stone',
    mood: 'stone',
    nav: 'primary',
    enabled: true,
    navLabel: { es: 'Sobre mí', en: 'About' },
  },
  {
    id: 'contact',
    index: '07',
    polarity: 'obsidian',
    mood: 'dusk',
    nav: 'index',
    enabled: true,
    navLabel: { es: 'Contacto', en: 'Contact' },
  },
];

const SHOULD_VALIDATE = import.meta.env.DEV || import.meta.env.SSR || import.meta.env.MODE === 'test';

export const SECTIONS_META: readonly SectionMeta[] = SHOULD_VALIDATE
  ? parseSectionsMeta(RAW_SECTIONS_META)
  : RAW_SECTIONS_META;

export function getEnabledSectionsMeta(): readonly SectionMeta[] {
  return SECTIONS_META.filter((section) => section.enabled);
}

export function getPrimaryNavSections(): readonly SectionMeta[] {
  return SECTIONS_META.filter((section) => section.enabled && section.nav === 'primary');
}
