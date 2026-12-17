// Feature: aravath-mobitech-website, Property 16: Images Are Served in WebP or AVIF and Lazy-Loaded
// Unit test for task 14.2 — Validates: Requirements 10.4, 10.5

import React from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { act } from 'react';

// ── next/image mock ───────────────────────────────────────────────────────────
// next/image is incompatible with jsdom. We mock it to emit a plain <img>
// that faithfully forwards src, alt, loading, and className.
//
// next/image behaviour replicated here:
//   - When `priority` is NOT set, next/image adds loading="lazy" automatically.
//   - When `priority` IS set, next/image adds loading="eager" (no lazy attribute).
// Our mock mirrors this so the test validates the expected prop usage.
vi.mock('next/image', () => ({
  default: ({
    src,
    alt,
    className,
    loading: loadingProp,
    priority,
    fill: _fill,
    placeholder: _placeholder,
    blurDataURL: _blurDataURL,
    sizes: _sizes,
    width: _width,
    height: _height,
    ...rest
  }: {
    src: string;
    alt: string;
    className?: string;
    loading?: string;
    priority?: boolean;
    fill?: boolean;
    placeholder?: string;
    blurDataURL?: string;
    sizes?: string;
    width?: number;
    height?: number;
    [key: string]: unknown;
  }) => {
    // Replicate next/image lazy-loading default:
    //   - priority=true  → loading="eager"
    //   - otherwise      → loading="lazy"  (next/image default)
    const resolvedLoading = loadingProp ?? (priority ? 'eager' : 'lazy');
    return React.createElement('img', { src, alt, className, loading: resolvedLoading, ...rest });
  },
}));

