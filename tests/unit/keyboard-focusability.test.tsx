// Feature: aravath-mobitech-website, Property 19: All Interactive Elements Are Keyboard Focusable
// Unit test for task 15.5 — Validates: Requirements 11.3

import React from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { act } from 'react';

// ── CSS Module mocks ─────────────────────────────────────────────────────────
// Map every class name to itself so className lookups resolve correctly.
vi.mock('@/components/nav/Nav.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/focus/FocusCard.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));

// ── lib/scroll mock ──────────────────────────────────────────────────────────
// useReducedMotion always returns false; createOpeningSentinel is a no-op.
vi.mock('@/lib/scroll', () => ({
  useReducedMotion: () => false,
  createOpeningSentinel: vi.fn(),
}));

// ── matchMedia stub ───────────────────────────────────────────────────────────
// jsdom does not implement matchMedia; provide a minimal stub.
beforeAll(() => {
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

// ── Standard five nav links ──────────────────────────────────────────────────
const STANDARD_LINKS = [
  { label: 'Process',     href: '#process' },
  { label: 'Coming Soon', href: '#coming-soon' },
  { label: 'People',      href: '#people' },
  { label: 'Lab Notes',   href: '#lab-notes' },
  { label: 'Contact',     href: '#contact' },
];

// ── Render helper ─────────────────────────────────────────────────────────────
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

// ── Nav keyboard focusability tests ──────────────────────────────────────────
describe('Nav — keyboard focusability (Property 19)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  afterEach(() => {
    cleanup?.();
    vi.resetModules();
  });

  it('no <a> element in Nav has a negative tabIndex', async () => {
    const { default: Nav } = await import('@/components/nav/Nav');
    ({ container, cleanup } = await renderComponent(
      React.createElement(Nav, { links: STANDARD_LINKS, visible: true })
    ));

    const anchors = Array.from(container.querySelectorAll('a'));
    expect(anchors.length).toBeGreaterThan(0);

    for (const anchor of anchors) {
      // tabIndex defaults to 0 for <a href="...">; should never be < 0
      expect(anchor.tabIndex).toBeGreaterThanOrEqual(0);
    }
  });

  it('no <button> element in Nav has a negative tabIndex', async () => {
    const { default: Nav } = await import('@/components/nav/Nav');
    ({ container, cleanup } = await renderComponent(
      React.createElement(Nav, { links: STANDARD_LINKS, visible: true })
    ));

    const buttons = Array.from(container.querySelectorAll('button'));
    // The hamburger button must be present and reachable
    expect(buttons.length).toBeGreaterThan(0);

    for (const button of buttons) {
      expect(button.tabIndex).toBeGreaterThanOrEqual(0);
    }
  });

  it('hamburger button has aria-expanded attribute (keyboard-accessible toggle)', async () => {
    const { default: Nav } = await import('@/components/nav/Nav');
    ({ container, cleanup } = await renderComponent(
      React.createElement(Nav, { links: STANDARD_LINKS, visible: true })
    ));

    const hamburger = container.querySelector('button[aria-expanded]');
    expect(hamburger).not.toBeNull();

    const expanded = hamburger!.getAttribute('aria-expanded');
    expect(['true', 'false']).toContain(expanded);
  });

  it('all Nav <a> elements have an href (making them natively focusable)', async () => {
    const { default: Nav } = await import('@/components/nav/Nav');
    ({ container, cleanup } = await renderComponent(
      React.createElement(Nav, { links: STANDARD_LINKS, visible: true })
    ));

    const anchors = Array.from(container.querySelectorAll('a'));
    expect(anchors.length).toBeGreaterThan(0);

    for (const anchor of anchors) {
      // An <a> without href is not keyboard-focusable by default
      expect(anchor.getAttribute('href')).not.toBeNull();
      expect(anchor.getAttribute('href')).not.toBe('');
    }
  });

  it('Nav hidden state does not set negative tabIndex on any element', async () => {
    const { default: Nav } = await import('@/components/nav/Nav');
    ({ container, cleanup } = await renderComponent(
      React.createElement(Nav, { links: STANDARD_LINKS, visible: false })
    ));

    // Even when hidden (CSS visibility), tabIndex must remain non-negative
    const interactive = Array.from(container.querySelectorAll('a, button'));
    for (const el of interactive) {
      expect((el as HTMLElement).tabIndex).toBeGreaterThanOrEqual(0);
    }
  });
});

