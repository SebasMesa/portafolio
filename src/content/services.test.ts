import { describe, expect, it } from 'vitest';
import { PROCESS_STEPS, SERVICES } from './services.ts';
import { ProcessStepSchema, ServiceRowSchema } from './services.schema.ts';

describe('Services and Process content', () => {
  it('validates all four business services with outside and inside faces', () => {
    expect(SERVICES).toHaveLength(4);
    for (const service of SERVICES) {
      expect(() => ServiceRowSchema.parse(service)).not.toThrow();
    }
    expect(SERVICES.map((s) => s.id)).toEqual([
      'website',
      'custom-system',
      'automation',
      'fixes-upgrades',
    ]);
  });

  it('validates the three process steps without unapproved timelines or guarantees', () => {
    expect(PROCESS_STEPS).toHaveLength(3);
    for (const step of PROCESS_STEPS) {
      expect(() => ProcessStepSchema.parse(step)).not.toThrow();
    }
    expect(PROCESS_STEPS.map((s) => s.lead.es)).toEqual([
      'Me cuentas',
      'Te muestro',
      'Lo publico',
    ]);
  });
});
