import { describe, expect, it } from 'vitest';
import { parseSectionsMeta } from './registry.schema.ts';
import { SECTIONS_META, getEnabledSectionsMeta } from './sectionsMeta.ts';

describe('sections registry Zod schema & extensibility', () => {
  it('registers the 6 core chapters in exact order with alternating polarities and moods', () => {
    expect(SECTIONS_META.map((s) => s.id)).toEqual([
      'hero',
      'works',
      'craft',
      'education',
      'about',
      'contact',
    ]);
    expect(getEnabledSectionsMeta()).toHaveLength(6);
    expect(SECTIONS_META[0]?.polarity).toBe('paper');
    expect(SECTIONS_META[1]?.polarity).toBe('obsidian');
    expect(SECTIONS_META[2]?.polarity).toBe('stone');
    expect(SECTIONS_META[3]?.polarity).toBe('obsidian');
    expect(SECTIONS_META[3]?.mood).toBe('education');
    expect(SECTIONS_META[4]?.polarity).toBe('stone');
    expect(SECTIONS_META[5]?.polarity).toBe('obsidian');
  });

  it('supports plugging in future personal sections cleanly without breaking schema', () => {
    const extended = parseSectionsMeta([
      ...SECTIONS_META,
      {
        id: 'notes',
        index: '07',
        polarity: 'stone',
        mood: 'stone',
        enabled: true,
        navLabel: { es: 'Notas', en: 'Notes' },
      },
    ]);
    expect(extended).toHaveLength(7);
    expect(extended[6]?.id).toBe('notes');
  });

  it('rejects duplicate ids or indices', () => {
    expect(() => parseSectionsMeta([...SECTIONS_META, SECTIONS_META[0]])).toThrow(
      /Duplicate section id/,
    );
  });
});
