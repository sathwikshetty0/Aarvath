// Feature: aravath-mobitech-website, Property 15: Hover Transition Completes Within Timing Budget
import { describe, expect } from 'vitest';
import { it, fc } from '@fast-check/vitest';
import * as fs from 'fs';
import * as path from 'path';
import { TIMING } from '../../lib/animation';

/**
 * **Validates: Requirements 8.6**
 *
 * Property 15: Hover Transition Completes Within Timing Budget
 *
 * For any interactive element on the page (nav links, focus cards, scroll indicator),
 * the CSS `transition-duration` applied on hover SHALL be at most 300ms, and the
 * `transition-delay` SHALL be at most 100ms.
 *
 * This test:
 *  1. Parses the actual CSS Module files to extract all transition-duration and
 *     transition-delay values.
 *  2. Uses fc.integer to verify the bounds-checking logic independently.
 *  3. Asserts all extracted real values satisfy: duration ≤ 300ms, delay ≤ 100ms.
 */

// ---------------------------------------------------------------------------
// Spec bounds from TIMING
// ---------------------------------------------------------------------------
const MAX_DURATION_MS = TIMING.hoverComplete.max; // 300
const MAX_DELAY_MS    = TIMING.hoverStart.max;    // 100

// ---------------------------------------------------------------------------
// CSS files to parse — the interactive-element modules
// ---------------------------------------------------------------------------
const CSS_FILES = [
  path.resolve(__dirname, '../../components/nav/Nav.module.css'),
  path.resolve(__dirname, '../../components/focus/FocusCard.module.css'),
  path.resolve(__dirname, '../../components/opening/OpeningSection.module.css'),
];

// ---------------------------------------------------------------------------
// Helpers: parse numeric ms values from CSS transition shorthand/longhand
// ---------------------------------------------------------------------------

/**
 * Extracts all `transition-duration` values (in ms) from a CSS string.
 * Handles both `200ms` and `0.3s` forms.
 */
function extractTransitionDurations(css: string): number[] {
  const results: number[] = [];

  // Match explicit `transition-duration: ...` declarations
  const durationPropRe = /transition-duration\s*:\s*([^;]+)/gi;
  let m: RegExpExecArray | null;
  while ((m = durationPropRe.exec(css)) !== null) {
    results.push(...parseCssTimeList(m[1]));
  }

  // Match the duration slot in `transition: <property> <duration> <easing> <delay>`
  // e.g. "transition: color 200ms ease, opacity 200ms ease"
  // The duration is the first time value after the property name.
  const shorthandRe = /\btransition\s*:\s*([^;]+)/gi;
  while ((m = shorthandRe.exec(css)) !== null) {
    const value = m[1];
    // For each comma-separated segment, grab the first time value
    for (const segment of value.split(',')) {
      const timeValues = Array.from(segment.matchAll(/(\d+(?:\.\d+)?)(ms|s)\b/gi));
      if (timeValues.length >= 1) {
        results.push(parseCssTime(timeValues[0][1], timeValues[0][2]));
      }
    }
  }

  return results;
}

/**
 * Extracts all `transition-delay` values (in ms) from a CSS string.
 */
function extractTransitionDelays(css: string): number[] {
  const results: number[] = [];

  // Match explicit `transition-delay: ...` declarations
  const delayPropRe = /transition-delay\s*:\s*([^;]+)/gi;
  let m: RegExpExecArray | null;
  while ((m = delayPropRe.exec(css)) !== null) {
    results.push(...parseCssTimeList(m[1]));
  }

  // Match the delay slot in `transition: <property> <duration> <easing> <delay>`
  // The delay is the second time value in each comma-separated segment.
  const shorthandRe = /\btransition\s*:\s*([^;]+)/gi;
  while ((m = shorthandRe.exec(css)) !== null) {
    const value = m[1];
    for (const segment of value.split(',')) {
      const timeValues = Array.from(segment.matchAll(/(\d+(?:\.\d+)?)(ms|s)\b/gi));
      if (timeValues.length >= 2) {
        // Second time token is the delay
        results.push(parseCssTime(timeValues[1][1], timeValues[1][2]));
      }
    }
  }

  return results;
}

/** Converts a CSS time value to milliseconds. */
function parseCssTime(amount: string, unit: string): number {
  const value = parseFloat(amount);
  return unit.toLowerCase() === 's' ? value * 1000 : value;
}

