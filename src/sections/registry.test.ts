import { describe, expect, it } from 'vitest';
import { MAX_PRIMARY_NAV_ITEMS, parseSectionsMeta } from './registry.schema.ts';
import {
  SECTIONS_META,
  getEnabledSectionsMeta,
  getPrimaryNavSections,
} from './sectionsMeta.ts';

describe('sections registry Zod schema & navigation scalability', () => {
  it('enforces at most 3 primary nav items (works, services, about) across all 7 sections', () => {
    const primary = getPrimaryNavSections();
    expect(primary.length).toBeLessThanOrEqual(MAX_PRIMARY_NAV_ITEMS);
    expect(primary.map((s) => s.id)).toEqual(['works', 'services', 'about']);
    expect(getEnabledSectionsMeta().map((s) => s.id)).toEqual([
      'hero',
      'works',
      'services',
      'process',
      'education',
      'about',
      'contact',
    ]);
  });

  it('throws if more than 3 sections are marked as primary nav', () => {
    expect(() =>
      parseSectionsMeta([
        ...SECTIONS_META,
        {
          id: 'extra-primary',
          index: '08',
          polarity: 'stone',
          mood: 'stone',
          nav: 'primary',
          enabled: true,
          navLabel: { es: 'Extra', en: 'Extra' },
        },
      ]),
    ).toThrow(/Navigation budget exceeded/);
  });

  it('scales cleanly to 12 sections when extra sections live in the index panel', () => {
    const extra = Array.from({ length: 5 }, (_, idx) => ({
      id: `section-extra-${String(idx + 1)}`,
      index: String(idx + 8).padStart(2, '0'),
      polarity: idx % 2 === 0 ? ('paper' as const) : ('obsidian' as const),
      mood: 'stone' as const,
      nav: 'index' as const,
      enabled: true,
      navLabel: { es: `Sección ${String(idx + 8)}`, en: `Section ${String(idx + 8)}` },
    }));
    const extended = parseSectionsMeta([...SECTIONS_META, ...extra]);
    expect(extended).toHaveLength(12);
    expect(extended.filter((s) => s.nav === 'primary')).toHaveLength(3);
  });

  it('rejects duplicate ids or indices', () => {
    expect(() => parseSectionsMeta([...SECTIONS_META, SECTIONS_META[0]])).toThrow(
      /Duplicate section id/,
    );
  });
});
