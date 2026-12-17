// Feature: aravath-mobitech-website, Property 6: Team Member Description Lines Respect Character Limit
import { describe, expect } from 'vitest';
import { it, fc } from '@fast-check/vitest';
import { people } from '../../content/people';
import { filterValidMembers, DESCRIPTION_MAX_LENGTH } from '../../lib/people';

/**
 * Validates: Requirements 5.1
 *
 * Property 6: Team Member Description Lines Respect Character Limit
 *
 * The description field must be at most 250 characters. filterValidMembers
 * must exclude records whose description exceeds this limit and include those
 * that are within it (given all other required fields are present and valid).
 */

describe('Property 6: Team Member Description Lines Respect Character Limit', () => {
  // ── Property-based test: filterValidMembers excludes over-limit description ──
  // Use fc.string({ maxLength: 500 }) to produce strings up to 2× the limit.
  // Records with description.length > 250 must be excluded by filterValidMembers.
  // Records with description.length <= 250 and non-empty must be included.
  it.prop([fc.oneof(
    fc.string({ maxLength: 500 }),
    fc.constantFrom('', ' ', 'x'.repeat(250), 'x'.repeat(251))
  )])(
    'filterValidMembers excludes records with description.length > 250 and includes those ≤ 250',
    (description) => {
      // Build a minimal valid record with only description varying
      const record = {
        id: 'test-member',
        name: 'Test Name',
        role: 'Engineer',
        education: 'Engineering',
        description,
        photo: '/images/people/test.webp',
      };

      const result = filterValidMembers([record]);

      if (description.length <= DESCRIPTION_MAX_LENGTH && description.trim().length > 0) {
        // Valid description — record should pass through
        expect(result).toHaveLength(1);
        expect(result[0].description).toBe(description);
      } else {
        // Over-limit or blank description — record must be excluded
        expect(result).toHaveLength(0);
      }
    }
  );

  // ── Content data assertion ─────────────────────────────────────────────────
  // Every record in content/people.ts must satisfy the 250-char limit so that
  // filterValidMembers passes them all through (Requirement 5.1).
  it('all entries in content/people.ts have description.length ≤ 250', () => {
    for (const member of people) {
      if (member.description !== undefined) {
        expect(
          member.description.length,
          `Member "${member.name ?? member.id}" description exceeds 250 chars (${member.description.length})`
        ).toBeLessThanOrEqual(DESCRIPTION_MAX_LENGTH);
      }
    }
  });

  // ── Constant sanity check ─────────────────────────────────────────────────
  it('DESCRIPTION_MAX_LENGTH constant equals 250', () => {
    expect(DESCRIPTION_MAX_LENGTH).toBe(250);
  });
});
