// Feature: aravath-mobitech-website, Property N/A: Process Section Stage Count and Order
// Unit test for task 6.3 — Validates: Requirements 3.1

import React from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { act } from 'react';
import { processStages } from '../../content/process';

// ── CSS Module mocks (vitest jsdom doesn't load real CSS) ──────────────────
vi.mock('@/components/process/ProcessSection.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/process/ProcessStage.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));

// ── IntersectionObserver stub (not available in jsdom) ────────────────────
beforeAll(() => {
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

  // matchMedia stub required by ProcessStage (prefers-reduced-motion check)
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

const EXPECTED_ORDER = ['Problem', 'Research', 'Engineering', 'Prototype', 'Impact'] as const;
const EXPECTED_IDS = ['problem', 'research', 'engineering', 'prototype', 'impact'] as const;

// ── Render helper (mirrors nav.test.tsx pattern) ───────────────────────────
async function renderProcessSection(): Promise<{
  container: HTMLDivElement;
  cleanup: () => void;
}> {
  const { default: ProcessSection } = await import('@/components/process/ProcessSection');
  const container = document.createElement('div');
  document.body.appendChild(container);

  const root = createRoot(container);
  await act(async () => {
    root.render(React.createElement(ProcessSection));
  });

  return {
    container,
    cleanup: () => {
      act(() => { root.unmount(); });
      document.body.removeChild(container);
    },
  };
}

// ── Content data tests ─────────────────────────────────────────────────────
describe('Process content data — stage count and order', () => {
  it('has exactly 5 stages', () => {
    expect(processStages).toHaveLength(5);
  });

  it('stages are ordered by the `order` field: 1 → 5', () => {
    const sorted = [...processStages].sort((a, b) => a.order - b.order);
    const orders = sorted.map((s) => s.order);
    expect(orders).toEqual([1, 2, 3, 4, 5]);
  });

  it('stage titles in ascending order match: Problem → Research → Engineering → Prototype → Impact', () => {
    const sorted = [...processStages].sort((a, b) => a.order - b.order);
    const titles = sorted.map((s) => s.title);
    expect(titles).toEqual([...EXPECTED_ORDER]);
  });

  it('each stage has a non-empty id, title, and description', () => {
    for (const stage of processStages) {
      expect(stage.id).toBeTruthy();
      expect(stage.title).toBeTruthy();
      expect(stage.description).toBeTruthy();
    }
  });

  it('stage ids match expected slugs in order', () => {
    const sorted = [...processStages].sort((a, b) => a.order - b.order);
    const ids = sorted.map((s) => s.id);
    expect(ids).toEqual([...EXPECTED_IDS]);
  });
});

// ── Rendered DOM structure tests ───────────────────────────────────────────
describe('Process content data — rendered HTML structure', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  afterEach(() => {
    cleanup?.();
    vi.resetModules();
  });

  it('produces a data-testid for each of the 5 expected stages', () => {
    // Verify the testid pattern that ProcessStage uses: process-stage-{stage.id}
    const expectedTestIds = EXPECTED_IDS.map((id) => `process-stage-${id}`);
    const actualTestIds = processStages.map((s) => `process-stage-${s.id}`).sort();
    expect(actualTestIds.sort()).toEqual(expectedTestIds.sort());
  });

  it('ProcessSection renders section with data-testid="process-section" and stages container', async () => {
    ({ container, cleanup } = await renderProcessSection());

    expect(container.querySelector('[data-testid="process-section"]')).not.toBeNull();
    expect(container.querySelector('[data-testid="process-stages"]')).not.toBeNull();
  });

  it('rendered DOM contains exactly 5 process-stage elements in correct order', async () => {
    ({ container, cleanup } = await renderProcessSection());

    const stageEls = container.querySelectorAll('[data-testid^="process-stage-"]');
    expect(stageEls).toHaveLength(5);

    const renderedIds = Array.from(stageEls).map((el) =>
      el.getAttribute('data-testid')!.replace('process-stage-', '')
    );
    expect(renderedIds).toEqual([...EXPECTED_IDS]);
  });

  it('rendered DOM contains <h3> stage titles in the correct order', async () => {
    ({ container, cleanup } = await renderProcessSection());

    const stagesContainer = container.querySelector('[data-testid="process-stages"]')!;
    const h3Els = Array.from(stagesContainer.querySelectorAll('h3'));
    const titles = h3Els.map((el) => el.textContent?.trim());
    expect(titles).toEqual([...EXPECTED_ORDER]);
  });
});
