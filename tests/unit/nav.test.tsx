// Feature: aravath-mobitech-website
// Task 5.2: Nav link count and structure
// Requirements: 2.2, 2.3, 11.6

import React from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';

// ── Module mocks ────────────────────────────────────────────────────────────
// Nav.module.css: map every class name to itself so className lookups work
vi.mock('@/components/nav/Nav.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));

// useReducedMotion always returns false (no reduced-motion preference)
vi.mock('@/lib/scroll', () => ({
  useReducedMotion: () => false,
  createOpeningSentinel: vi.fn(),
}));

// matchMedia stub required by jsdom (doesn't implement it)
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

// ── Standard five nav links ─────────────────────────────────────────────────
const STANDARD_LINKS = [
  { label: 'Process',     href: '#process' },
  { label: 'Coming Soon', href: '#coming-soon' },
  { label: 'People',      href: '#people' },
  { label: 'Lab Notes',   href: '#lab-notes' },
  { label: 'Contact',     href: '#contact' },
];

// ── Helpers ─────────────────────────────────────────────────────────────────
/**
 * Renders a React element into a fresh div (appended to document.body),
 * returns the container and a cleanup function.
 */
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

// ── Tests ────────────────────────────────────────────────────────────────────
describe('Nav — link count and structure (task 5.2)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  beforeEach(async () => {
    // Dynamic import ensures mocks are applied before the module is loaded
    const { default: Nav } = await import('@/components/nav/Nav');
    ({ container, cleanup } = await renderComponent(
      React.createElement(Nav, { links: STANDARD_LINKS, visible: true })
    ));
  });

  afterEach(() => {
    cleanup();
    vi.resetModules();
  });

  it('renders a <nav> element', () => {
    const nav = container.querySelector('nav');
    expect(nav).not.toBeNull();
  });

  it('renders exactly 5 <a> elements inside the nav', () => {
    const nav = container.querySelector('nav');
    // The desktop link list is inside <nav>; the drawer links are outside <nav>
    const anchors = nav!.querySelectorAll('a');
    expect(anchors).toHaveLength(5);
  });

  it('renders the correct labels for all 5 links', () => {
    const nav = container.querySelector('nav');
    const labels = Array.from(nav!.querySelectorAll('a')).map((a) => a.textContent?.trim());
    expect(labels).toContain('Process');
    expect(labels).toContain('Coming Soon');
    expect(labels).toContain('People');
    expect(labels).toContain('Lab Notes');
    expect(labels).toContain('Contact');
  });

  it('renders links with correct href values', () => {
    const nav = container.querySelector('nav');
    const hrefs = Array.from(nav!.querySelectorAll('a')).map((a) => a.getAttribute('href'));
    expect(hrefs).toContain('#process');
    expect(hrefs).toContain('#coming-soon');
    expect(hrefs).toContain('#people');
    expect(hrefs).toContain('#lab-notes');
    expect(hrefs).toContain('#contact');
  });

  it('renders a button with an aria-expanded attribute (hamburger)', () => {
    // The hamburger is inside <nav>
    const nav = container.querySelector('nav');
    const hamburger = nav!.querySelector('button[aria-expanded]');
    expect(hamburger).not.toBeNull();
    // aria-expanded should be a boolean string ("true" or "false")
    const expanded = hamburger!.getAttribute('aria-expanded');
    expect(['true', 'false']).toContain(expanded);
  });

  it('hamburger button has aria-label for accessibility', () => {
    const nav = container.querySelector('nav');
    const hamburger = nav!.querySelector('button[aria-expanded]');
    expect(hamburger!.getAttribute('aria-label')).not.toBeNull();
  });

  it('nav has aria-label="Main navigation"', () => {
    const nav = container.querySelector('nav');
    expect(nav!.getAttribute('aria-label')).toBe('Main navigation');
  });
});
