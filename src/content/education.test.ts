import { describe, expect, it } from 'vitest';
import { EDUCATION_MILESTONES } from './education.ts';
import { EducationMilestoneSchema } from './education.schema.ts';

describe('education Zod schema & verified academic milestones', () => {
  it('contains official Fundación de Educación Superior San José (untranslated) and Pascual Bravo milestones', () => {
    expect(EDUCATION_MILESTONES).toHaveLength(2);
    expect(EDUCATION_MILESTONES[0]?.institution.es).toBe(
      'Fundación de Educación Superior San José',
    );
    expect(EDUCATION_MILESTONES[0]?.institution.en).toBe(
      'Fundación de Educación Superior San José',
    );
    expect(EDUCATION_MILESTONES[0]?.yearDisplay).toBe('2025');
    expect(EDUCATION_MILESTONES[1]?.yearDisplay).toBe('2024');
    expect(EDUCATION_MILESTONES[1]?.institution.es).toContain('Pascual Bravo');
  });

  it('rejects malformed yearDisplay values', () => {
    expect(() =>
      EducationMilestoneSchema.parse({
        ...EDUCATION_MILESTONES[0],
        yearDisplay: '25',
      }),
    ).toThrow();
  });
});
