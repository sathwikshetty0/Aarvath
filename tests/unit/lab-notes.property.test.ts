// Feature: aravath-mobitech-website, Property 10: Lab Entry Fields Satisfy Length Constraints
import { describe, expect } from 'vitest';
import { fc, it } from '@fast-check/vitest';
import { validateLabEntry } from '../../lib/lab-notes';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

describe('Property 10: Lab Entry Fields Satisfy Length Constraints', () => {
  it.prop([
    fc.record({
      slug: fc.string({ minLength: 0, maxLength: 50 }),
      date: fc.oneof(
        fc.constantFrom('2024-01-01', '2025-06-15', '2023-12-31', '2020-02-29'),
        fc.string({ maxLength: 15 })
      ),
      title: fc.string({ minLength: 0, maxLength: 200 }),
      body: fc.string({ minLength: 0, maxLength: 5000 }),
    }),
  ])('accepted entries satisfy all field constraints', (raw) => {
    const result = validateLabEntry(raw);
    if (result !== null) {
      expect(result.title.length).toBeLessThanOrEqual(100);
      expect(ISO_DATE_RE.test(result.date)).toBe(true);
      const wordCount = result.body.trim().split(/\s+/).filter(Boolean).length;
      expect(wordCount).toBeGreaterThanOrEqual(1);
      expect(wordCount).toBeLessThanOrEqual(200);
    }
  });

  it.prop([
    fc.record({
      slug: fc.string({ minLength: 1, maxLength: 50 }),
      date: fc.constantFrom('2024-01-01', '2025-06-15'),
      title: fc.string({ minLength: 101, maxLength: 300 }),
      body: fc.lorem({ maxCount: 50 }),
    }),
  ])('entries with title > 100 chars are rejected', (raw) => {
    const result = validateLabEntry(raw);
    expect(result).toBeNull();
  });

  it.prop([
    fc.record({
      slug: fc.string({ minLength: 1, maxLength: 50 }),
      date: fc.string({ minLength: 1, maxLength: 15 }).filter(s => !/^\d{4}-\d{2}-\d{2}$/.test(s)),
      title: fc.string({ minLength: 1, maxLength: 100 }),
      body: fc.lorem({ maxCount: 50 }),
    }),
  ])('entries with invalid date format are rejected', (raw) => {
    const result = validateLabEntry(raw);
    expect(result).toBeNull();
  });
});
