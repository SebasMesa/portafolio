import { describe, expect, it } from 'vitest';
import { EDUCATION_MILESTONES } from './education.ts';

describe('education milestones factual schema validation', () => {
  it('validates all 3 verified academic milestones with exact institutions and years', () => {
    expect(EDUCATION_MILESTONES).toHaveLength(3);

    const [uni, tech, school] = EDUCATION_MILESTONES;
    expect(uni?.title.es).toBe('Ingeniería de Software');
    expect(uni?.institution.es).toBe('Universidad San José');
    expect(uni?.yearDisplay).toBe('2025');
    expect(uni?.status).toBe('in-progress');

    expect(tech?.title.es).toBe('Técnico de Software');
    expect(tech?.institution.es).toContain('Pascual Bravo');
    expect(tech?.institution.es).toContain('Gilberto Alzate Avendaño');
    expect(tech?.yearDisplay).toBe('2024');

    expect(school?.institution.es).toContain('Gilberto Alzate Avendaño');
    expect(school?.yearDisplay).toBe('2024');
  });

  it('contains zero em-dashes or en-dashes across all milestones', () => {
    const serialized = JSON.stringify(EDUCATION_MILESTONES);
    expect(serialized).not.toContain('\u2014');
    expect(serialized).not.toContain('\u2013');
  });
});
