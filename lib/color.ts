/**
 * lib/color.ts — WCAG colour contrast utilities
 *
 * Implements the WCAG 2.1 relative luminance formula and contrast ratio
 * calculation. Supports HSL strings ("hsl(H, S%, L%)") and hex strings
 * ("#rrggbb" or "#rgb").
 *
 * References:
 *   https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 *   https://www.w3.org/TR/WCAG21/#dfn-contrast-ratio
 */

// ---------------------------------------------------------------------------
// Internal: parse colour strings to [r, g, b] in 0–255 range
// ---------------------------------------------------------------------------

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();

  if (!/^[0-9a-fA-F]+$/.test(clean)) {
    throw new Error(`Invalid hex colour: "${hex}" — non-hexadecimal characters found`);
  }

  let r: number, g: number, b: number;

  if (clean.length === 3) {
    r = parseInt(clean[0] + clean[0], 16);
    g = parseInt(clean[1] + clean[1], 16);
    b = parseInt(clean[2] + clean[2], 16);
  } else if (clean.length === 6) {
    r = parseInt(clean.slice(0, 2), 16);
    g = parseInt(clean.slice(2, 4), 16);
    b = parseInt(clean.slice(4, 6), 16);
  } else {
    throw new Error(`Invalid hex colour: "${hex}" — must be 3 or 6 hex digits`);
  }

  return [r, g, b];
}

/**
 * Convert HSL to RGB.
 * Accepts h ∈ [0, 360), s ∈ [0, 1], l ∈ [0, 1].
 * Returns [r, g, b] in 0–255 range.
 */
function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;

  let r = 0, g = 0, b = 0;

  if (h < 60)       { r = c; g = x; b = 0; }
  else if (h < 120) { r = x; g = c; b = 0; }
  else if (h < 180) { r = 0; g = c; b = x; }
  else if (h < 240) { r = 0; g = x; b = c; }
  else if (h < 300) { r = x; g = 0; b = c; }
  else              { r = c; g = 0; b = x; }

  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255),
  ];
}

/**
 * Parse an HSL string of the form "hsl(H, S%, L%)" into [r, g, b] 0–255.
 * Handles optional spaces around commas and/or parentheses.
 */
function parseHsl(hsl: string): [number, number, number] {
  const match = hsl.match(
    /hsl\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)/i
  );
  if (!match) {
    throw new Error(`Invalid HSL colour string: "${hsl}"`);
  }
  const h = parseFloat(match[1]);
  const s = parseFloat(match[2]) / 100;
  const l = parseFloat(match[3]) / 100;
  return hslToRgb(h, s, l);
}

// ---------------------------------------------------------------------------
// Internal: parse any supported colour string to [r, g, b]
// ---------------------------------------------------------------------------

function parseColor(color: string): [number, number, number] {
  const trimmed = color.trim();
  if (trimmed.startsWith('#')) {
    return hexToRgb(trimmed);
  }
  if (/^hsl\(/i.test(trimmed)) {
    return parseHsl(trimmed);
  }
  throw new Error(
    `Unsupported colour format: "${color}". Accepted formats: "#rrggbb", "#rgb", "hsl(H, S%, L%)".`
  );
}

// ---------------------------------------------------------------------------
// Internal: WCAG relative luminance
// ---------------------------------------------------------------------------

/**
 * Linearise a single 8-bit channel value per the WCAG formula.
 */
function linearise(channel8bit: number): number {
  const c = channel8bit / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

/**
 * Compute WCAG relative luminance for an RGB triplet (0–255).
 * L = 0.2126·R + 0.7152·G + 0.0722·B  (linearised channels)
 */
function relativeLuminance(r: number, g: number, b: number): number {
  return 0.2126 * linearise(r) + 0.7152 * linearise(g) + 0.0722 * linearise(b);
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Compute the WCAG 2.1 contrast ratio between two colours.
 *
 * @param fg - Foreground colour as "#rrggbb", "#rgb", or "hsl(H, S%, L%)"
 * @param bg - Background colour in the same formats
 * @returns Contrast ratio ≥ 1 (e.g. 4.5 for WCAG AA body text)
 */
export function wcagContrastRatio(fg: string, bg: string): number {
  const [fgR, fgG, fgB] = parseColor(fg);
  const [bgR, bgG, bgB] = parseColor(bg);

  const l1 = relativeLuminance(fgR, fgG, fgB);
  const l2 = relativeLuminance(bgR, bgG, bgB);

  const lighter = Math.max(l1, l2);
  const darker  = Math.min(l1, l2);

  return (lighter + 0.05) / (darker + 0.05);
}
