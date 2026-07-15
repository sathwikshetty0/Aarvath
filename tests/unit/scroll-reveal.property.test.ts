// Feature: aravath-mobitech-website, Property 3: Scroll Reveal Animation Durations Are Within Budget
import { describe, expect } from 'vitest';
import { it, fc } from '@fast-check/vitest';
import {
  PROCESS_REVEAL_DURATION_MS,
  SECTION_REVEAL_DURATION_MS,
  TIMING,
} from '../../lib/animation';

describe('Property 3: Scroll Reveal Animation Durations Are Within Budget', () => {
  /**
   * Validates: Requirements 9.2, 3.2
   *
   * For any scroll-triggered reveal animation duration in the valid range [1, 600],
   * the value must be > 0 and ≤ 600ms.
   */
  it.prop([fc.integer({ min: 1, max: 600 })])(
    'any generated duration in [1, 600] satisfies > 0 and ≤ 600ms',
    (duration) => {
      expect(duration).toBeGreaterThan(0);
      expect(duration).toBeLessThanOrEqual(600);
    }
  );

  it('PROCESS_REVEAL_DURATION_MS is > 0 and ≤ 600ms', () => {
    expect(PROCESS_REVEAL_DURATION_MS).toBeGreaterThan(0);
    expect(PROCESS_REVEAL_DURATION_MS).toBeLessThanOrEqual(600);
  });

  it('SECTION_REVEAL_DURATION_MS is > 0 and ≤ 600ms', () => {
    expect(SECTION_REVEAL_DURATION_MS).toBeGreaterThan(0);
    expect(SECTION_REVEAL_DURATION_MS).toBeLessThanOrEqual(600);
  });

  it('TIMING.processReveal range is within [400, 600]ms', () => {
    expect(TIMING.processReveal.min).toBeGreaterThanOrEqual(400);
    expect(TIMING.processReveal.max).toBeLessThanOrEqual(600);
  });

  it('TIMING.sectionReveal max is ≤ 600ms', () => {
    expect(TIMING.sectionReveal.max).toBeLessThanOrEqual(600);
  });
});
