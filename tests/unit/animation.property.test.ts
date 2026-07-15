// Feature: aravath-mobitech-website, Property 1: Animation Timing Values Are Within Spec Ranges
import { describe, expect } from 'vitest';
import { it, fc } from '@fast-check/vitest';
import {
  TIMING,
  OPENING_DELAY_1_MS,
  OPENING_DELAY_2_MS,
  OPENING_FADE_DURATION_MS,
  PROCESS_REVEAL_DURATION_MS,
} from '../../lib/animation';

/**
 * **Validates: Requirements 1.3, 1.4, 3.2**
 *
 * Property 1: Animation Timing Values Are Within Spec Ranges
 *
 * Each TIMING entry has { min, max, nominal }. The spec mandates:
 *   openingDelay1  ∈ [1000, 1500]
 *   openingDelay2  ∈ [2000, 2500]
 *   openingFade    ∈ [600,  800]
 *   processReveal  ∈ [400,  600]
 *
 * Flat constants:
 *   OPENING_DELAY_1_MS        = openingDelay1.nominal         → must ∈ [1000, 1500]
 *   OPENING_FADE_DURATION_MS  = openingFade.nominal           → must ∈ [600, 800]
 *   PROCESS_REVEAL_DURATION_MS= processReveal.nominal         → must ∈ [400, 600]
 *   OPENING_DELAY_2_MS        = openingDelay1.nominal
 *                               + openingDelay2.nominal       → cumulative total;
 *                               openingDelay2 addend must ∈ [2000, 2500]
 */

// ---------------------------------------------------------------------------
// Spec bounds — the canonical ranges from the requirements
// ---------------------------------------------------------------------------
const SPEC = {
  openingDelay1:  { lo: 1000, hi: 1500 },
  openingDelay2:  { lo: 2000, hi: 2500 },
  openingFade:    { lo: 600,  hi: 800  },
  processReveal:  { lo: 400,  hi: 600  },
} as const;

// ---------------------------------------------------------------------------
// Helper: assert a value is within a closed interval
// ---------------------------------------------------------------------------
function inRange(value: number, lo: number, hi: number): boolean {
  return value >= lo && value <= hi;
}

