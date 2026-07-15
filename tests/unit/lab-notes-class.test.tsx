// Feature: aravath-mobitech-website, Property 12: Lab Entry Content Uses Dedicated CSS Class
// Unit test for task 9.2 — Validates: Requirements 6.5

/**
 * Property 12: Lab Entry Content Uses Dedicated CSS Class
 *
 * Asserts:
 *   1. Every body element rendered by LabNotesSection carries the global
 *      `lab-entry__body` CSS class.
 *   2. That class does NOT appear on any element rendered outside
 *      LabNotesSection (verified by rendering a sibling section and
 *      checking its subtree for the class).
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';
import type { LabEntry } from '@/types';

// ── CSS Module mocks — identity proxies so className lookups don't throw ──
vi.mock('@/components/lab-notes/LabNotesSection.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/lab-notes/LabEntry.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));

// ── Stub loadLabEntries to return 3 valid entries (no filesystem access) ──
const MOCK_ENTRIES: LabEntry[] = [
  {
    slug: 'entry-one',
    date: '2024-11-15',
    title: 'First entry title',
    body: 'Body text for the first lab note entry.',
  },
  {
    slug: 'entry-two',
    date: '2024-10-20',
    title: 'Second entry title',
    body: 'Body text for the second lab note entry.',
  },
  {
    slug: 'entry-three',
    date: '2024-09-05',
    title: 'Third entry title',
    body: 'Body text for the third lab note entry.',
  },
];

vi.mock('@/lib/lab-notes', () => ({
  loadLabEntries: () => MOCK_ENTRIES,
  validateLabEntry: vi.fn(),
}));

// ── Render helpers ─────────────────────────────────────────────────────────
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
      act(() => {
        root.unmount();
      });
      document.body.removeChild(container);
    },
  };
}

/**
 * Renders a plain sibling <section> with some body-like <div> elements that
 * should NOT carry `lab-entry__body`.
 */
async function renderSiblingSection(): Promise<{
  container: HTMLDivElement;
  cleanup: () => void;
}> {
  const container = document.createElement('div');
  document.body.appendChild(container);

  const root = createRoot(container);
  await act(async () => {
    root.render(
      React.createElement(
        'section',
        { id: 'sibling-section' },
        React.createElement('h2', null, 'Some other section'),
        React.createElement('div', null, 'Body paragraph one'),
        React.createElement('div', null, 'Body paragraph two'),
        React.createElement('p', null, 'Another body paragraph'),
      ),
    );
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

// ── Tests ──────────────────────────────────────────────────────────────────
describe('Property 12: Lab Entry Content Uses Dedicated CSS Class (task 9.2)', () => {
  let labContainer: HTMLDivElement;
  let labCleanup: () => void;

  beforeEach(async () => {
    ({ container: labContainer, cleanup: labCleanup } = await renderLabNotesSection());
  });

  afterEach(() => {
    labCleanup();
    vi.resetModules();
  });

  // ── Positive assertions: class present on all body elements ─────────────

  it('renders at least one element with class `lab-entry__body`', () => {
    const bodyEls = labContainer.querySelectorAll('.lab-entry__body');
    expect(bodyEls.length).toBeGreaterThan(0);
  });

  it('renders exactly as many `lab-entry__body` elements as mock entries', () => {
    // Each LabEntry renders one <div class="lab-entry__body ..."> element.
    const bodyEls = labContainer.querySelectorAll('.lab-entry__body');
    expect(bodyEls.length).toBe(MOCK_ENTRIES.length);
  });

  it('every `lab-entry__body` element is inside the LabNotesSection <section>', () => {
    const sectionEl = labContainer.querySelector('section#lab-notes');
    expect(sectionEl).not.toBeNull();

    const bodyEls = labContainer.querySelectorAll('.lab-entry__body');
    bodyEls.forEach((el) => {
      expect(sectionEl!.contains(el)).toBe(true);
    });
  });

  it('each `lab-entry__body` element is a <div>', () => {
    const bodyEls = labContainer.querySelectorAll('.lab-entry__body');
    bodyEls.forEach((el) => {
      expect(el.tagName.toLowerCase()).toBe('div');
    });
  });

  it('each `lab-entry__body` div contains the corresponding entry body text', () => {
    const bodyEls = labContainer.querySelectorAll('.lab-entry__body');
    const renderedTexts = Array.from(bodyEls).map((el) => el.textContent?.trim());

    MOCK_ENTRIES.forEach((entry) => {
      expect(renderedTexts).toContain(entry.body);
    });
  });

  // ── Negative assertion: class absent from sibling section ───────────────

  it('`lab-entry__body` class does NOT appear in a sibling section rendered independently', async () => {
    let siblingContainer: HTMLDivElement;
    let siblingCleanup: () => void;

    ({ container: siblingContainer, cleanup: siblingCleanup } =
      await renderSiblingSection());

    try {
      const leakEls = siblingContainer.querySelectorAll('.lab-entry__body');
      expect(leakEls.length).toBe(0);
    } finally {
      siblingCleanup();
    }
  });

  it('`lab-entry__body` class does NOT appear on any <h2> heading elements in LabNotesSection', () => {
    const headings = labContainer.querySelectorAll('h2.lab-entry__body');
    expect(headings.length).toBe(0);
  });

  it('`lab-entry__body` class does NOT appear on <article> wrapper elements', () => {
    const articles = labContainer.querySelectorAll('article.lab-entry__body');
    expect(articles.length).toBe(0);
  });

  it('`lab-entry__body` class does NOT appear on <time> elements', () => {
    const timeEls = labContainer.querySelectorAll('time.lab-entry__body');
    expect(timeEls.length).toBe(0);
  });

  it('`lab-entry__body` class does NOT appear on <h3> title elements', () => {
    const titleEls = labContainer.querySelectorAll('h3.lab-entry__body');
    expect(titleEls.length).toBe(0);
  });
});