// ── CSS Module mocks ──────────────────────────────────────────────────────────
vi.mock('@/components/people/PeopleSection.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/people/PersonCard.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));

// ── content/people mock ───────────────────────────────────────────────────────
// All photos use .webp or .avif to satisfy Requirement 10.4.
// None of the cards set priority=true, so next/image applies lazy loading.
vi.mock('@/content/people', () => ({
  people: [
    {
      id: 'member-1',
      name: 'Alex Rivera',
      role: 'Founder & Systems Engineer',
      education: 'Engineering',
      description: 'Fascinated by the gap between what hardware can do and what software dares to ask of it.',
      photo: '/images/people/member-1.webp',
    },
    {
      id: 'member-2',
      name: 'Priya Nair',
      role: 'Embedded Software Engineer',
      education: 'Engineering',
      description: 'Obsessed with writing firmware that fits in 32KB but still feels surprisingly smart.',
      photo: '/images/people/member-2.webp',
    },
    {
      id: 'member-3',
      name: 'Jordan Kim',
      role: 'Product & Interaction Designer',
      education: 'Engineering',
      description: "Believes the best interface is one you forget you're using within the first ten seconds.",
      photo: '/images/people/member-3.avif',  // AVIF variant to exercise that branch
    },
  ],
}));

// ── Render helper ─────────────────────────────────────────────────────────────
async function renderPeopleSection(): Promise<{
  container: HTMLDivElement;
  cleanup: () => void;
}> {
  const { default: PeopleSection } = await import('@/components/people/PeopleSection');
  const container = document.createElement('div');
  document.body.appendChild(container);

  const root = createRoot(container);
  await act(async () => {
    root.render(React.createElement(PeopleSection));
  });

  return {
    container,
    cleanup: () => {
      act(() => {
        root.unmount();
      });
      document.body.removeChild(container);
    },
  };
}

// ── Tests ─────────────────────────────────────────────────────────────────────
describe('Property 16: Images Are Served in WebP or AVIF and Lazy-Loaded', () => {
  beforeAll(() => {
    // IntersectionObserver stub — required by PeopleSectionClient's useScrollReveal
    global.IntersectionObserver = class MockIntersectionObserver {
      constructor(_callback: IntersectionObserverCallback, _options?: IntersectionObserverInit) {}
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords(): IntersectionObserverEntry[] { return []; }
      readonly root = null;
      readonly rootMargin = '';
      readonly thresholds = [];
    } as unknown as typeof IntersectionObserver;

    // jsdom requires a matchMedia stub
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  afterEach(() => {
    vi.resetModules();
  });

  // ── Property 16a: Image format — Requirement 10.4 ──────────────────────────
  it('all <img> src attributes end with .webp or .avif', async () => {
    const { container, cleanup } = await renderPeopleSection();
    try {
      const imgs = Array.from(container.querySelectorAll<HTMLImageElement>('img'));

      // Guard: there must be at least one image rendered
      expect(imgs.length).toBeGreaterThan(0);

      for (const img of imgs) {
        const src = img.getAttribute('src') ?? '';
        const isWebP = src.endsWith('.webp');
        const isAVIF = src.endsWith('.avif');
        expect(
          isWebP || isAVIF,
          `Expected src "${src}" to end with .webp or .avif`
        ).toBe(true);
      }
    } finally {
      cleanup();
    }
  });

  it('renders all three valid team member photos', async () => {
    const { container, cleanup } = await renderPeopleSection();
    try {
      const imgs = container.querySelectorAll<HTMLImageElement>('img');
      expect(imgs).toHaveLength(3);
    } finally {
      cleanup();
    }
  });

  it('at least one photo uses .webp format', async () => {
    const { container, cleanup } = await renderPeopleSection();
    try {
      const imgs = Array.from(container.querySelectorAll<HTMLImageElement>('img'));
      const webpImages = imgs.filter((img) =>
        (img.getAttribute('src') ?? '').endsWith('.webp')
      );
      expect(webpImages.length).toBeGreaterThan(0);
    } finally {
      cleanup();
    }
  });

  it('at least one photo uses .avif format', async () => {
    const { container, cleanup } = await renderPeopleSection();
    try {
      const imgs = Array.from(container.querySelectorAll<HTMLImageElement>('img'));
      const avifImages = imgs.filter((img) =>
        (img.getAttribute('src') ?? '').endsWith('.avif')
      );
      expect(avifImages.length).toBeGreaterThan(0);
    } finally {
      cleanup();
    }
  });

  // ── Property 16b: Lazy loading — Requirement 10.5 ─────────────────────────
  //
  // next/image applies loading="lazy" to all <img> that do NOT have the
  // `priority` prop set. PersonCard does NOT set priority, so every team
  // member photo is expected to carry loading="lazy".
  //
  // At a 375px viewport the People Section is well below the fold, so all
  // these images are outside the initial viewport. The test verifies that
  // the mock (mirroring next/image behaviour) produces loading="lazy".

  it('all <img> elements have loading="lazy" (non-priority images)', async () => {
    const { container, cleanup } = await renderPeopleSection();
    try {
      const imgs = Array.from(container.querySelectorAll<HTMLImageElement>('img'));

      expect(imgs.length).toBeGreaterThan(0);

      for (const img of imgs) {
        expect(
          img.getAttribute('loading'),
          `Expected img[src="${img.getAttribute('src')}"] to have loading="lazy"`
        ).toBe('lazy');
      }
    } finally {
      cleanup();
    }
  });

  it('no <img> element has loading="eager" when priority is not set', async () => {
    const { container, cleanup } = await renderPeopleSection();
    try {
      const imgs = Array.from(container.querySelectorAll<HTMLImageElement>('img'));
      const eagerImages = imgs.filter((img) => img.getAttribute('loading') === 'eager');
      expect(
        eagerImages,
        'No non-priority image should have loading="eager"'
      ).toHaveLength(0);
    } finally {
      cleanup();
    }
  });

  // ── Property 16c: PersonCard passes correct props to next/image ───────────
  //
  // This verifies prop-level correctness: PersonCard must supply a src whose
  // value ends with .webp or .avif, and must NOT set priority (so lazy loading
  // is inherited from next/image's default behaviour).

  it('PersonCard renders an <img> with src ending in .webp or .avif', async () => {
    const { default: PersonCard } = await import('@/components/people/PersonCard');
    const member = {
      id: 'test-member',
      name: 'Test Person',
      role: 'Engineer',
      education: 'Engineering',
      description: 'Enjoys testing.',
      photo: '/images/people/test.webp',
    };

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    try {
      await act(async () => {
        root.render(React.createElement(PersonCard, { member }));
      });

      const img = container.querySelector<HTMLImageElement>('img');
      expect(img).not.toBeNull();

      const src = img!.getAttribute('src') ?? '';
      expect(src.endsWith('.webp') || src.endsWith('.avif')).toBe(true);
    } finally {
      act(() => { root.unmount(); });
      document.body.removeChild(container);
    }
  });

  it('PersonCard renders an <img> with loading="lazy" (no priority set)', async () => {
    const { default: PersonCard } = await import('@/components/people/PersonCard');
    const member = {
      id: 'test-member',
      name: 'Test Person',
      role: 'Engineer',
      education: 'Engineering',
      description: 'Enjoys testing.',
      photo: '/images/people/test.avif',
    };

    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    try {
      await act(async () => {
        root.render(React.createElement(PersonCard, { member }));
      });

      const img = container.querySelector<HTMLImageElement>('img');
      expect(img).not.toBeNull();
      expect(img!.getAttribute('loading')).toBe('lazy');
    } finally {
      act(() => { root.unmount(); });
      document.body.removeChild(container);
    }
  });
});