// ---------------------------------------------------------------------------
// TIMING object — structural correctness of { min, max, nominal }
// ---------------------------------------------------------------------------
describe('Property 1: Animation Timing Values Are Within Spec Ranges', () => {

  // -- openingDelay1 ---------------------------------------------------------

  it.prop([
    fc.record({
      min:     fc.constant(TIMING.openingDelay1.min),
      max:     fc.constant(TIMING.openingDelay1.max),
      nominal: fc.constant(TIMING.openingDelay1.nominal),
    }),
  ])(
    'TIMING.openingDelay1 min/max/nominal are all within [1000, 1500]',
    ({ min, max, nominal }) => {
      expect(inRange(min,     SPEC.openingDelay1.lo, SPEC.openingDelay1.hi)).toBe(true);
      expect(inRange(max,     SPEC.openingDelay1.lo, SPEC.openingDelay1.hi)).toBe(true);
      expect(inRange(nominal, SPEC.openingDelay1.lo, SPEC.openingDelay1.hi)).toBe(true);
    }
  );

  // -- openingDelay2 ---------------------------------------------------------

  it.prop([
    fc.record({
      min:     fc.constant(TIMING.openingDelay2.min),
      max:     fc.constant(TIMING.openingDelay2.max),
      nominal: fc.constant(TIMING.openingDelay2.nominal),
    }),
  ])(
    'TIMING.openingDelay2 min/max/nominal are all within [2000, 2500]',
    ({ min, max, nominal }) => {
      expect(inRange(min,     SPEC.openingDelay2.lo, SPEC.openingDelay2.hi)).toBe(true);
      expect(inRange(max,     SPEC.openingDelay2.lo, SPEC.openingDelay2.hi)).toBe(true);
      expect(inRange(nominal, SPEC.openingDelay2.lo, SPEC.openingDelay2.hi)).toBe(true);
    }
  );

  // -- openingFade -----------------------------------------------------------

  it.prop([
    fc.record({
      min:     fc.constant(TIMING.openingFade.min),
      max:     fc.constant(TIMING.openingFade.max),
      nominal: fc.constant(TIMING.openingFade.nominal),
    }),
  ])(
    'TIMING.openingFade min/max/nominal are all within [600, 800]',
    ({ min, max, nominal }) => {
      expect(inRange(min,     SPEC.openingFade.lo, SPEC.openingFade.hi)).toBe(true);
      expect(inRange(max,     SPEC.openingFade.lo, SPEC.openingFade.hi)).toBe(true);
      expect(inRange(nominal, SPEC.openingFade.lo, SPEC.openingFade.hi)).toBe(true);
    }
  );

  // -- processReveal ---------------------------------------------------------

  it.prop([
    fc.record({
      min:     fc.constant(TIMING.processReveal.min),
      max:     fc.constant(TIMING.processReveal.max),
      nominal: fc.constant(TIMING.processReveal.nominal),
    }),
  ])(
    'TIMING.processReveal min/max/nominal are all within [400, 600]',
    ({ min, max, nominal }) => {
      expect(inRange(min,     SPEC.processReveal.lo, SPEC.processReveal.hi)).toBe(true);
      expect(inRange(max,     SPEC.processReveal.lo, SPEC.processReveal.hi)).toBe(true);
      expect(inRange(nominal, SPEC.processReveal.lo, SPEC.processReveal.hi)).toBe(true);
    }
  );

  // -- Structural invariant: min ≤ nominal ≤ max for every checked entry ----

  it.prop([
    fc.record({
      openingDelay1: fc.record({
        min:     fc.constant(TIMING.openingDelay1.min),
        max:     fc.constant(TIMING.openingDelay1.max),
        nominal: fc.constant(TIMING.openingDelay1.nominal),
      }),
      openingDelay2: fc.record({
        min:     fc.constant(TIMING.openingDelay2.min),
        max:     fc.constant(TIMING.openingDelay2.max),
        nominal: fc.constant(TIMING.openingDelay2.nominal),
      }),
      openingFade: fc.record({
        min:     fc.constant(TIMING.openingFade.min),
        max:     fc.constant(TIMING.openingFade.max),
        nominal: fc.constant(TIMING.openingFade.nominal),
      }),
      processReveal: fc.record({
        min:     fc.constant(TIMING.processReveal.min),
        max:     fc.constant(TIMING.processReveal.max),
        nominal: fc.constant(TIMING.processReveal.nominal),
      }),
    }),
  ])(
    'TIMING entries satisfy min ≤ nominal ≤ max for all spec-constrained fields',
    (timing) => {
      for (const key of ['openingDelay1', 'openingDelay2', 'openingFade', 'processReveal'] as const) {
        const { min, max, nominal } = timing[key];
        expect(min).toBeLessThanOrEqual(nominal);
        expect(nominal).toBeLessThanOrEqual(max);
      }
    }
  );

  // ---------------------------------------------------------------------------
  // Flat exported constants
  // ---------------------------------------------------------------------------

  it.prop([fc.constant(OPENING_DELAY_1_MS)])(
    'OPENING_DELAY_1_MS is within [1000, 1500]',
    (ms) => {
      expect(inRange(ms, SPEC.openingDelay1.lo, SPEC.openingDelay1.hi)).toBe(true);
    }
  );

  it.prop([fc.constant(OPENING_FADE_DURATION_MS)])(
    'OPENING_FADE_DURATION_MS is within [600, 800]',
    (ms) => {
      expect(inRange(ms, SPEC.openingFade.lo, SPEC.openingFade.hi)).toBe(true);
    }
  );

  it.prop([fc.constant(PROCESS_REVEAL_DURATION_MS)])(
    'PROCESS_REVEAL_DURATION_MS is within [400, 600]',
    (ms) => {
      expect(inRange(ms, SPEC.processReveal.lo, SPEC.processReveal.hi)).toBe(true);
    }
  );

  /**
   * OPENING_DELAY_2_MS is a cumulative value: openingDelay1.nominal + openingDelay2.nominal.
   * We verify the openingDelay2 addend (i.e. the offset beyond the first delay)
   * falls within [2000, 2500], which is the spec range for the second-line delay increment.
   */
  it.prop([fc.constant(OPENING_DELAY_2_MS)])(
    'OPENING_DELAY_2_MS addend (minus OPENING_DELAY_1_MS) is within [2000, 2500]',
    (cumulativeMs) => {
      const secondLineAddend = cumulativeMs - OPENING_DELAY_1_MS;
      expect(inRange(secondLineAddend, SPEC.openingDelay2.lo, SPEC.openingDelay2.hi)).toBe(true);
    }
  );
});
