import { afterEach, expect, it, vi } from 'vitest';
import { productPixelRatio } from '@/lib/product-resolution';

afterEach(() => vi.unstubAllGlobals());

it.each([[390, 844], [844, 390], [430, 932]])(
  'uses native 3x resolution on a %i x %i phone',
  (width, height) => {
    vi.stubGlobal('innerWidth', width);
    vi.stubGlobal('devicePixelRatio', 3);
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    expect(productPixelRatio(width, height, 1.65)).toBe(3);
    expect(productPixelRatio(width, height, 2)).toBe(3);
  },
);

it('limits drawing buffer size on large touchscreens', () => {
  vi.stubGlobal('devicePixelRatio', 3);
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const ratio = productPixelRatio(1024, 1366, 2);
  expect(ratio).toBeGreaterThan(1);
  expect(Math.floor(1024 * ratio) * Math.floor(1366 * ratio)).toBeLessThanOrEqual(3_700_000);
});

it('keeps existing laptop limits and avoids upscaling 1x displays', () => {
  vi.stubGlobal('innerWidth', 1440);
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  vi.stubGlobal('devicePixelRatio', 2);
  expect(productPixelRatio(1440, 900, 1.65)).toBe(1.65);
  expect(productPixelRatio(1440, 900, 2)).toBe(2);
  vi.stubGlobal('devicePixelRatio', 1);
  expect(productPixelRatio(1440, 900, 2)).toBe(1);
});
