// Feature: aravath-mobitech-website, Property 5: Focus Card Status Tags Are From the Valid Enum
import { describe, expect } from 'vitest';
import { it, fc } from '@fast-check/vitest';
import { isValidFocusCardStatus, VALID_STATUSES } from '../../lib/focus';
import { focusCards } from '../../content/focus';

describe('Property 5: Focus Card Status Tags Are From the Valid Enum', () => {
  // Valid enum values should always pass the guard
  it.prop([fc.constantFrom('Research', 'Prototype', 'Testing')])(
    'all valid enum values return true from the guard',
    (status) => {
      expect(isValidFocusCardStatus(status)).toBe(true);
    }
  );

  // Arbitrary strings that are NOT in the enum should fail the guard
  it.prop([
    fc.string().filter(s => !VALID_STATUSES.includes(s as typeof VALID_STATUSES[number])),
  ])(
    'non-enum strings return false from the guard',
    (s) => {
      expect(isValidFocusCardStatus(s)).toBe(false);
    }
  );

  // All focusCards in content/focus.ts must have a valid status
  it('all focusCards have a status that passes the guard', () => {
    for (const card of focusCards) {
      expect(
        isValidFocusCardStatus(card.status),
        `card "${card.id}" has invalid status "${card.status}"`
      ).toBe(true);
    }
  });

  // Non-string values should also return false
  it('non-string values return false from the guard', () => {
    const nonStrings: unknown[] = [null, undefined, 42, true, {}, [], Symbol('Research')];
    for (const val of nonStrings) {
      expect(isValidFocusCardStatus(val)).toBe(false);
    }
  });
});
