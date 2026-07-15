// Feature: aravath-mobitech-website
// Task 9.3: Lab Notes section DOM structure and forbidden elements
// Requirements: 6.6

import React from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';
import type { LabEntry } from '@/types';

// ── CSS Module mocks (jsdom doesn't load real CSS) ─────────────────────────
vi.mock('@/components/lab-notes/LabNotesSection.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/lab-notes/LabEntry.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));

// ── Fixture entries (2–3 valid LabEntry objects) ──────────────────────────
const FIXTURE_ENTRIES: LabEntry[] = [
  {
    slug: 'first-principles-sensing',
    date: '2024-11-15',
    title: 'First Principles in Sensing',
    body: 'We examined how raw sensor data reflects physical reality before any abstraction layer is applied.',
  },
  {
    slug: 'embedded-constraints',
    date: '2024-10-22',
    title: 'Embedded Constraints Drive Better Design',
    body: 'Tight resource constraints on edge devices force us to think more clearly about what truly matters.',
  },
  {
    slug: 'interface-design-silence',
    date: '2024-09-10',
    title: 'The Design of Silence in Interfaces',
    body: 'Knowing when not to show information is as important as knowing what to display.',
  },
];

// ── Mock `@/lib/lab-notes` to return our fixture entries ──────────────────
vi.mock('@/lib/lab-notes', () => ({
  loadLabEntries: () => FIXTURE_ENTRIES,
}));

// ── Render helper ─────────────────────────────────────────────────────────
async function renderLabNotesSection(): Promise<{
  container: HTMLDivElement;
  cleanup: () => void;
}> {
  const { default: LabNotesSection } = await import(
    '@/components/lab-notes/LabNotesSection'
  );
  const container = document.createElement('div');
  document.body.appendChild(container);

  const root = createRoot(container);
  await act(async () => {
    root.render(React.createElement(LabNotesSection));
  });

  return {
    container,
    cleanup: () => {
      act(() => { root.unmount(); });
      document.body.removeChild(container);
    },
  };
}

// ── Tests ─────────────────────────────────────────────────────────────────
describe('LabNotesSection — DOM structure and forbidden elements (task 9.3)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  beforeEach(async () => {
    ({ container, cleanup } = await renderLabNotesSection());
  });

  afterEach(() => {
    cleanup();
    vi.resetModules();
  });

  // ── Structure: <article> elements ─────────────────────────────────────

  it('renders at least one <article> element (one per entry)', () => {
    const articles = container.querySelectorAll('article');
    expect(articles.length).toBeGreaterThan(0);
  });

  it('renders exactly one <article> per fixture entry', () => {
    const articles = container.querySelectorAll('article');
    expect(articles.length).toBe(FIXTURE_ENTRIES.length);
  });

  // ── Forbidden: no <form> elements ─────────────────────────────────────

  it('contains no <form> elements (no subscription or comment forms)', () => {
    const forms = container.querySelectorAll('form');
    expect(forms.length).toBe(0);
  });

  // ── Forbidden: no <input type="email"> ───────────────────────────────

  it('contains no <input type="email"> (no email subscription field)', () => {
    const emailInputs = container.querySelectorAll('input[type="email"]');
    expect(emailInputs.length).toBe(0);
  });

  // ── Forbidden: no <input> of any type ────────────────────────────────

  it('contains no <input> elements of any kind', () => {
    const inputs = container.querySelectorAll('input');
    expect(inputs.length).toBe(0);
  });

  // ── Forbidden: no social sharing / button elements ────────────────────
  //    "Social button elements" covers: buttons with share/social text or
  //    aria-labels, <a> elements pointing to social share URLs, and any
  //    element with a social-sharing class (share, tweet, like, etc.)

  it('contains no <button> elements that suggest social sharing', () => {
    const buttons = Array.from(container.querySelectorAll('button'));
    const socialPattern = /share|tweet|like|follow|social|facebook|twitter|linkedin|instagram/i;
    const socialButtons = buttons.filter(
      (btn) =>
        socialPattern.test(btn.textContent ?? '') ||
        socialPattern.test(btn.getAttribute('aria-label') ?? '') ||
        socialPattern.test(btn.className ?? '')
    );
    expect(socialButtons.length).toBe(0);
  });

  it('contains no social sharing links (href pointing to share URLs)', () => {
    const anchors = Array.from(container.querySelectorAll('a'));
    const shareUrlPattern = /twitter\.com\/intent\/tweet|facebook\.com\/sharer|linkedin\.com\/shareArticle|t\.co\//i;
    const socialShareLinks = anchors.filter((a) =>
      shareUrlPattern.test(a.getAttribute('href') ?? '')
    );
    expect(socialShareLinks.length).toBe(0);
  });

  it('contains no elements with social-sharing CSS classes', () => {
    const shareClassPattern = /share|tweet|like|social/i;
    const allElements = Array.from(container.querySelectorAll('*'));
    const socialElements = allElements.filter((el) =>
      shareClassPattern.test(el.className ?? '')
    );
    expect(socialElements.length).toBe(0);
  });

  // ── Forbidden: no <textarea> (comment field) ─────────────────────────

  it('contains no <textarea> elements (no comment fields)', () => {
    const textareas = container.querySelectorAll('textarea');
    expect(textareas.length).toBe(0);
  });

  // ── Forbidden: no <select> elements ──────────────────────────────────

  it('contains no <select> elements', () => {
    const selects = container.querySelectorAll('select');
    expect(selects.length).toBe(0);
  });
});
