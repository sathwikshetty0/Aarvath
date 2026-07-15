'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * useScrollReveal — attaches an IntersectionObserver to the returned ref and
 * returns `isVisible` once the element has entered the viewport.
 *
 * Automatically respects `prefers-reduced-motion`: when reduced motion is
 * active the hook returns `true` immediately (no observer created), satisfying
 * Requirements 9.5 / 11.5.
 *
 * @param threshold  Intersection ratio that triggers visibility (0–1).
 * @returns          [ref to attach to the element, isVisible boolean]
 */
export function useScrollReveal<T extends Element = HTMLElement>(
  threshold: number = 0.15
): [React.RefObject<T>, boolean] {
  const ref = useRef<T>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Respect prefers-reduced-motion — show immediately, no observer needed
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, isVisible];
}
