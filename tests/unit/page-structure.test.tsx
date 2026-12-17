// Feature: aravath-mobitech-website, Semantic HTML Structure Tests
// Task 13.2: Write unit test — semantic HTML structure
// Requirements: 1.6, 11.6

import React from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { act } from 'react';
import type { LabEntry } from '@/types';

// ─────────────────────────────────────────────────────────────────────────────
// CSS Module mocks — every class name is proxied to itself so className
// lookups work in jsdom without loading real CSS.
// ─────────────────────────────────────────────────────────────────────────────
vi.mock('@/components/opening/OpeningSection.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/nav/Nav.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/process/ProcessSection.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/process/ProcessStage.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/focus/FocusSection.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/focus/FocusCard.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/people/PeopleSection.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/people/PersonCard.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/lab-notes/LabNotesSection.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/lab-notes/LabEntry.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/philosophy/PhilosophySection.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/philosophy/Footer.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/app/page.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/ambient/AmbientBackground.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));

// ─────────────────────────────────────────────────────────────────────────────
// lib/scroll mock — useReducedMotion returns false; sentinel is a no-op.
// ─────────────────────────────────────────────────────────────────────────────
vi.mock('@/lib/scroll', () => ({
  useReducedMotion: () => false,
  createOpeningSentinel: vi.fn(),
}));

// ─────────────────────────────────────────────────────────────────────────────
// next/image mock — renders a plain <img> forwarding all props.
// ─────────────────────────────────────────────────────────────────────────────
vi.mock('next/image', () => ({
  default: ({
    src,
    alt,
    className,
    fill: _fill,
    placeholder: _placeholder,
    blurDataURL: _blurDataURL,
    sizes: _sizes,
    width: _width,
    height: _height,
    priority,
    loading: loadingProp,
    ...rest
  }: {
    src: string;
    alt: string;
    className?: string;
    fill?: boolean;
    placeholder?: string;
    blurDataURL?: string;
    sizes?: string;
    width?: number;
    height?: number;
    priority?: boolean;
    loading?: string;
    [key: string]: unknown;
  }) => {
    const resolvedLoading = loadingProp ?? (priority ? 'eager' : 'lazy');
    return React.createElement('img', { src, alt, className, loading: resolvedLoading, ...rest });
  },
}));

// ─────────────────────────────────────────────────────────────────────────────
// content/people mock — two fully valid team members for PeopleSection.
// ─────────────────────────────────────────────────────────────────────────────
vi.mock('@/content/people', () => ({
  people: [
    {
      id: 'p1',
      name: 'Alice Tester',
      role: 'Engineer',
      education: 'Engineering',
      description: 'Loves hardware-software boundaries.',
      photo: '/images/people/alice.webp',
    },
    {
      id: 'p2',
      name: 'Bob Coder',
      role: 'Researcher',
      education: 'Engineering',
      description: 'Fascinated by embedded constraints.',
      photo: '/images/people/bob.webp',
    },
  ],
}));

// ─────────────────────────────────────────────────────────────────────────────
// lib/lab-notes mock — three valid entries so LabNotesSection renders
// <article> elements without touching the filesystem.
// ─────────────────────────────────────────────────────────────────────────────
const FIXTURE_LAB_ENTRIES: LabEntry[] = [
  {
    slug: 'first-entry',
    date: '2024-11-15',
    title: 'First Principles in Sensing',
    body: 'We examined how raw sensor data reflects physical reality.',
  },
  {
    slug: 'second-entry',
    date: '2024-10-22',
    title: 'Embedded Constraints Drive Better Design',
    body: 'Tight resource constraints on edge devices sharpen thinking.',
  },
  {
    slug: 'third-entry',
    date: '2024-09-10',
    title: 'The Design of Silence in Interfaces',
    body: 'Knowing when not to show information matters as much as what to show.',
  },
];
vi.mock('@/lib/lab-notes', () => ({
  loadLabEntries: () => FIXTURE_LAB_ENTRIES,
}));

// ─────────────────────────────────────────────────────────────────────────────
// Global stubs required by jsdom
// ─────────────────────────────────────────────────────────────────────────────
beforeAll(() => {
  // matchMedia stub — jsdom does not implement this API.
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

  // IntersectionObserver stub — required by ProcessStage and NavScrollWrapper.
  global.IntersectionObserver = class MockIntersectionObserver {
    constructor(_callback: IntersectionObserverCallback, _options?: IntersectionObserverInit) {}
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() { return []; }
    readonly root = null;
    readonly rootMargin = '';
    readonly thresholds = [];
  } as unknown as typeof IntersectionObserver;
});

// ─────────────────────────────────────────────────────────────────────────────
// Render helper
// ─────────────────────────────────────────────────────────────────────────────
async function renderComponent(element: React.ReactElement): Promise<{
  container: HTMLDivElement;
  cleanup: () => void;
}> {
  const container = document.createElement('div');
  document.body.appendChild(container);

  const root = createRoot(container);
  await act(async () => {
    root.render(element);
  });

  return {
    container,
    cleanup: () => {
      act(() => { root.unmount(); });
      document.body.removeChild(container);
    },
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// CTA-like text patterns used to detect forbidden buttons in OpeningSection
// ─────────────────────────────────────────────────────────────────────────────
const CTA_PATTERN = /sign\s*up|get\s*started|subscribe|join|learn\s*more|contact\s*us|try\s*(it\s*)?free/i;

// Brand keywords that must not appear in alt text of images in OpeningSection
const BRAND_LOGO_PATTERN = /aravath|mobitech/i;

// ═════════════════════════════════════════════════════════════════════════════
// Suite 1: OpeningSection — forbidden element assertions (Requirement 1.6)
// ═════════════════════════════════════════════════════════════════════════════
describe('OpeningSection — no forbidden elements (Requirements 1.6, 11.6)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  afterEach(() => {
    cleanup?.();
    vi.resetModules();
  });

  it('renders a <section> element', async () => {
    const { default: OpeningSection } = await import('@/components/opening/OpeningSection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(OpeningSection, { isScrolled: false })
    ));

    const section = container.querySelector('section');
    expect(section).not.toBeNull();
  });

  it('contains no <form> elements (no email signup or lead-capture form)', async () => {
    const { default: OpeningSection } = await import('@/components/opening/OpeningSection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(OpeningSection, { isScrolled: false })
    ));

    const forms = container.querySelectorAll('form');
    expect(forms.length).toBe(0);
  });

  it('contains no <input> elements (no form fields of any kind)', async () => {
    const { default: OpeningSection } = await import('@/components/opening/OpeningSection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(OpeningSection, { isScrolled: false })
    ));

    const inputs = container.querySelectorAll('input');
    expect(inputs.length).toBe(0);
  });

  it('contains no <button> elements with CTA-like text (e.g. "Sign up", "Get started", "Subscribe")', async () => {
    const { default: OpeningSection } = await import('@/components/opening/OpeningSection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(OpeningSection, { isScrolled: false })
    ));

    const buttons = Array.from(container.querySelectorAll('button'));
    const ctaButtons = buttons.filter(
      (btn) =>
        CTA_PATTERN.test(btn.textContent ?? '') ||
        CTA_PATTERN.test(btn.getAttribute('aria-label') ?? '')
    );
    expect(ctaButtons.length).toBe(0);
  });

  it('contains no <a> element with CTA-like text (no call-to-action links)', async () => {
    const { default: OpeningSection } = await import('@/components/opening/OpeningSection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(OpeningSection, { isScrolled: false })
    ));

    const anchors = Array.from(container.querySelectorAll('a'));
    const ctaAnchors = anchors.filter((a) => CTA_PATTERN.test(a.textContent ?? ''));
    expect(ctaAnchors.length).toBe(0);
  });

  it('contains no <img> with alt text containing brand keywords ("aravath" or "mobitech") — no brand logo', async () => {
    const { default: OpeningSection } = await import('@/components/opening/OpeningSection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(OpeningSection, { isScrolled: false })
    ));

    const imgs = Array.from(container.querySelectorAll('img'));
    const brandLogoImgs = imgs.filter((img) =>
      BRAND_LOGO_PATTERN.test(img.getAttribute('alt') ?? '')
    );
    expect(brandLogoImgs.length).toBe(0);
  });

  it('uses only the decorative Aarvath shield in the opening', async () => {
    const { default: OpeningSection } = await import('@/components/opening/OpeningSection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(OpeningSection, { isScrolled: false })
    ));

    // Requirement 1.6: no logo wall, hero image, email signup form, or CTA button
    const imgs = container.querySelectorAll('img');
    expect(imgs).toHaveLength(1);
    expect(imgs[0].getAttribute('src')).toContain('shield-logo.png');
    expect(imgs[0].getAttribute('alt')).toBe('');
    expect(imgs[0].closest('[aria-hidden="true"]')).not.toBeNull();
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// Suite 2: Nav component — renders <nav> semantic element (Requirement 11.6)
// ═════════════════════════════════════════════════════════════════════════════
const STANDARD_LINKS = [
  { label: 'Process',     href: '#process' },
  { label: 'Projects', href: '#coming-soon' },
  { label: 'People',      href: '#people' },
  { label: 'Lab Notes',   href: '#lab-notes' },
  { label: 'Contact',     href: '#contact' },
];

describe('Nav component — <nav> semantic element (Requirement 11.6)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  afterEach(() => {
    cleanup?.();
    vi.resetModules();
  });

  it('renders a <nav> element', async () => {
    const { default: Nav } = await import('@/components/nav/Nav');
    ({ container, cleanup } = await renderComponent(
      React.createElement(Nav, { links: STANDARD_LINKS, visible: true })
    ));

    const nav = container.querySelector('nav');
    expect(nav).not.toBeNull();
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// Suite 3: Section-level components — semantic HTML elements (Requirement 11.6)
// Each section is rendered individually to verify the semantic element it
// contributes. Together they cover <section>, <article>, and <footer>.
// ═════════════════════════════════════════════════════════════════════════════
describe('ProcessSection — renders <section> semantic element (Requirement 11.6)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  afterEach(() => {
    cleanup?.();
    vi.resetModules();
  });

  it('renders a <section> element', async () => {
    const { default: ProcessSection } = await import('@/components/process/ProcessSection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(ProcessSection)
    ));

    const section = container.querySelector('section');
    expect(section).not.toBeNull();
  });
});

