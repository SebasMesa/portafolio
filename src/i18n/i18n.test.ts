import { describe, expect, it } from 'vitest';
import { ES_DICTIONARY } from './es.ts';
import { EN_DICTIONARY } from './en.ts';
import { PROJECTS } from '../content/projects.ts';
import { CRAFT_BANDS } from '../content/craft.ts';
import { EDUCATION_MILESTONES } from '../content/education.ts';
import { ABOUT_BLOCKS, ABOUT_FACTS } from '../content/about.ts';

function collectStringLeaves(node: unknown, prefix = ''): Record<string, string> {
  const leaves: Record<string, string> = {};
  if (typeof node === 'string') {
    leaves[prefix] = node;
    return leaves;
  }
  if (typeof node === 'object' && node !== null) {
    for (const [key, value] of Object.entries(node)) {
      const nextPrefix = prefix.length > 0 ? `${prefix}.${key}` : key;
      Object.assign(leaves, collectStringLeaves(value, nextPrefix));
    }
  }
  return leaves;
}

describe('i18n dictionaries ES / EN parity', () => {
  it('maintains identical key structure and non-empty strings across ES and EN', () => {
    const esLeaves = collectStringLeaves(ES_DICTIONARY);
    const enLeaves = collectStringLeaves(EN_DICTIONARY);

    expect(Object.keys(esLeaves).sort()).toEqual(Object.keys(enLeaves).sort());

    for (const [key, value] of Object.entries(esLeaves)) {
      expect(value.trim().length, `ES key ${key} must be non-empty`).toBeGreaterThan(0);
    }
    for (const [key, value] of Object.entries(enLeaves)) {
      expect(value.trim().length, `EN key ${key} must be non-empty`).toBeGreaterThan(0);
    }
  });

  it('contains zero legacy pavilion/pool metaphors, coordinates, em-dashes, or pretentious copy', () => {
    const serialized = JSON.stringify({
      ES_DICTIONARY,
      EN_DICTIONARY,
      PROJECTS,
      CRAFT_BANDS,
      EDUCATION_MILESTONES,
      ABOUT_BLOCKS,
      ABOUT_FACTS,
    }).toLowerCase();
    expect(serialized).not.toContain('estancia');
    expect(serialized).not.toContain('pabellón');
    expect(serialized).not.toContain('eyebrow');
    expect(serialized).not.toContain('hora local');
    expect(serialized).not.toContain('local time');
    expect(serialized).not.toContain('6.2442');
    expect(serialized).not.toContain('cámara clara');
    expect(serialized).not.toContain('tinta fría');
    expect(serialized).not.toContain('obra seleccionada');
    expect(serialized).not.toContain('oficio técnico');
    expect(serialized).not.toContain('\u2014');
    expect(serialized).not.toContain('\u2013');
  });
});
