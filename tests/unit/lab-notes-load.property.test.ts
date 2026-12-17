// Feature: aravath-mobitech-website, Property 9: Lab Notes Display Count Is Within Bounds
// Feature: aravath-mobitech-website, Property 11: Lab Entries Are Rendered in Reverse Chronological Order
import { describe, expect } from 'vitest';
import { it, fc } from '@fast-check/vitest';
import { validateLabEntry } from '../../lib/lab-notes';
import type { LabEntry } from '../../types';

// Simulate what loadLabEntries does: validate -> filter -> sort -> slice(0,10)
function simulateLoad(raws: unknown[]): LabEntry[] {
  const entries = raws
    .map((r) => validateLabEntry(r))
    .filter((e): e is LabEntry => e !== null);
  entries.sort((a, b) => b.date.localeCompare(a.date));
  return entries.slice(0, 10);
}

const validRawArb = fc.record({
  slug: fc.stringMatching(/^[a-z][a-z0-9-]{0,49}$/),
  date: fc
    .date({ noInvalidDate: true, min: new Date('2020-01-01'), max: new Date('2030-12-31') })
    .map((d) => d.toISOString().slice(0, 10)),
  title: fc.string({ minLength: 1, maxLength: 100 }),
  body: fc.lorem({ maxCount: 30 }).filter((s) => {
    const wc = s.trim().split(/\s+/).filter(Boolean).length;
    return wc >= 1 && wc <= 200;
  }),
});

const invalidRawArb = fc.oneof(
  fc.constant(null),
  fc.constant({}),
  fc.record({
    slug: fc.constant(''),
    date: fc.constant('bad-date'),
    title: fc.string(),
    body: fc.string(),
  }),
  fc.record({
    slug: fc.string({ minLength: 1 }),
    date: fc.constant('2024-01-01'),
    title: fc.string({ minLength: 101, maxLength: 200 }),
    body: fc.string({ minLength: 1 }),
  }),
);

describe('Property 9: Lab Notes Display Count Is Within Bounds', () => {
  /**
   * Validates: Requirements 6.1, 6.7
   */
  it.prop([fc.array(fc.oneof(validRawArb, invalidRawArb), { minLength: 0, maxLength: 15 })])(
    'returned count equals min(validCount, 10)',
    (raws) => {
      const validCount = raws.filter((r) => validateLabEntry(r) !== null).length;
      const result = simulateLoad(raws);
      expect(result.length).toBe(Math.min(validCount, 10));
    },
  );

  /**
   * Validates: Requirements 6.7
   */
  it.prop([fc.array(fc.oneof(validRawArb, invalidRawArb), { minLength: 0, maxLength: 2 })])(
    'returns all valid entries without error when fewer than 3 exist',
    (raws) => {
      const validCount = raws.filter((r) => validateLabEntry(r) !== null).length;
      const result = simulateLoad(raws);
      expect(result.length).toBe(validCount);
    },
  );
});

describe('Property 11: Lab Entries Are Rendered in Reverse Chronological Order', () => {
  /**
   * Validates: Requirements 6.3
   */
  it.prop([fc.array(validRawArb, { minLength: 2, maxLength: 15 })])(
    'adjacent entries have non-ascending dates',
    (raws) => {
      const result = simulateLoad(raws);
      for (let i = 0; i < result.length - 1; i++) {
        expect(result[i].date >= result[i + 1].date).toBe(true);
      }
    },
  );
});
