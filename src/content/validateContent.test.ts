import { describe, expect, it } from 'vitest';
import { validateAllContent } from './validateContent.ts';

describe('content validation (build gate)', () => {
  it('validates every content collection with its Zod schema', () => {
    expect(() => {
      validateAllContent();
    }).not.toThrow();
  });
});