describe('FocusSection — renders <section> semantic element (Requirement 11.6)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  afterEach(() => {
    cleanup?.();
    vi.resetModules();
  });

  it('renders a <section> element', async () => {
    const { default: FocusSection } = await import('@/components/focus/FocusSection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(FocusSection)
    ));

    const section = container.querySelector('section');
    expect(section).not.toBeNull();
  });
});

describe('PeopleSection — renders <section> semantic element (Requirement 11.6)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  afterEach(() => {
    cleanup?.();
    vi.resetModules();
  });

  it('renders a <section> element', async () => {
    const { default: PeopleSection } = await import('@/components/people/PeopleSection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(PeopleSection)
    ));

    const section = container.querySelector('section');
    expect(section).not.toBeNull();
  });
});

describe('LabNotesSection — renders <section> and <article> semantic elements (Requirement 11.6)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  afterEach(() => {
    cleanup?.();
    vi.resetModules();
  });

  it('renders a <section> element', async () => {
    const { default: LabNotesSection } = await import('@/components/lab-notes/LabNotesSection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(LabNotesSection)
    ));

    const section = container.querySelector('section');
    expect(section).not.toBeNull();
  });

  it('renders at least one <article> element (one per lab entry)', async () => {
    const { default: LabNotesSection } = await import('@/components/lab-notes/LabNotesSection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(LabNotesSection)
    ));

    const articles = container.querySelectorAll('article');
    expect(articles.length).toBeGreaterThan(0);
  });

  it('renders exactly one <article> per fixture entry', async () => {
    const { default: LabNotesSection } = await import('@/components/lab-notes/LabNotesSection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(LabNotesSection)
    ));

    const articles = container.querySelectorAll('article');
    expect(articles.length).toBe(FIXTURE_LAB_ENTRIES.length);
  });
});

