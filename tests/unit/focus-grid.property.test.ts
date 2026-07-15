// Feature: aravath-mobitech-website, Property 4: Responsive Grid Column Count Matches Viewport Width
import { describe, expect } from 'vitest';
import { it, fc } from '@fast-check/vitest';
import { BREAKPOINTS } from '../../lib/breakpoints';

/**
 * Pure JS mirror of the CSS media-query logic that drives --focus-cols.
 *
 *   default (< 768px)     → 1 column
 *   768px – 1023px        → 2 columns
 *   ≥ 1024px              → 3 columns
 *
 * These boundaries are taken directly from BREAKPOINTS.tabletMin and
 * BREAKPOINTS.desktopMin so a change to the constants is automatically
 * caught by the property tests below.
 */
export function getFocusCols(width: number): 1 | 2 | 3 {
  if (width >= BREAKPOINTS.desktopMin) return 3;
  if (width >= BREAKPOINTS.tabletMin)  return 2;
  return 1;
}

/**
 * Pure JS mirror of the CSS media-query logic that drives --people-cols.
 *
 *   default (< 768px)     → 1 column
 *   ≥ 768px               → 2 columns (at minimum)
 *
 * The People section uses a simpler two-breakpoint layout: single column
 * on mobile, two or more columns from tablet upward.
 */
export function getPeopleCols(width: number): 1 | 2 {
  if (width >= BREAKPOINTS.tabletMin) return 2;
  return 1;
}

describe('Property 4: Responsive Grid Column Count Matches Viewport Width', () => {
  // ── Property: widths below 768px → 1 column ──────────────────────────────
  it.prop([fc.integer({ min: 320, max: BREAKPOINTS.tabletMin - 1 })])(
    'returns 1 column for viewport widths below 768px',
    (width) => {
      expect(getFocusCols(width)).toBe(1);
    }
  );

  // ── Property: widths 768–1023px → 2 columns ──────────────────────────────
  it.prop([fc.integer({ min: BREAKPOINTS.tabletMin, max: BREAKPOINTS.desktopMin - 1 })])(
    'returns 2 columns for viewport widths between 768px and 1023px',
    (width) => {
      expect(getFocusCols(width)).toBe(2);
    }
  );

  // ── Property: widths ≥ 1024px → 3 columns ────────────────────────────────
  it.prop([fc.integer({ min: BREAKPOINTS.desktopMin, max: 1920 })])(
    'returns 3 columns for viewport widths of 1024px and above',
    (width) => {
      expect(getFocusCols(width)).toBe(3);
    }
  );

  // ── Property: full range produces only valid column values ────────────────
  it.prop([fc.integer({ min: 320, max: 1920 })])(
    'always returns 1, 2, or 3 for any viewport width in the supported range',
    (width) => {
      const cols = getFocusCols(width);
      expect([1, 2, 3]).toContain(cols);
    }
  );

  // ── Exact boundary checks ─────────────────────────────────────────────────
  it('returns correct column count at exact breakpoint boundaries', () => {
    expect(getFocusCols(767)).toBe(1);   // one below tablet breakpoint
    expect(getFocusCols(768)).toBe(2);   // tablet breakpoint (tabletMin)
    expect(getFocusCols(1023)).toBe(2);  // one below desktop breakpoint
    expect(getFocusCols(1024)).toBe(3);  // desktop breakpoint (desktopMin)
  });

  // ── BREAKPOINTS constant sanity check ────────────────────────────────────
  it('BREAKPOINTS constants satisfy the expected grid breakpoint values', () => {
    expect(BREAKPOINTS.tabletMin).toBe(768);
    expect(BREAKPOINTS.desktopMin).toBe(1024);
  });
});

describe('Property 4 (People): Responsive Grid Column Count Matches Viewport Width', () => {
  // ── Property: widths below 768px → 1 column ──────────────────────────────
  it.prop([fc.integer({ min: 320, max: BREAKPOINTS.tabletMin - 1 })])(
    'returns 1 column for People section at viewport widths below 768px',
    (width) => {
      expect(getPeopleCols(width)).toBe(1);
    }
  );

  // ── Property: widths ≥ 768px → at least 2 columns ────────────────────────
  it.prop([fc.integer({ min: BREAKPOINTS.tabletMin, max: 1920 })])(
    'returns at least 2 columns for People section at viewport widths of 768px and above',
    (width) => {
      expect(getPeopleCols(width)).toBeGreaterThanOrEqual(2);
    }
  );

  // ── Property: full range produces only valid column values ────────────────
  it.prop([fc.integer({ min: 320, max: 1920 })])(
    'always returns 1 or 2 for People section at any viewport width in the supported range',
    (width) => {
      const cols = getPeopleCols(width);
      expect([1, 2]).toContain(cols);
    }
  );

  // ── Exact boundary checks ─────────────────────────────────────────────────
  it('returns correct column count for People section at exact breakpoint boundaries', () => {
    expect(getPeopleCols(767)).toBe(1);  // one below tablet breakpoint
    expect(getPeopleCols(768)).toBe(2);  // tablet breakpoint (tabletMin)
    expect(getPeopleCols(320)).toBe(1);  // minimum supported width
    expect(getPeopleCols(1920)).toBe(2); // maximum supported width
  });
});
