// Fit a 430 x 932 phone at 3x while bounding GPU work on larger touch displays.
const MOBILE_PIXEL_BUDGET = 3_700_000;

export function productPixelRatio(
  width: number,
  height: number,
  desktopLimit: number,
) {
  const density = window.devicePixelRatio || 1;
  const mobile =
    window.innerWidth < 760 || window.matchMedia('(pointer: coarse)').matches;
  if (!mobile) return Math.min(density, desktopLimit);

  const limit = Math.sqrt(MOBILE_PIXEL_BUDGET / (width * height));
  return Math.min(density, Math.max(1, limit));
}
