// Feature: aravath-mobitech-website, Property 18: Display Text Colour Contrast Ratio Meets WCAG AA Large Text (3:1)
import { describe, expect, it } from 'vitest';
import { fc } from '@fast-check/vitest';
import { it as itProp } from '@fast-check/vitest';
import { wcagContrastRatio } from '../../lib/color';

/**
 * **Validates: Requirements 11.2**
 *
 * Property 18: Display Text Colour Contrast Ratio Meets WCAG AA Large Text (3:1)
 *
 * The design uses `--color-text-primary: hsl(210, 15%, 92%)` for H1/H2 display
 * headings (rendered using `--font-display`) over dark backgrounds with HSL
 * lightness ≤ 15%.
 *
 * For any background with L ∈ [0%, 15%] (the design's dominant dark range),
 * the contrast ratio against the display heading colour must be ≥ 3.0:1 to
 * satisfy WCAG 2.1 Level AA for large text (≥ 18pt regular or ≥ 14pt bold).
 */

const DISPLAY_FG = 'hsl(210, 15%, 92%)';  // --color-text-primary, used for H1/H2 --font-display
const BG_PRIMARY = 'hsl(220, 20%, 7%)';   // --color-bg-primary (L=7%)

describe('Property 18: Display Text Colour Contrast Ratio Meets WCAG AA Large Text (3:1)', () => {

  // -------------------------------------------------------------------------
  // Property test: any background with HSL lightness ≤ 15% passes WCAG AA large text
  // -------------------------------------------------------------------------
  itProp.prop(
    [fc.record({ l: fc.integer({ min: 0, max: 15 }) })])(
    'wcagContrastRatio ≥ 3.0 for H1/H2 display colour over any background with L ∈ [0%, 15%]',
    ({ l }) => {
      const bg = `hsl(220, 20%, ${l}%)`;
      const ratio = wcagContrastRatio(DISPLAY_FG, bg);
      expect(ratio).toBeGreaterThanOrEqual(3.0);
    }
  );

  // -------------------------------------------------------------------------
  // Deterministic test: actual design token pair from tokens.css
  // -------------------------------------------------------------------------
  it('actual design tokens --color-text-primary over --color-bg-primary meet WCAG AA large text (3:1)', () => {
    const ratio = wcagContrastRatio(DISPLAY_FG, BG_PRIMARY);
    expect(ratio).toBeGreaterThanOrEqual(3.0);
  });

});
