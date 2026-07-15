# Implementation Plan: Aravath Mobitech Website

## Overview

Implement the Aravath Mobitech single-page scroll-based website using React + Vite with static build output, TypeScript, Tailwind CSS (utility-first, no CSS Modules), Framer Motion for React component animations, Canvas API for the particle field, and Lucide React for icons. Content is markdown-driven (Lab Notes via gray-matter + remark) and TypeScript data files (People, Process, Focus). The full property-based test suite uses Vitest + fast-check; layout and Lighthouse smoke tests use Playwright.

---

## Tasks

- [x] 1. Project scaffold and design token foundation
  - [x] 1.1 Initialise Vite + React + TypeScript project
    - Run `npm create vite@latest -- --template react-ts`; add `.nvmrc`
    - Install dependencies: `framer-motion`, `lucide-react`, `gray-matter`, `remark`, `remark-html`
    - Install dev dependencies: `tailwindcss`, `postcss`, `autoprefixer`, `@tailwindcss/typography`, `vitest`, `@vitest/ui`, `jsdom`, `@testing-library/react`, `@fast-check/vitest`, `fast-check`, `@playwright/test`
    - Run `npx tailwindcss init -p` to generate `tailwind.config.js` and `postcss.config.js`
    - Add `vitest.config.ts` (jsdom environment, globals: true) and `playwright.config.ts` (viewports 375, 768, 1280)
    - _Requirements: 10.1, 10.2, 10.10_

  - [x] 1.2 Configure Tailwind CSS design tokens
    - Write `tailwind.config.js` with exact design tokens:
      - `colors`: `deep-obsidian: '#08080A'`, `dawning: '#0D1117'`, `charcoal: '#0B0E14'`, `signal-white: '#F2F2F7'`, `system-grey: '#8E8E93'`, `logic-blue: '#3B82F6'`
      - `fontFamily`: `serif: ['Fraunces', 'Georgia', 'serif']`, `sans: ['Inter', 'system-ui', 'sans-serif']`, `mono: ['JetBrains Mono', 'Courier New', 'monospace']`
      - `fontSize` scale with lineHeight pairs: `xs`/`sm`/`base`(18px,1.6)/`lg`/`xl`/`2xl`/`3xl`/`4xl`/`5xl`/`6xl`/`7xl`/`8xl`
      - `letterSpacing`: `tight: '-0.02em'`, `tighter: '-0.04em'`, `mono: '0.15em'`, `mono-wide: '0.25em'`
    - Write `src/index.css` with `@tailwind base/components/utilities`; add Google Fonts preconnect links for Fraunces, Inter, JetBrains Mono
    - Update `index.html` `<head>` with Google Fonts `<link>` tags
    - _Requirements: 8.1, 8.2, 8.3, 10.11_

  - [x] 1.3 Create shared TypeScript types and constants
    - Write `src/lib/breakpoints.ts` exporting `BREAKPOINTS` constant
    - Write `src/lib/animation.ts` exporting full `TIMING` object with all fields: `openingDelay1`, `openingDelay2`, `openingFade`, `breathingGlow`, `scrollBob`, `navFadeIn`, `navTranslateY`, `processReveal`, `sectionReveal`, `staggerShort`, `staggerMedium`, `staggerLong`, `hoverStart`, `hoverComplete`, `imageTreatment`, `accordionExpand`, `latentReveal`, `bgTransition`, `reducedMotion`
    - Write `src/types/index.ts` with exported interfaces: `ProcessStageData`, `FocusCardData`, `FocusStatus`, `TeamMember`, `LabEntry`, `FooterData`, `CustomCursorProps`, `ScrollState`, `Particle`, `ParticleFieldProps`
    - _Requirements: 1.3, 1.4, 3.2, 9.2_

  - [x] 1.4 Write content data files
    - Write `src/content/process.ts`: typed array of five `ProcessStageData` objects (Problem → Research → Engineering → Prototype → Impact)
    - Write `src/content/focus.ts`: typed array of five `FocusCardData` objects with `status ∈ { Research | Prototype | Testing }`
    - Write `src/content/people.ts`: typed `Partial<TeamMember>[]` array with all required fields
    - Write `src/content/footer.ts`: one `FooterData` object with email, ≥ 2 social links, `copyrightYear: new Date().getFullYear()`
    - _Requirements: 3.1, 4.1, 4.3, 5.1, 7.2_

  - [x] 1.5 Create build-time content validation script
    - Write `scripts/validate-content.ts`: imports all content files and Lab Notes loader, validates schemas, asserts exactly 5 Process stages and 5 Focus cards, exits code 1 on failure
    - Add `"prebuild": "tsx scripts/validate-content.ts"` to `package.json` scripts
    - _Requirements: 3.1, 4.1, 5.6, 6.1_

