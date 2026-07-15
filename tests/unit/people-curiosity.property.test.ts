// Feature: aravath-mobitech-website, Property 6: Team Member Curiosity Lines Respect Character Limit
import { describe, expect } from 'vitest';
import { it, fc } from '@fast-check/vitest';
import { people } from '../../content/people';
import { filterValidMembers, CURIOSITY_MAX_LENGTH } from '../../lib/people';

/**
 * Validates: Requirements 5.1
 *
 * Property 6: Team Member Curiosity Lines Respect Character Limit
 *
 * The curiosity field must be at most 160 characters. filterValidMembers
 * must exclude records whose curiosity exceeds this limit and include those
 * that are within it (given all other required fields are present and valid).
 */

describe('Property 6: Team Member Curiosity Lines Respect Character Limit', () => {
  // ── Property-based test: filterValidMembers excludes over-limit curiosity ──
  // Use fc.string({ maxLength: 300 }) to produce strings up to 2× the limit.
  // Records with curiosity.length > 160 must be excluded by filterValidMembers.
  // Records with curiosity.length <= 160 and non-empty must be included.
  it.prop([fc.string({ maxLength: 300 })])(
    'filterValidMembers excludes records with curiosity.length > 160 and includes those ≤ 160',
    (curiosity) => {
      // Build a minimal valid record with only curiosity varying
      const record = {
        id: 'test-member',
        name: 'Test Name',
        role: 'Engineer',
        curiosity,
        photo: '/images/people/test.webp',
      };

      const result = filterValidMembers([record]);

      if (curiosity.length <= CURIOSITY_MAX_LENGTH && curiosity.trim().length > 0) {
        // Valid curiosity — record should pass through
        expect(result).toHaveLength(1);
        expect(result[0].curiosity).toBe(curiosity);
      } else {
        // Over-limit or blank curiosity — record must be excluded
        expect(result).toHaveLength(0);
      }
    }
  );

  // ── Content data assertion ─────────────────────────────────────────────────
  // Every record in content/people.ts must satisfy the 160-char limit so that
  // filterValidMembers passes them all through (Requirement 5.1).
  it('all entries in content/people.ts have curiosity.length ≤ 160', () => {
    for (const member of people) {
      if (member.curiosity !== undefined) {
        expect(
          member.curiosity.length,
          `Member "${member.name ?? member.id}" curiosity exceeds 160 chars (${member.curiosity.length})`
        ).toBeLessThanOrEqual(CURIOSITY_MAX_LENGTH);
      }
    }
  });

  // ── Constant sanity check ─────────────────────────────────────────────────
  it('CURIOSITY_MAX_LENGTH constant equals 160', () => {
    expect(CURIOSITY_MAX_LENGTH).toBe(160);
  });
});
