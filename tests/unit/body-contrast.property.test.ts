// Feature: aravath-mobitech-website, Property 17: Body Text Colour Contrast Ratio Meets WCAG AA (4.5:1)
import { describe, expect } from 'vitest';
import { it, fc } from '@fast-check/vitest';
import { wcagContrastRatio } from '../../lib/color';

/**
 * **Validates: Requirements 11.1**
 *
 * Property 17: Body Text Colour Contrast Ratio Meets WCAG AA (4.5:1)
 *
 * The design uses `--color-text-primary: hsl(210, 15%, 92%)` (near-white, L≈92%)
 * over dark backgrounds with HSL lightness ≤ 15%.
 *
 * For any background with L ∈ [0%, 15%] (the design's dominant dark range),
 * the contrast ratio against the text-primary colour must be ≥ 4.5:1 to
 * satisfy WCAG 2.1 Level AA for normal body text.
 */

const TEXT_PRIMARY = 'hsl(210, 15%, 92%)';  // --color-text-primary
const BG_PRIMARY   = 'hsl(220, 20%, 7%)';   // --color-bg-primary (L=7%)

describe('Property 17: Body Text Colour Contrast Ratio Meets WCAG AA (4.5:1)', () => {

  // -------------------------------------------------------------------------
  // Property test: any background with HSL lightness ≤ 15% passes WCAG AA
  // -------------------------------------------------------------------------
  it.prop([fc.record({ l: fc.integer({ min: 0, max: 15 }) })])(
    'wcagContrastRatio ≥ 4.5 for text-primary over any background with L ∈ [0%, 15%]',
    ({ l }) => {
      const bg = `hsl(220, 20%, ${l}%)`;
      const ratio = wcagContrastRatio(TEXT_PRIMARY, bg);
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    }
  );

  // -------------------------------------------------------------------------
  // Deterministic test: actual design token pair from tokens.css
  // -------------------------------------------------------------------------
  it('actual design tokens --color-text-primary over --color-bg-primary meet WCAG AA (4.5:1)', () => {
    const ratio = wcagContrastRatio(TEXT_PRIMARY, BG_PRIMARY);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  // -------------------------------------------------------------------------
  // Deterministic test: boundary value — L=15% (the maximum allowed dark bg)
  // -------------------------------------------------------------------------
  it('text-primary over L=15% background still meets WCAG AA (4.5:1)', () => {
    const bg = 'hsl(220, 20%, 15%)';
    const ratio = wcagContrastRatio(TEXT_PRIMARY, bg);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  // -------------------------------------------------------------------------
  // Deterministic test: L=0% (pure black hue) — maximum contrast end
  // -------------------------------------------------------------------------
  it('text-primary over L=0% background meets WCAG AA (4.5:1)', () => {
    const bg = 'hsl(220, 20%, 0%)';
    const ratio = wcagContrastRatio(TEXT_PRIMARY, bg);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

});
