// Feature: aravath-mobitech-website, Property 2: Nav Visibility Matches Scroll Position
import { describe, expect, vi, beforeEach } from 'vitest';
import { it, fc } from '@fast-check/vitest';
import type { ScrollState } from '../../types';

/**
 * Installs a mock IntersectionObserver on `global` that acts as a constructor.
 * Returns a getter to retrieve the latest registered callback.
 */
function installMockIntersectionObserver() {
  const mockObserve = vi.fn();
  const mockDisconnect = vi.fn();
  const mockUnobserve = vi.fn();

  // Must use a real function (not arrow) so it works as `new IntersectionObserver(...)`
  const MockIO = vi.fn(function (
    this: IntersectionObserver,
    callback: IntersectionObserverCallback
  ) {
    (this as unknown as { _callback: IntersectionObserverCallback })._callback = callback;
    this.observe = mockObserve;
    this.disconnect = mockDisconnect;
    this.unobserve = mockUnobserve;
    (this as unknown as { root: null }).root = null;
    (this as unknown as { rootMargin: string }).rootMargin = '';
    (this as unknown as { thresholds: number[] }).thresholds = [];
    this.takeRecords = () => [];
  });

  global.IntersectionObserver = MockIO as unknown as typeof IntersectionObserver;

  /** Returns the callback passed to the last IntersectionObserver constructor call */
  function getLastCallback(): ((entries: Partial<IntersectionObserverEntry>[]) => void) | null {
    const calls = MockIO.mock.instances;
    if (calls.length === 0) return null;
    const lastInstance = calls[calls.length - 1] as unknown as {
      _callback: (entries: Partial<IntersectionObserverEntry>[]) => void;
    };
    return lastInstance._callback ?? null;
  }

  return { MockIO, mockObserve, mockDisconnect, getLastCallback };
}

describe('Property 2: Nav Visibility Matches Scroll Position', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it.prop([fc.boolean()])(
    'openingBottomAboveViewport equals !isIntersecting for all scroll states',
    async (isIntersecting) => {
      const { getLastCallback } = installMockIntersectionObserver();

      // Import after mocking to pick up the mock
      const { createOpeningSentinel } = await import('../../lib/scroll');

      let capturedState: ScrollState | null = null;
      const sentinel = document.createElement('div');
      document.body.appendChild(sentinel);

      const observer = createOpeningSentinel(sentinel, (state) => {
        capturedState = state;
      });

      // Fire the intersection callback with the generated boolean
      const callback = getLastCallback();
      if (callback) {
        callback([{ isIntersecting }]);
      }

      if (capturedState !== null) {
        expect((capturedState as ScrollState).openingBottomAboveViewport).toBe(!isIntersecting);
      }

      observer.disconnect();
      document.body.removeChild(sentinel);
    }
  );

  it('nav is visible when opening section is above viewport (not intersecting)', async () => {
    const { getLastCallback } = installMockIntersectionObserver();

    const { createOpeningSentinel } = await import('../../lib/scroll');
    const states: ScrollState[] = [];
    const sentinel = document.createElement('div');
    document.body.appendChild(sentinel);

    const observer = createOpeningSentinel(sentinel, (s) => states.push(s));

    const callback = getLastCallback()!;

    // Opening section scrolled above viewport: not intersecting → nav visible
    callback([{ isIntersecting: false }]);
    expect(states.at(-1)?.openingBottomAboveViewport).toBe(true);

    // Opening section visible: intersecting → nav hidden
    callback([{ isIntersecting: true }]);
    expect(states.at(-1)?.openingBottomAboveViewport).toBe(false);
    observer.disconnect();

    document.body.removeChild(sentinel);
  });
});
