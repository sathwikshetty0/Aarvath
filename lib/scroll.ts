'use client';

import { useState, useEffect } from 'react';
import type { ScrollState } from '@/types';

/**
 * Creates an IntersectionObserver that watches a sentinel element placed at
 * the bottom of the OpeningSection. When the sentinel scrolls above the
 * viewport (isIntersecting becomes false), openingBottomAboveViewport is true
 * and the Nav should become visible.
 */
export function createOpeningSentinel(
  openingEl: Element,
  onStateChange: (state: ScrollState) => void
): IntersectionObserver {
  const observer = new IntersectionObserver(
    ([entry]) => {
      onStateChange({ openingBottomAboveViewport: !entry.isIntersecting });
    },
    { threshold: 0, rootMargin: '0px' }
  );
  observer.observe(openingEl);
  return observer;
}

/**
 * React hook that returns true when the user prefers reduced motion.
 * Reads window.matchMedia and subscribes to changes.
 */
export function useReducedMotion(): boolean {
  const [reducedMotion, setReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mediaQuery.matches);

    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  return reducedMotion;
}