// ── FocusCard keyboard focusability tests ────────────────────────────────────
describe('FocusCard — keyboard focusability (Property 19)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  afterEach(() => {
    cleanup?.();
    vi.resetModules();
  });

  it('FocusCard article element has a non-negative tabIndex', async () => {
    const { default: FocusCard } = await import('@/components/focus/FocusCard');

    const card = {
      id: 'test-card',
      title: 'Intelligent Systems',
      status: 'Research' as const,
      visual: '/images/focus/intelligent-systems.svg',
    };

    ({ container, cleanup } = await renderComponent(
      React.createElement(FocusCard, { card })
    ));

    // FocusCard uses <article tabIndex={0}> — must be ≥ 0
    const article = container.querySelector('article');
    expect(article).not.toBeNull();
    expect(article!.tabIndex).toBeGreaterThanOrEqual(0);
  });

  it('FocusCard article element has tabIndex exactly 0 (explicitly set)', async () => {
    const { default: FocusCard } = await import('@/components/focus/FocusCard');

    const card = {
      id: 'test-card-2',
      title: 'AI',
      status: 'Prototype' as const,
      visual: '/images/focus/ai.svg',
    };

    ({ container, cleanup } = await renderComponent(
      React.createElement(FocusCard, { card })
    ));

    const article = container.querySelector('article');
    expect(article).not.toBeNull();
    // tabIndex={0} puts the element in the natural tab order
    expect(article!.tabIndex).toBe(0);
  });

  it('FocusCard article has role and aria-label for assistive technology', async () => {
    const { default: FocusCard } = await import('@/components/focus/FocusCard');

    const card = {
      id: 'test-card-3',
      title: 'Smart Devices',
      status: 'Testing' as const,
      visual: '/images/focus/smart-devices.svg',
    };

    ({ container, cleanup } = await renderComponent(
      React.createElement(FocusCard, { card })
    ));

    const article = container.querySelector('article');
    expect(article).not.toBeNull();
    // Accessible name ensures screen readers announce it correctly when focused
    expect(article!.getAttribute('aria-label')).not.toBeNull();
    expect(article!.getAttribute('aria-label')).not.toBe('');
  });

  it('no interactive element inside FocusCard has a negative tabIndex', async () => {
    const { default: FocusCard } = await import('@/components/focus/FocusCard');

    const card = {
      id: 'test-card-4',
      title: 'Automation',
      status: 'Research' as const,
      visual: '/images/focus/automation.svg',
    };

    ({ container, cleanup } = await renderComponent(
      React.createElement(FocusCard, { card })
    ));

    const interactive = Array.from(container.querySelectorAll('a, button, [tabindex]'));
    for (const el of interactive) {
      expect((el as HTMLElement).tabIndex).toBeGreaterThanOrEqual(0);
    }
  });
});

// ── Combined: no interactive element in either component has tabIndex < 0 ────
describe('Combined Nav + FocusCard — no negative tabIndex anywhere (Property 19)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  afterEach(() => {
    cleanup?.();
    vi.resetModules();
  });

  it('renders Nav and FocusCard together; no <a>, <button>, or [tabindex] element has tabIndex < 0', async () => {
    const [{ default: Nav }, { default: FocusCard }] = await Promise.all([
      import('@/components/nav/Nav'),
      import('@/components/focus/FocusCard'),
    ]);

    const card = {
      id: 'combined-card',
      title: 'Future Interfaces',
      status: 'Prototype' as const,
      visual: '/images/focus/future-interfaces.svg',
    };

    ({ container, cleanup } = await renderComponent(
      React.createElement(React.Fragment, null,
        React.createElement(Nav, { links: STANDARD_LINKS, visible: true }),
        React.createElement(FocusCard, { card })
      )
    ));

    // Query every element that is or could be keyboard-interactive
    const interactive = Array.from(
      container.querySelectorAll('a, button, [tabindex]')
    );

    // Must have found at least the 5 Nav links + hamburger + FocusCard article
    expect(interactive.length).toBeGreaterThanOrEqual(7);

    for (const el of interactive) {
      expect((el as HTMLElement).tabIndex).toBeGreaterThanOrEqual(0);
    }
  });
});
