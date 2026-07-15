// Feature: aravath-mobitech-website
// Task 11.2: Footer content structure
// Requirements: 7.2

import React from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { act } from 'react';

// ── Module mocks ────────────────────────────────────────────────────────────
// Footer.module.css: proxy every class name to itself so className lookups work
vi.mock('@/components/philosophy/Footer.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));

// ── Helpers ─────────────────────────────────────────────────────────────────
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
describe('Footer — content structure (task 11.2)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  beforeEach(async () => {
    const { default: Footer } = await import('@/components/philosophy/Footer');
    ({ container, cleanup } = await renderComponent(
      React.createElement(Footer)
    ));
  });

  afterEach(() => {
    cleanup();
    vi.resetModules();
  });

  it('renders a <footer> element', () => {
    const footer = container.querySelector('footer');
    expect(footer).not.toBeNull();
  });

  it('contains exactly one mailto: link', () => {
    const allAnchors = Array.from(container.querySelectorAll('a'));
    const mailtoLinks = allAnchors.filter((a) =>
      a.getAttribute('href')?.startsWith('mailto:')
    );
    expect(mailtoLinks).toHaveLength(1);
  });

  it('contains at least 2 social (non-mailto) links', () => {
    const allAnchors = Array.from(container.querySelectorAll('a'));
    const socialLinks = allAnchors.filter(
      (a) => !a.getAttribute('href')?.startsWith('mailto:')
    );
    expect(socialLinks.length).toBeGreaterThanOrEqual(2);
  });

  it('copyright text includes the current year', () => {
    const currentYear = new Date().getFullYear().toString();
    const footerText = container.textContent ?? '';
    expect(footerText).toContain(currentYear);
  });
});
