/**
 * tests/unit/color.test.ts
 *
 * Unit tests for lib/color.ts — wcagContrastRatio utility.
 *
 * Validates:
 *   - Requirement 11.1: body text contrast ≥ 4.5:1
 *   - Requirement 11.2: display heading contrast ≥ 3:1
 *
 * Design tokens (from styles/tokens.css):
 *   --color-bg-primary:   hsl(220, 20%, 7%)   ← dominant background
 *   --color-text-primary: hsl(210, 15%, 92%)  ← body / heading text
 *   --color-bg-secondary: hsl(220, 18%, 11%)
 *   --color-bg-card:      hsl(220, 16%, 13%)
 *   --color-text-muted:   hsl(210, 10%, 60%)
 */

import { describe, it, expect } from 'vitest';
import { wcagContrastRatio } from '../../lib/color';

// ---------------------------------------------------------------------------
// Design token constants — mirrors styles/tokens.css exactly
// ---------------------------------------------------------------------------

const COLOR_BG_PRIMARY   = 'hsl(220, 20%, 7%)';
const COLOR_BG_SECONDARY = 'hsl(220, 18%, 11%)';
const COLOR_BG_CARD      = 'hsl(220, 16%, 13%)';
const COLOR_TEXT_PRIMARY = 'hsl(210, 15%, 92%)';
const COLOR_TEXT_MUTED   = 'hsl(210, 10%, 60%)';

// ---------------------------------------------------------------------------
// Requirement 11.1 — body text ≥ 4.5:1
// ---------------------------------------------------------------------------

describe('Requirement 11.1: body text contrast ≥ 4.5:1', () => {
  it('--color-text-primary on --color-bg-primary meets 4.5:1', () => {
    const ratio = wcagContrastRatio(COLOR_TEXT_PRIMARY, COLOR_BG_PRIMARY);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('--color-text-primary on --color-bg-secondary meets 4.5:1', () => {
    const ratio = wcagContrastRatio(COLOR_TEXT_PRIMARY, COLOR_BG_SECONDARY);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });

  it('--color-text-primary on --color-bg-card meets 4.5:1', () => {
    const ratio = wcagContrastRatio(COLOR_TEXT_PRIMARY, COLOR_BG_CARD);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});

// ---------------------------------------------------------------------------
// Requirement 11.2 — display heading (large text) ≥ 3:1
// ---------------------------------------------------------------------------

describe('Requirement 11.2: display heading contrast ≥ 3:1', () => {
  // Display headings (H1/H2) use --color-text-primary against --color-bg-primary
  it('display heading colour on --color-bg-primary meets 3:1', () => {
    const ratio = wcagContrastRatio(COLOR_TEXT_PRIMARY, COLOR_BG_PRIMARY);
    expect(ratio).toBeGreaterThanOrEqual(3.0);
  });

  it('display heading colour on --color-bg-secondary meets 3:1', () => {
    const ratio = wcagContrastRatio(COLOR_TEXT_PRIMARY, COLOR_BG_SECONDARY);
    expect(ratio).toBeGreaterThanOrEqual(3.0);
  });
});

// ---------------------------------------------------------------------------
// wcagContrastRatio — correctness and symmetry
// ---------------------------------------------------------------------------

describe('wcagContrastRatio — mathematical correctness', () => {
  it('pure white (#ffffff) vs pure black (#000000) is 21:1', () => {
    const ratio = wcagContrastRatio('#ffffff', '#000000');
    expect(ratio).toBeCloseTo(21, 1);
  });

  it('same colour against itself returns 1:1', () => {
    const ratio = wcagContrastRatio('#aabbcc', '#aabbcc');
    expect(ratio).toBeCloseTo(1, 5);
  });

  it('contrast ratio is symmetric (fg/bg order does not matter)', () => {
    const a = wcagContrastRatio(COLOR_TEXT_PRIMARY, COLOR_BG_PRIMARY);
    const b = wcagContrastRatio(COLOR_BG_PRIMARY, COLOR_TEXT_PRIMARY);
    expect(a).toBeCloseTo(b, 10);
  });

  it('ratio is always ≥ 1', () => {
    const pairs: [string, string][] = [
      [COLOR_TEXT_PRIMARY, COLOR_BG_PRIMARY],
      [COLOR_TEXT_MUTED,   COLOR_BG_PRIMARY],
      ['#ff0000',          '#00ff00'],
      ['#000000',          '#ffffff'],
    ];
    for (const [fg, bg] of pairs) {
      expect(wcagContrastRatio(fg, bg)).toBeGreaterThanOrEqual(1);
    }
  });

  it('accepts short hex (#rgb) notation', () => {
    // #fff == #ffffff, #000 == #000000
    const ratio = wcagContrastRatio('#fff', '#000');
    expect(ratio).toBeCloseTo(21, 1);
  });

  it('hex and equivalent HSL produce the same luminance (near-white)', () => {
    // hsl(0, 0%, 100%) ≡ #ffffff
    const hexRatio = wcagContrastRatio('#ffffff', '#000000');
    const hslRatio = wcagContrastRatio('hsl(0, 0%, 100%)', '#000000');
    expect(hslRatio).toBeCloseTo(hexRatio, 1);
  });

  it('muted text on dark background still returns a defined ratio', () => {
    const ratio = wcagContrastRatio(COLOR_TEXT_MUTED, COLOR_BG_PRIMARY);
    expect(typeof ratio).toBe('number');
    expect(ratio).toBeGreaterThanOrEqual(1);
  });
});

// ---------------------------------------------------------------------------
// Error handling — invalid inputs
// ---------------------------------------------------------------------------

describe('wcagContrastRatio — invalid input handling', () => {
  it('throws on an unsupported colour format (rgb() not implemented)', () => {
    expect(() => wcagContrastRatio('rgb(255,0,0)', '#000000')).toThrow();
  });

  it('throws on a malformed hex string', () => {
    expect(() => wcagContrastRatio('#gghhii', '#000000')).toThrow();
  });

  it('throws on a malformed HSL string (missing % signs)', () => {
    expect(() => wcagContrastRatio('hsl(220, 20, 7)', '#000000')).toThrow();
  });
});
