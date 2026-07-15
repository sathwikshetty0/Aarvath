// Feature: aravath-mobitech-website, Property 7: Photo Treatment Class Applied Uniformly
// Unit test for task 8.3 — Validates: Requirements 5.2

import React from 'react';
import { createRoot } from 'react-dom/client';
import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import { act } from 'react';

// ── next/image mock ──────────────────────────────────────────────────────────
// next/image is not compatible with jsdom; mock it to render a plain <img>
// that passes through the className prop so CSS class assertions work.
vi.mock('next/image', () => ({
  default: ({
    src,
    alt,
    className,
    fill: _fill,
    placeholder: _placeholder,
    blurDataURL: _blurDataURL,
    sizes: _sizes,
    ...rest
  }: {
    src: string;
    alt: string;
    className?: string;
    fill?: boolean;
    placeholder?: string;
    blurDataURL?: string;
    sizes?: string;
    [key: string]: unknown;
  }) =>
    React.createElement('img', { src, alt, className, ...rest }),
}));

// ── CSS Module mocks ─────────────────────────────────────────────────────────
// Map every class name to itself so className lookups resolve correctly.
vi.mock('@/components/people/PeopleSection.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));
vi.mock('@/components/people/PersonCard.module.css', () => ({
  default: new Proxy({}, { get: (_t, prop) => String(prop) }),
}));

// ── content/people mock ──────────────────────────────────────────────────────
// Provide a mix of valid and invalid records to test that:
//   - Valid members render with photo--treatment class
//   - Invalid (incomplete) members are filtered out and produce no <img>
vi.mock('@/content/people', () => ({
  people: [
    // valid
    {
      id: 'p1',
      name: 'Alice Example',
      role: 'Engineer',
      curiosity: 'Curious about compilers.',
      photo: '/images/people/alice.webp',
    },
    // invalid — missing name
    {
      id: 'p2',
      role: 'Designer',
      curiosity: 'Loves typography.',
      photo: '/images/people/bob.webp',
    },
    // valid
    {
      id: 'p3',
      name: 'Carol Test',
      role: 'Researcher',
      curiosity: 'Thinks about systems.',
      photo: '/images/people/carol.webp',
    },
    // invalid — missing photo
    {
      id: 'p4',
      name: 'Dave Incomplete',
      role: 'Manager',
      curiosity: 'Enjoys logistics.',
    },
    // invalid — empty curiosity
    {
      id: 'p5',
      name: 'Eve Empty',
      role: 'Scientist',
      curiosity: '',
      photo: '/images/people/eve.webp',
    },
  ],
}));

// ── Render helper ────────────────────────────────────────────────────────────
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
      act(() => { root.unmount(); });
      document.body.removeChild(container);
    },
  };
}

// ── Tests ────────────────────────────────────────────────────────────────────
describe('PeopleSection — photo treatment class uniformity (Property 7)', () => {
  let container: HTMLDivElement;
  let cleanup: () => void;

  beforeAll(() => {
    // matchMedia stub required by jsdom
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
    cleanup?.();
    vi.resetModules();
  });

  it('renders only the valid team members (filters out incomplete records)', async () => {
    ({ container, cleanup } = await renderPeopleSection());
    // 2 valid out of 5 (p2 missing name, p4 missing photo, p5 empty curiosity)
    const imgs = container.querySelectorAll('img');
    expect(imgs).toHaveLength(2);
  });

  it('every <img> in the output has the photo--treatment class', async () => {
    ({ container, cleanup } = await renderPeopleSection());
    const imgs = container.querySelectorAll('img');
    // Guard: ensure there is at least one image to test
    expect(imgs.length).toBeGreaterThan(0);

    for (const img of Array.from(imgs)) {
      expect(img.classList.contains('photo--treatment')).toBe(true);
    }
  });

  it('no <img> lacks the photo--treatment class', async () => {
    ({ container, cleanup } = await renderPeopleSection());
    const imgs = container.querySelectorAll('img');

    const imgsMissingClass = Array.from(imgs).filter(
      (img) => !img.classList.contains('photo--treatment')
    );
    expect(imgsMissingClass).toHaveLength(0);
  });

  it('photo--treatment is the class assigned to every photo element', async () => {
    ({ container, cleanup } = await renderPeopleSection());
    const imgs = container.querySelectorAll('img');

    // Collect all unique class values on img elements
    const allClasses = Array.from(imgs).map((img) =>
      Array.from(img.classList)
    );

    // Every img must have photo--treatment in its class list
    for (const classList of allClasses) {
      expect(classList).toContain('photo--treatment');
    }
  });
});