describe('PhilosophySection — renders <section> and <footer> semantic elements (Requirement 11.6)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  afterEach(() => {
    cleanup?.();
    vi.resetModules();
  });

  it('renders a <section> element', async () => {
    const { default: PhilosophySection } = await import('@/components/philosophy/PhilosophySection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(PhilosophySection)
    ));

    const section = container.querySelector('section');
    expect(section).not.toBeNull();
  });

  it('renders a <footer> element', async () => {
    const { default: PhilosophySection } = await import('@/components/philosophy/PhilosophySection');
    ({ container, cleanup } = await renderComponent(
      React.createElement(PhilosophySection)
    ));

    const footer = container.querySelector('footer');
    expect(footer).not.toBeNull();
  });
});

// ═════════════════════════════════════════════════════════════════════════════
// Suite 4: Combined page assembly — all required semantic elements present
// Renders components into a shared wrapper that mirrors the <main> wrapper
// from page.tsx. Verifies the full set: <nav>, <main>, <section>, <article>,
// <footer> across the assembled page components.
// ═════════════════════════════════════════════════════════════════════════════
describe('Page assembly — all required semantic HTML elements present (Requirements 1.6, 11.6)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  afterEach(() => {
    cleanup?.();
    vi.resetModules();
  });

  /**
   * Render a simplified page assembly: Nav + <main> wrapping all content
   * sections. This mirrors what page.tsx produces in the browser without
   * needing the Next.js RSC pipeline or NavScrollWrapper.
   */
  async function renderPageAssembly() {
    const [
      { default: Nav },
      { default: OpeningSection },
      { default: ProcessSection },
      { default: FocusSection },
      { default: PeopleSection },
      { default: LabNotesSection },
      { default: PhilosophySection },
    ] = await Promise.all([
      import('@/components/nav/Nav'),
      import('@/components/opening/OpeningSection'),
      import('@/components/process/ProcessSection'),
      import('@/components/focus/FocusSection'),
      import('@/components/people/PeopleSection'),
      import('@/components/lab-notes/LabNotesSection'),
      import('@/components/philosophy/PhilosophySection'),
    ]);

    const assembly = React.createElement(
      React.Fragment,
      null,
      // Nav renders <nav>
      React.createElement(Nav, { links: STANDARD_LINKS, visible: true }),
      // <main> wraps all content sections (mirrors page.tsx structure)
      React.createElement(
        'main',
        null,
        React.createElement(OpeningSection, { isScrolled: false }),
        React.createElement(ProcessSection),
        React.createElement(FocusSection),
        React.createElement(PeopleSection),
        React.createElement(LabNotesSection),
        React.createElement(PhilosophySection),
      ),
    );

    return renderComponent(assembly);
  }

  it('renders a <nav> element', async () => {
    ({ container, cleanup } = await renderPageAssembly());
    expect(container.querySelector('nav')).not.toBeNull();
  });

  it('renders a <main> element', async () => {
    ({ container, cleanup } = await renderPageAssembly());
    expect(container.querySelector('main')).not.toBeNull();
  });

  it('renders at least one <section> element', async () => {
    ({ container, cleanup } = await renderPageAssembly());
    const sections = container.querySelectorAll('section');
    expect(sections.length).toBeGreaterThan(0);
  });

  it('renders multiple <section> elements (one per content section)', async () => {
    ({ container, cleanup } = await renderPageAssembly());
    // Six sections: Opening, Process, Focus, People, LabNotes, Philosophy
    const sections = container.querySelectorAll('section');
    expect(sections.length).toBeGreaterThanOrEqual(6);
  });

  it('renders at least one <article> element (from LabNotesSection)', async () => {
    ({ container, cleanup } = await renderPageAssembly());
    const articles = container.querySelectorAll('article');
    expect(articles.length).toBeGreaterThan(0);
  });

  it('renders a <footer> element (from PhilosophySection)', async () => {
    ({ container, cleanup } = await renderPageAssembly());
    expect(container.querySelector('footer')).not.toBeNull();
  });

  it('all five required semantic elements are present: <nav>, <main>, <section>, <article>, <footer>', async () => {
    ({ container, cleanup } = await renderPageAssembly());

    const nav     = container.querySelector('nav');
    const main    = container.querySelector('main');
    const section = container.querySelector('section');
    const article = container.querySelector('article');
    const footer  = container.querySelector('footer');

    expect(nav,     '<nav> must be present').not.toBeNull();
    expect(main,    '<main> must be present').not.toBeNull();
    expect(section, '<section> must be present').not.toBeNull();
    expect(article, '<article> must be present').not.toBeNull();
    expect(footer,  '<footer> must be present').not.toBeNull();
  });

  // ── Forbidden elements in the full assembly ──────────────────────────────

  it('OpeningSection inside the assembly contains no <form>', async () => {
    ({ container, cleanup } = await renderPageAssembly());

    const main = container.querySelector('main')!;
    // OpeningSection is the first child of <main>; grab its <section>
    const openingSection = main.querySelector('section[aria-label="Opening"]');
    expect(openingSection).not.toBeNull();

    const forms = openingSection!.querySelectorAll('form');
    expect(forms.length).toBe(0);
  });

  it('OpeningSection inside the assembly contains no <button> with CTA text', async () => {
    ({ container, cleanup } = await renderPageAssembly());

    const openingSection = container.querySelector('section[aria-label="Opening"]')!;
    expect(openingSection).not.toBeNull();

    const buttons = Array.from(openingSection.querySelectorAll('button'));
    const ctaButtons = buttons.filter(
      (btn) =>
        CTA_PATTERN.test(btn.textContent ?? '') ||
        CTA_PATTERN.test(btn.getAttribute('aria-label') ?? '')
    );
    expect(ctaButtons.length).toBe(0);
  });

  it('OpeningSection inside the assembly contains no <img> with brand-keyword alt text', async () => {
    ({ container, cleanup } = await renderPageAssembly());

    const openingSection = container.querySelector('section[aria-label="Opening"]')!;
    expect(openingSection).not.toBeNull();

    const imgs = Array.from(openingSection.querySelectorAll('img'));
    const brandImgs = imgs.filter((img) =>
      BRAND_LOGO_PATTERN.test(img.getAttribute('alt') ?? '')
    );
    expect(brandImgs.length).toBe(0);
  });
});