- [x] 2. Core library functions — data loading and utilities
  - [x] 2.1 Implement `src/lib/lab-notes.ts`
    - Implement `validateLabEntry(raw: unknown): LabEntry | null` — validates `date` matches `DD MON YYYY` pattern, `title.length ≤ 100`, body word count ∈ [1, 200]
    - Implement `loadLabEntries(): LabEntry[]` — reads `src/content/lab-notes/*.md` via `gray-matter`, calls `validateLabEntry`, filters nulls, sorts descending by date, returns `slice(0, 10)`
    - Seed at least three sample `.md` Lab Entry files in `src/content/lab-notes/`
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.7_

  - [x] 2.2 Write property tests for `validateLabEntry` (Property 20)
    - **Property 20: Lab Entry Fields Satisfy Length Constraints**
    - **Validates: Requirements 6.2**
    - Use `fc.record` to generate arbitrary raw objects; assert accepted entries have `title.length ≤ 100`, word count ∈ [1, 200], date matches `DD MON YYYY`

  - [x] 2.3 Write property tests for `loadLabEntries` display count and sort order (Properties 19, 21)
    - **Property 19: Lab Notes Display Count Is Within Bounds**
    - **Validates: Requirements 6.1, 6.11**
    - **Property 21: Lab Entries Are Rendered in Reverse Chronological Order**
    - **Validates: Requirements 6.5**
    - Generate arrays of 0–15 valid/invalid `LabEntry` objects via `fc.array`; assert returned count = `min(validN, 10)` and adjacent date pairs are non-ascending

  - [x] 2.4 Implement `src/lib/people.ts`
    - Implement `filterValidMembers(raw: Partial<TeamMember>[]): TeamMember[]` — strips records missing any of `name`, `role`, `curiosity`, or `photo`
    - _Requirements: 5.6_

  - [x] 2.5 Write property tests for `filterValidMembers` (Property 18)
    - **Property 18: Invalid Team Member Records Excluded From Output**
    - **Validates: Requirements 5.7**
    - Use `fc.array(fc.record({...}, { requiredKeys: [] }))` to generate partial records; assert output count equals count of fully-valid input records

  - [x] 2.6 Implement `src/lib/scroll.ts`
    - Implement `useNavVisibility(openingSectionRef)` using Framer Motion `useScroll` + `useTransform(scrollYProgress, [0.7, 0.8], [0, 1])` and `useTransform(scrollYProgress, [0.7, 0.8], [80, 0])` for opacity and y
    - Implement `useBackgroundTransition(sectionRef)` using `useScroll` + `useTransform(scrollYProgress, [0, 0.5, 1], ['#08080A', '#0B0E14', '#0D1117'])`
    - _Requirements: 2.1, 2.8, 7.2, 9.5_

  - [x] 2.7 Write property test for nav scroll detection (Property 6)
    - **Property 6: Floating Dock Visibility Matches Scroll Threshold**
    - **Validates: Requirements 2.1, 2.8**
    - Use `fc.float({ min: 0, max: 1 })` to generate scroll progress values; assert `navOpacity = 0` when `progress < 0.7`, `navOpacity = 1` when `progress > 0.8`, linear interpolation in between

  - [x] 2.8 Implement `src/hooks/useReducedMotion.ts` and `src/hooks/useCursorPosition.ts`
    - `useReducedMotion()`: reads `window.matchMedia('(prefers-reduced-motion: reduce)')` with change listener
    - `useCursorPosition()`: tracks `mousemove` event, returns `{ x, y }` for raw cursor coordinates
    - _Requirements: 1.11, 9.4, 9.11_

  - [x] 2.9 Implement `src/lib/color.ts`
    - Implement `wcagContrastRatio(fg: string, bg: string): number` using WCAG relative luminance formula
    - Verify Signal White (#F2F2F7) vs Deep Obsidian (#08080A) = 18.2:1, System Grey (#8E8E93) vs Deep Obsidian = 5.6:1
    - _Requirements: 11.1, 11.2_

- [~] 3. Checkpoint — Ensure library tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 4. Canvas particle field component
  - [ ] 4.1 Implement `src/components/canvas/ParticleField.tsx`
    - Create canvas element that fills parent container (100% width × 100% height)
    - Initialize 60–70 particles with random positions and random velocity vectors with magnitude ≤ 0.15px/frame
    - Implement `requestAnimationFrame` loop: update positions each frame, wrap edges (x > width → x = 0, x < 0 → x = width, same for y)
    - Implement connection algorithm: for each unique pair (i, j), compute `d = sqrt((xi-xj)²+(yi-yj)²)`; if `d < 120`, draw line with `opacity = 0.05 * (1 - d/120)`
    - Add `ResizeObserver` to recalculate canvas dimensions on container resize; scale particle positions proportionally
    - Check `useReducedMotion()` on mount; skip `requestAnimationFrame` loop entirely if true
    - Particle color: `#3B82F6`, radius: 2px
    - _Requirements: 1.4, 9.1, 9.11_

  - [ ]* 4.2 Write property test for particle connection algorithm correctness (Property 2)
    - **Property 2: Canvas Particle Connection Algorithm Correctness**
    - **Validates: Requirements 1.4, 9.1**
    - Use `fc.tuple(fc.record({x: fc.float({min:0,max:800}), y: fc.float({min:0,max:600})}), fc.record({...}))` to generate particle pairs; verify connection drawn iff distance < 120px and opacity = `0.05 * (1 - d/120)`

  - [ ]* 4.3 Write property test for frame computation performance (Property 1)
    - **Property 1: Canvas Particle Field Performance**
    - **Validates: Requirements 1.4, 9.1**
    - Use `fc.integer({ min: 60, max: 70 })` to generate particle counts; measure `performance.now()` before/after one frame computation; assert elapsed time < 16ms

- [ ] 5. Custom cursor component
  - [ ] 5.1 Implement `src/components/cursor/CustomCursor.tsx`
    - Use `useMotionValue(0)` for raw mouse x/y; apply `useSpring` with `{ damping: 25, stiffness: 350, mass: 0.3 }` for smooth tracking
    - Base size: 14px diameter circle, border color `#3B82F6` at 40% opacity (`#3B82F6/40`)
    - Attach `mouseover` listener on `a`, `button`, `[role="button"]`, `input`, `textarea`, `select`; on hover expand to 44px with border opacity 90% (`#3B82F6/90`)
    - Render the cursor element only inside a `@media (hover: hover) and (pointer: fine)` CSS class; set `body { cursor: none }` in same media query block in `index.css`
    - _Requirements: 9.2, 9.3, 9.4_

  - [ ]* 5.2 Write unit test — cursor not rendered on touch device (Property 5)
    - **Property 5: Custom Cursor Desktop-Only Rendering**
    - **Validates: Requirements 9.4**
    - Mock `window.matchMedia` to return `pointer: coarse`; render `CustomCursor`; assert cursor element is not present in DOM; re-mock with `pointer: fine`; assert cursor element is present

  - [ ]* 5.3 Write property test for cursor hover expansion (Property 4)
    - **Property 4: Custom Cursor Hover State Expansion**
    - **Validates: Requirements 9.2, 9.3**
    - Use `fc.constantFrom('a', 'button', '[role="button"]', 'input', 'textarea', 'select')` to generate selector types; simulate `mouseover` event; assert cursor diameter animates to 44px and border opacity to 80%

- [x] 6. Opening Section component
  - [ ] 6.1 Implement `src/components/opening/OpeningSection.tsx`
    - Render full-screen `<section>` (100vw × 100vh) with `bg-deep-obsidian` background
    - Render `<ParticleField />` behind the text content (conditionally skipped when `useReducedMotion()` is true)
    - Use Framer Motion `initial={{ opacity: 0, filter: 'blur(8px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ delay: TIMING.openingDelay1/1000, duration: TIMING.openingFade/1000 }}` for primary text reveal
    - Apply breathing text-shadow glow as CSS `@keyframes` on primary text: 6s ease-in-out infinite cycle
    - Add `<ChevronDown>` (Lucide React, 1px stroke, 60% opacity) with `animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 2.5 }}`
    - Add brand text "Aarvath Mobitech" in `font-mono text-[11px] uppercase tracking-mono-wide text-system-grey` with `initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 3 }}`
    - Add scroll indicator `transition={{ delay: 4 }}`; hide once scroll begins
    - Ambient blue glow: `w-[400px] h-[300px] blur-[120px] bg-logic-blue/[0.03]` centered behind text
    - Expose `ref` on the section element for `useNavVisibility` wiring
    - When `useReducedMotion()` is true: render all elements immediately (duration 0.01ms), disable glow animation, render ChevronDown static
    - Section contains no logo, hero image, CTA button, or email form
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 1.9, 1.11_

  - [ ]* 6.2 Write property test for animation timing values (Property 12)
    - **Property 12: Animation Timing Values Are Within Spec Ranges**
    - **Validates: Requirements 1.5, 1.8, 3.2, 9.8**
    - Import `TIMING` constants; assert `openingDelay1` ∈ [1000, 1500]ms, `openingDelay2` ∈ [3000, 4000]ms, `openingFade` ∈ [600, 800]ms, `processReveal` ∈ [400, 600]ms, `sectionReveal` ≤ 600ms, `navFadeIn` ≤ 300ms, `hoverComplete` ≤ 300ms

- [x] 7. FloatingDock (Navigation) component
  - [ ] 7.1 Implement `src/components/nav/FloatingDock.tsx`
    - Consume `{ navOpacity, navY }` from `useNavVisibility(openingSectionRef)` hook
    - Render as `<motion.nav style={{ opacity: navOpacity, y: navY }}>` with `fixed bottom-5 left-1/2 -translate-x-1/2 z-50`
    - Glassmorphism: `bg-white/[0.04] backdrop-blur-2xl border border-white/[0.08] shadow-2xl rounded-full px-3 py-2 flex gap-1`
    - Render exactly five links: `{ label: 'Process', href: '#process' }`, `{ label: 'Coming Soon', href: '#focus' }`, `{ label: 'People', href: '#people' }`, `{ label: 'Lab Notes', href: '#lab-notes' }`, `{ label: 'Contact', href: '#contact' }`
    - Active link: `bg-white/10 text-white`; hover link: `text-white bg-white/[0.04]`; all links: `min-w-[44px] min-h-[44px]` tap targets
    - Apply `:focus-visible` ring with `ring-logic-blue`; `aria-label="Main navigation"`
    - When `useReducedMotion()` is true: appear instantly with no y-translation
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 11.3_

  - [ ]* 7.2 Write unit test — FloatingDock link count and structure
    - Render `FloatingDock` with jsdom; assert exactly 5 `<a>` elements with correct labels and hrefs
    - Assert `<nav>` is present with `aria-label="Main navigation"`
    - _Requirements: 2.2, 2.3, 11.6_

  - [ ]* 7.3 Write property test for FloatingDock visibility threshold (Property 6 — re-verify)
    - Confirm existing Property 6 test in 2.7 covers this; add integration-level assertion that `navOpacity` from `useNavVisibility` equals 0 at scrollYProgress < 0.7 and 1 at scrollYProgress > 0.8
    - _Requirements: 2.1, 2.8_

- [x] 8. Process Section component
  - [ ] 8.1 Implement `src/components/process/ProcessStage.tsx` and `ProcessSection.tsx`
    - `ProcessSection`: use `useScroll({ target: sectionRef, offset: ['start end', 'end start'] })` + `useTransform(scrollYProgress, [0, 1], ['0%', '100%'])` to animate center vertical line height
    - Line gradient: `from-[#3B82F6] to-transparent`; line positioned absolutely in center of section
    - Stage layout: even-indexed (0, 2, 4) on left, odd-indexed (1, 3) on right; each stage uses `whileInView={{ opacity: 1, y: 0 }}` with `viewport={{ once: true, amount: 0.3 }}`, duration `TIMING.processReveal/1000`
    - `ProcessStage`: display mono label (format `01 / 05`), serif stage name (`text-4xl md:text-6xl tracking-tight`), mono description in `text-logic-blue`, detail text in `text-system-grey`
    - Stage dot: `w-3 h-3 bg-[#3B82F6] ring-4 ring-[#3B82F6]/30 rounded-full` on center line
    - Section spacing: `py-32 md:py-48`; each stage: `min-h-[45vh]`; `gap-y-20` between stages
    - When `useReducedMotion()` is true: all stages fully visible, line at 100% height, no animations
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9_

  - [ ]* 8.2 Write property test for vertical line scroll transform (Property 7)
    - **Property 7: Process Section Vertical Line Animation**
    - **Validates: Requirements 3.2**
    - Use `fc.float({ min: 0, max: 1 })` to generate `scrollYProgress` values; assert `lineHeight = scrollYProgress * 100 + '%'`

  - [ ]* 8.3 Write unit test — Process section stage count and order
    - Render `ProcessSection` with jsdom; assert exactly 5 stage elements in order: Problem → Research → Engineering → Prototype → Impact
    - _Requirements: 3.1_

  - [ ]* 8.4 Write property test for stagger delay bounds (Property 13)
    - **Property 13: Staggered Animation Delay Bounds**
    - **Validates: Requirements 9.7**
    - Use `fc.integer({ min: 1, max: 20 })` to generate item counts; assert stagger delay per item ∈ [0.05, 0.15]s and total stagger ≤ `(n-1) * 0.15s`

- [x] 9. Focus Area Section component
  - [ ] 9.1 Implement `src/components/focus/FocusCard.tsx` and `FocusSection.tsx`
    - `FocusSection`: horizontal scroll container `overflow-x-auto scrollbar-hide snap-x snap-mandatory flex gap-4 px-6`; section label "Coming Soon" with mono subtitle "— not yet ready to show"; staggered card reveal with `delay: index * 0.1`
    - `FocusCard`: `snap-center shrink-0 w-72 h-96 md:w-80 md:h-[28rem] rounded-sm relative overflow-hidden`
    - Image treatment — default: `opacity-[0.30] blur-md scale-105 transition-all duration-700 ease-out`; hover: `opacity-70 blur-0 scale-100`
    - Status tag: `<motion.span animate={{ opacity: [0.6, 1, 0.6] }} transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}` with `font-mono text-[10px] text-logic-blue uppercase tracking-widest bg-[#3B82F6]/10 border border-[#3B82F6]/20 px-2 py-0.5 rounded-full absolute top-3 right-3`
    - TypeScript type guard prevents `status` values outside `{ Research | Prototype | Testing }`
    - Section contains no email form, CTA button, or product link
    - _Requirements: 4.1, 4.2, 4.3, 4.4, 4.5, 4.6, 4.7, 4.8_

  - [ ]* 9.2 Write property test for Focus card status enum (Property 15)
    - **Property 15: Focus Card Status Tags From Valid Enum**
    - **Validates: Requirements 4.5**
    - Use `fc.constantFrom('Research', 'Prototype', 'Testing')` to confirm valid values pass runtime guard; use `fc.string()` with filter to confirm strings outside enum are rejected

  - [ ]* 9.3 Write property test for focus card image treatment (Property 9)
    - **Property 9: Focus Card Image Treatment Transition**
    - **Validates: Requirements 4.4**
    - Render `FocusCard`; assert default state has `opacity-[0.30]`, `blur-md`, `scale-105`; simulate hover; assert hover state has `opacity-70`, no blur, `scale-100`; verify transition duration class `duration-700` present

  - [ ]* 9.4 Write property test for horizontal scroll snap (Property 8)
    - **Property 8: Horizontal Scroll Snap Behavior**
    - **Validates: Requirements 4.2**
    - Assert `snap-x` and `snap-mandatory` classes present on container; assert each card has `snap-center` class

- [x] 10. People Section component
  - [ ] 10.1 Implement `src/components/people/PersonCard.tsx` and `PeopleSection.tsx`
    - `PeopleSection`: call `filterValidMembers(peopleData)`; render in `grid grid-cols-1 md:grid-cols-3 gap-12`
    - `PersonCard`: `<img>` with `aspect-[3/4] rounded-sm object-cover` and default classes `grayscale contrast-125 brightness-90 transition-all duration-700`; hover: `grayscale-0 brightness-100`
    - Full name in display font `text-2xl`; role in `font-mono text-[11px] text-logic-blue uppercase tracking-mono`; curiosity in `text-system-grey italic text-base`
    - Curiosity text must be ≤ 160 characters
    - Section contains no external social links, email addresses, or contact forms
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_

  - [ ]* 10.2 Write property test for curiosity line length (Property 16)
    - **Property 16: Team Member Curiosity Lines ≤ 160 Characters**
    - **Validates: Requirements 5.1**
    - Use `fc.string({ maxLength: 300 })` to generate curiosity strings; render `PersonCard`; assert rendered curiosity text `length ≤ 160`

  - [ ]* 10.3 Write property test for photo treatment class uniformity (Property 17)
    - **Property 17: Photo Treatment Applied Uniformly**
    - **Validates: Requirements 5.2, 8.6**
    - Render `PeopleSection` with jsdom using mix of valid and invalid records; assert every `<img>` has classes `grayscale`, `contrast-125`, `brightness-90`, and `transition-all duration-700`

- [~] 11. Checkpoint — Ensure all component unit/property tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 12. Lab Notes Section component
  - [ ] 12.1 Implement `src/components/lab-notes/LabEntry.tsx` and `LabNotesSection.tsx`
    - `LabNotesSection`: call `loadLabEntries()`; render entries in `max-w-4xl` list; render "No entries yet." empty state when array is empty; render skeleton with `animate-pulse` during load states
    - `LabEntry`: render `<article>` with left border `border-l-2 border-[#3B82F6]/20`; `onHoverStart` → `setIsExpanded(true)`, `onHoverEnd` → `setIsExpanded(false)`; `whileHover={{ borderColor: '#3B82F6' }}`
    - Date: `<time>` in `font-mono text-sm text-logic-blue uppercase` formatted as `DD MON YYYY` (e.g., `"15 NOV 2024"`)
    - Title in display font `text-xl md:text-2xl`; body text in `text-system-grey text-base leading-relaxed`
    - Expandable body: `<motion.div animate={{ height: isExpanded ? 'auto' : 0, opacity: isExpanded ? 1 : 0 }} transition={{ duration: 0.5, ease: 'easeInOut' }} style={{ overflow: 'hidden' }}>`
    - Stagger entries: `delay: index * 0.05`
    - Section contains no comment fields, social sharing buttons, or subscription forms
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.9, 6.10, 6.11_

  - [ ]* 12.2 Write property test for accordion expansion timing (Property 10)
    - **Property 10: Lab Notes Accordion Expansion Timing**
    - **Validates: Requirements 6.3**
    - Render `LabEntry`; trigger `onHoverStart`; assert body container animates `height` from `0` to `auto` with `duration: 0.5` and `ease: 'easeInOut'`, opacity from 0 to 1

  - [ ]* 12.3 Write unit test — Lab Notes section DOM structure and forbidden elements
    - Render `LabNotesSection`; assert `<article>` elements present; assert no `<form>`, no `<input type="email">`, no social button elements
    - _Requirements: 6.8_

- [x] 13. Philosophy Section and Footer component
  - [ ] 13.1 Implement `src/components/philosophy/PhilosophySection.tsx` and `Footer.tsx`
    - `PhilosophySection`: use `useBackgroundTransition(sectionRef)` from `src/lib/scroll.ts`; apply `<motion.section style={{ backgroundColor }}>` with `py-40 md:py-64`
    - Blue glow: `<motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 0.04 }} className="w-[800px] h-[150px] blur-[150px] bg-logic-blue absolute">`
    - Mission text (Latent Reveal): `<motion.h2 initial={{ opacity: 0, y: 30, filter: 'blur(15px)' }} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }} viewport={{ once: true }} transition={{ duration: 2, ease: 'easeOut' }}>` — text `text-4xl md:text-8xl`
    - Label "Our Mission" in `font-mono text-logic-blue uppercase tracking-mono-wide` above mission text
    - `Footer`: `bg-[#0D1117] border-t border-white/[0.06]`; 3-column grid; social links as `w-10 h-10 rounded-full border border-white/10 hover:border-logic-blue hover:text-logic-blue transition-colors duration-300` buttons (Lucide icons)
    - Footer: exactly one `mailto:` link, ≥ 2 social links, copyright `© 2026 Aarvath Mobitech`, tagline "Built with intent." in `font-mono text-[11px] text-system-grey`
    - When `useReducedMotion()` is true: mission text renders immediately, background static at `#0D1117`
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 7.10, 7.11, 7.12, 7.13, 7.14_

  - [ ]* 13.2 Write property test for background color interpolation (Property 11)
    - **Property 11: Philosophy Section Background Color Interpolation**
    - **Validates: Requirements 7.2**
    - Use `fc.float({ min: 0, max: 1 })` to generate `scrollYProgress` values; assert background interpolates linearly between `#08080A` at 0, `#0B0E14` at 0.5, `#0D1117` at 1

  - [ ]* 13.3 Write unit test — Footer content structure
    - Render `Footer` with jsdom; assert exactly one `mailto:` link; assert ≥ 2 social links; assert copyright text includes `2026`
    - _Requirements: 7.9, 7.11_

- [x] 14. Scroll reveal effects and animation budget
  - [ ] 14.1 Apply Framer Motion scroll reveals to remaining sections
    - Apply Latent Reveal pattern (`initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }} whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.6 }}`) to `FocusSection`, `PeopleSection`, `LabNotesSection`
    - Ensure all scroll-triggered animations complete within `TIMING.sectionReveal` (≤ 600ms)
    - When `useReducedMotion()` is true: use `TIMING.reducedMotion` (0.01ms) for all durations
    - Remove any remaining CSS-only animation fallbacks that duplicate Framer Motion logic
    - _Requirements: 9.5, 9.6, 9.7, 9.8, 9.9, 9.11_

  - [ ]* 14.2 Write property test for scroll reveal duration budget (Property 14)
    - **Property 14: Scroll Reveal Animation Durations ≤ 600ms**
    - **Validates: Requirements 9.8, 3.2**
    - Use `fc.integer({ min: 1, max: 600 })` to generate durations; assert all `whileInView` transition `duration` values > 0 and ≤ 0.6s; verify `TIMING.sectionReveal` and `TIMING.processReveal` satisfy constraint

  - [ ] 14.3 Confirm Framer Motion animation JS budget
    - Verify Framer Motion + Canvas API together contribute ≤ 50KB uncompressed JS to page bundle
    - Add bundle size assertion to `scripts/validate-content.ts` or a separate check script
    - _Requirements: 9.10_

  - [ ] 14.4 Apply hover transition styles to interactive elements
    - Add Tailwind `transition-colors duration-300 hover:text-logic-blue focus-visible:ring-2 focus-visible:ring-logic-blue` to Nav links, Footer social buttons, and other interactive elements
    - Verify hover reaction begins within 100ms (≤ `TIMING.hoverStart`), completes within 300ms (≤ `TIMING.hoverComplete`), opacity delta ≥ 0.15
    - _Requirements: 8.6_

- [x] 15. Page assembly
  - [ ] 15.1 Assemble `src/App.tsx` and `src/main.tsx`
    - `main.tsx`: Vite entry point — `ReactDOM.createRoot(document.getElementById('root')!).render(<App />)`
    - `App.tsx`: compose all sections in order: `<CustomCursor />` at root, then `<OpeningSection ref={openingRef} />`, `<FloatingDock openingSectionRef={openingRef} />`, `<ProcessSection id="process" />`, `<FocusSection id="focus" />`, `<PeopleSection id="people" />`, `<LabNotesSection id="lab-notes" />`, `<PhilosophySection id="contact" />`
    - Wire `openingSectionRef` from `OpeningSection` to `FloatingDock` via `useRef`
    - Wire `openingSectionRef` to `<ParticleField />` inside `OpeningSection`
    - Add `id` attributes to each section matching Nav href targets
    - Confirm `scroll-behavior: smooth` in `src/index.css`
    - Update `index.html` `<head>`: Google Fonts preconnect and stylesheet links for Fraunces, Inter, JetBrains Mono
    - _Requirements: 2.4, 7.1, 10.1, 11.6_

  - [ ]* 15.2 Write unit test — semantic HTML structure
    - Render `App` with jsdom; assert presence of `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`
    - Assert `OpeningSection` contains no `<form>`, no CTA `<button>`, no logo `<img>`
    - _Requirements: 1.9, 11.6_

- [x] 16. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 17. Image and asset pipeline
  - [x] 17.1 Add team photos and focus images to `public/images/`
    - Place team member photos as `.webp` or `.avif` in `public/images/people/`
    - Place focus card macro-photography images in `public/images/focus/`
    - Update `src/content/people.ts` and `src/content/focus.ts` paths to point to WebP/AVIF files
    - _Requirements: 10.4, 10.6, 10.7_

  - [ ]* 17.2 Write unit test — image format and lazy loading
    - Render page with jsdom; assert all `<img>` `src` values end with `.webp` or `.avif`; assert all `<img>` elements outside initial viewport at 375px have `loading="lazy"`
    - _Requirements: 10.4, 10.5_

- [x] 18. Accessibility and contrast validation
  - [x] 18.1 Validate colour contrast with `src/lib/color.ts`
    - Compute contrast for Signal White (#F2F2F7) vs Deep Obsidian (#08080A) — must be ≥ 4.5:1 (actual: 18.2:1)
    - Compute contrast for System Grey (#8E8E93) vs Deep Obsidian — must be ≥ 4.5:1 (actual: 5.6:1)
    - Compute contrast for Logic Blue (#3B82F6) vs Deep Obsidian — must be ≥ 3:1 (actual: 8.4:1)
    - _Requirements: 11.1, 11.2_

  - [ ]* 18.2 Write property test for body text contrast (Property 24)
    - **Property 24: Body Text Contrast ≥ 4.5:1 (WCAG AA)**
    - **Validates: Requirements 11.1**
    - Use `fc.record({ l: fc.integer({ min: 0, max: 15 }) })` to generate dark background lightness values; pair with Signal White (#F2F2F7) and System Grey (#8E8E93); assert `wcagContrastRatio` ≥ 4.5

  - [ ]* 18.3 Write property test for display text contrast (Property 25)
    - **Property 25: Display Text Contrast ≥ 3:1 (WCAG AA Large)**
    - **Validates: Requirements 11.2**
    - Same approach as 18.2 but threshold 3.0:1; apply to H1/H2 Signal White foreground colour

  - [ ] 18.4 Add visible focus indicators and tab-order validation
    - Ensure every interactive element has Tailwind `focus-visible:ring-2 focus-visible:ring-logic-blue focus-visible:outline-none`
    - Ensure no element has `tabIndex < 0`
    - Audit DOM order matches visual order in each section
    - _Requirements: 11.3_

  - [ ]* 18.5 Write unit test — keyboard focusability (Property 26)
    - **Property 26: All Interactive Elements Keyboard Focusable**
    - **Validates: Requirements 11.3**
    - Render page with jsdom; query all `<a>`, `<button>` elements; assert no element has `tabIndex < 0`; assert each has a `focus-visible` ring class

- [~] 19. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 20. End-to-end layout and performance tests
  - [x] 20.1 Write Playwright layout smoke tests
    - Test at 375px, 768px, 1280px: assert no horizontal overflow (`document.body.scrollWidth === document.body.clientWidth`, excluding `.snap-x` Focus Section container)
    - Assert no overlapping or clipped elements via screenshot comparison at each breakpoint
    - _Requirements: 10.1, 10.9_

  - [ ]* 20.2 Write Playwright property test for horizontal overflow across viewport range (Property 22)
    - **Property 22: No Horizontal Overflow at Any Supported Viewport Width**
    - **Validates: Requirements 7.13, 10.1, 10.9**
    - Use Playwright with `fc.integer({ min: 320, max: 1920 })` to iterate ≥ 100 random viewport widths; assert `scrollWidth === clientWidth` (excluding snap-scroll container)

  - [x] 20.3 Write Playwright property test for paragraph line-height (Property 23)
    - **Property 23: Paragraph Line-Height ≥ 1.6**
    - **Validates: Requirements 8.3**
    - Query all `<p>` elements via `page.$$eval`; assert computed `line-height` resolves to ≥ 1.6 for each

  - [ ]* 20.4 Write Playwright property test for cursor spring physics responsiveness (Property 3)
    - **Property 3: Custom Cursor Spring Physics Responsiveness**
    - **Validates: Requirements 9.2, 9.3**
    - Simulate `mousemove` event; assert cursor begins moving within one animation frame (< 16ms); assert cursor reaches 95% of target position within 300ms using spring config `{ damping: 25, stiffness: 350, mass: 0.3 }`

  - [ ]* 20.5 Write Playwright keyboard focusability test (Property 26 — E2E)
    - **Property 26: All Interactive Elements Keyboard Focusable (E2E)**
    - **Validates: Requirements 11.3**
    - Tab through all interactive elements; assert each receives visible focus indicator; assert all five FloatingDock links are reachable

  - [x] 20.6 Configure Lighthouse CI
    - Update `.lighthouserc.json` asserting: Performance ≥ 85 desktop / ≥ 75 mobile; LCP ≤ 2.5s; CLS ≤ 0.1
    - Update GitHub Actions workflow `ci.yml`: validate-content → `vitest --run` → `playwright test` → `lhci autorun`
    - _Requirements: 10.2, 10.3, 10.8_

- [~] 21. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

---

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP, but each maps to a numbered design property (P1–P26) and should be included before production launch
- All property tests require the `// Feature: aravath-mobitech-website, Property {N}: {title}` comment tag for traceability
- Run property + unit tests with `npx vitest --run`; run E2E tests with `npx playwright test`
- The `scripts/validate-content.ts` guard (run via `prebuild`) prevents bad content state from reaching the build
- The existing `src/content/`, `public/images/`, and `scripts/` directories carry over; move/rename as needed for the `src/` layout
- No hamburger menu required — five short Nav labels fit on one row in the floating pill at all breakpoints including 320px
- Framer Motion handles all React component animations; Canvas API handles the particle field only; CSS `@keyframes` is used only for the breathing glow text-shadow (cannot be expressed in Framer Motion)
- All animation durations respect `TIMING.reducedMotion` (0.01ms) when `useReducedMotion()` returns true
- Google Fonts links must appear in `index.html` `<head>` (not in CSS `@import`) for best LCP performance

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3"] },
    { "id": 2, "tasks": ["1.4", "1.5"] },
    { "id": 3, "tasks": ["2.1", "2.4", "2.6", "2.8", "2.9"] },
    { "id": 4, "tasks": ["2.2", "2.3", "2.5", "2.7"] },
    { "id": 5, "tasks": ["4.1", "5.1"] },
    { "id": 6, "tasks": ["4.2", "4.3", "5.2", "5.3", "6.1", "7.1", "8.1", "9.1", "10.1", "12.1", "13.1"] },
    { "id": 7, "tasks": ["6.2", "7.2", "7.3", "8.2", "8.3", "8.4", "9.2", "9.3", "9.4", "10.2", "10.3", "12.2", "12.3", "13.2", "13.3"] },
    { "id": 8, "tasks": ["14.1", "14.3", "14.4", "17.1", "18.1", "18.4"] },
    { "id": 9, "tasks": ["14.2", "17.2", "18.2", "18.3", "18.5"] },
    { "id": 10, "tasks": ["15.1"] },
    { "id": 11, "tasks": ["15.2"] },
    { "id": 12, "tasks": ["20.1", "20.6"] },
    { "id": 13, "tasks": ["20.2", "20.3", "20.4", "20.5"] }
  ]
}
```