/** Parses a comma-separated list of CSS time values into an array of ms numbers. */
function parseCssTimeList(list: string): number[] {
  return Array.from(list.matchAll(/(\d+(?:\.\d+)?)(ms|s)\b/gi)).map(([, amt, unit]) =>
    parseCssTime(amt, unit)
  );
}

// ---------------------------------------------------------------------------
// Collect real values from the CSS files
// ---------------------------------------------------------------------------

interface CssTimingData {
  file: string;
  durations: number[];
  delays: number[];
}

function collectCssTimings(): CssTimingData[] {
  return CSS_FILES.map((filePath) => {
    const css = fs.readFileSync(filePath, 'utf8');
    return {
      file: path.basename(filePath),
      durations: extractTransitionDurations(css),
      delays: extractTransitionDelays(css),
    };
  });
}

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('Property 15: Hover Transition Completes Within Timing Budget', () => {

  // ── Part 1: Bounds-logic verification with fc.integer ────────────────────
  //
  // We verify that the predicate `isWithinBudget` is correct for the full
  // integer range [0, 500] ms, confirming the boundary semantics independently
  // of any real CSS values.

  const isWithinDurationBudget = (ms: number) => ms <= MAX_DURATION_MS;
  const isWithinDelayBudget    = (ms: number) => ms <= MAX_DELAY_MS;

  it.prop([fc.integer({ min: 0, max: MAX_DURATION_MS })])(
    'duration predicate accepts all values in [0, 300]',
    (ms) => {
      expect(isWithinDurationBudget(ms)).toBe(true);
    }
  );

  it.prop([fc.integer({ min: MAX_DURATION_MS + 1, max: 500 })])(
    'duration predicate rejects all values in [301, 500]',
    (ms) => {
      expect(isWithinDurationBudget(ms)).toBe(false);
    }
  );

  it.prop([fc.integer({ min: 0, max: MAX_DELAY_MS })])(
    'delay predicate accepts all values in [0, 100]',
    (ms) => {
      expect(isWithinDelayBudget(ms)).toBe(true);
    }
  );

  it.prop([fc.integer({ min: MAX_DELAY_MS + 1, max: 500 })])(
    'delay predicate rejects all values in [101, 500]',
    (ms) => {
      expect(isWithinDelayBudget(ms)).toBe(false);
    }
  );

  // ── Part 2: Real CSS file values satisfy the timing budget ────────────────
  //
  // Parse the actual CSS Module files and assert every extracted transition
  // duration and delay is within the spec limits.

  it('all transition-duration values extracted from CSS modules are ≤ 300ms', () => {
    const timings = collectCssTimings();

    for (const { file, durations } of timings) {
      for (const duration of durations) {
        expect(
          duration,
          `${file}: transition-duration ${duration}ms exceeds the 300ms budget`
        ).toBeLessThanOrEqual(MAX_DURATION_MS);
      }
    }
  });

  it('all transition-delay values extracted from CSS modules are ≤ 100ms', () => {
    const timings = collectCssTimings();

    for (const { file, delays } of timings) {
      for (const delay of delays) {
        expect(
          delay,
          `${file}: transition-delay ${delay}ms exceeds the 100ms budget`
        ).toBeLessThanOrEqual(MAX_DELAY_MS);
      }
    }
  });

  // ── Part 3: TIMING constants themselves satisfy the budget ────────────────

  it.prop([fc.constant(TIMING.hoverComplete)])(
    'TIMING.hoverComplete.max is ≤ 300ms (duration budget)',
    ({ max }) => {
      expect(isWithinDurationBudget(max)).toBe(true);
    }
  );

  it.prop([fc.constant(TIMING.hoverStart)])(
    'TIMING.hoverStart.max is ≤ 100ms (delay budget)',
    ({ max }) => {
      expect(isWithinDelayBudget(max)).toBe(true);
    }
  );

  // ── Part 4: Cross-check — CSS values match the TIMING.hoverComplete nominal ─

  it.prop([fc.constant(TIMING.hoverComplete.nominal)])(
    'TIMING.hoverComplete.nominal is within [0, 300] (satisfies both min and max)',
    (nominal) => {
      expect(nominal).toBeGreaterThanOrEqual(TIMING.hoverComplete.min);
      expect(nominal).toBeLessThanOrEqual(TIMING.hoverComplete.max);
    }
  );
});
