import { vi } from 'vitest';

// jsdom does not perform layout or provide viewport/media observers.
vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
vi.stubGlobal('matchMedia', (media: string) => ({
  media, matches: false, onchange: null,
  addEventListener: vi.fn(), removeEventListener: vi.fn(),
  addListener: vi.fn(), removeListener: vi.fn(), dispatchEvent: vi.fn(),
}));
vi.stubGlobal('IntersectionObserver', class {
  observe() {}
  unobserve() {}
  disconnect() {}
});
vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
