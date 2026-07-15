# Design Document — Aravath Mobitech Website

## Overview

The Aravath Mobitech website is a single-page, scroll-based marketing/identity site built to communicate engineering philosophy, process, and team — not products or services. It targets potential collaborators, talent, and industry peers, and must feel premium, dark, quiet, and intelligent.

**Tech Stack Decision:** React + Vite with static build output is the chosen architecture. It provides:
- Fast build times with HMR during development
- Static site generation (no server runtime needed) with optimized bundles
- Native ESM support for better tree-shaking
- Manual control over image optimization pipeline via imagemin
- Easy markdown ingestion for Lab Notes (via `gray-matter` + `remark`)
- Strong TypeScript support
- Excellent Lighthouse scores with zero runtime overhead

Vite eliminates the framework overhead of Next.js while maintaining all required capabilities for a static marketing site. The build output is a folder of HTML/CSS/JS files deployable to any static host.

**Design Language:** Pure Black (#000000) background system with 21:1 contrast, larger typography scale (text-9xl, text-[10rem]), and restructured Process section with stage index positioning.

**Language:** TypeScript  
**Styling:** Tailwind CSS (utility-first, no CSS modules)  
**Animation:** Framer Motion for React components, Canvas API for particle field  
**Icons:** Lucide React  
**Fonts:** Google Fonts — Fraunces (serif), Inter (sans), JetBrains Mono (mono)  
**Testing:** Vitest + jsdom for unit/property tests; Playwright for layout smoke tests; fast-check for property-based tests

---

## Architecture

```
aarvath/
├── src/
│   ├── main.tsx                # Vite entry point
│   ├── App.tsx                 # Root component — assembles all sections
│   ├── components/
│   │   ├── canvas/
│   │   │   └── ParticleField.tsx      # Canvas-based particle animation
│   │   ├── cursor/
│   │   │   └── CustomCursor.tsx       # Framer Motion spring-physics cursor
│   │   ├── opening/
│   │   │   └── OpeningSection.tsx     # Full-screen intro with timed reveal
│   │   ├── nav/
│   │   │   └── FloatingDock.tsx       # Glassmorphic scroll-triggered nav
│   │   ├── process/
│   │   │   ├── ProcessSection.tsx     # Section container with scroll line
│   │   │   └── ProcessStage.tsx       # Individual stage card
│   │   ├── focus/
│   │   │   ├── FocusSection.tsx       # Horizontal scroll container
│   │   │   └── FocusCard.tsx          # Individual specimen card
│   │   ├── people/
│   │   │   ├── PeopleSection.tsx      # Grid layout container
│   │   │   └── PersonCard.tsx         # Individual team member card
│   │   ├── lab-notes/
│   │   │   ├── LabNotesSection.tsx    # Accordion list container
│   │   │   └── LabEntry.tsx           # Hover-expandable entry
│   │   └── philosophy/
│   │       ├── PhilosophySection.tsx  # Closing section with bg interpolation
│   │       └── Footer.tsx             # Structured 3-column footer
│   ├── content/
│   │   ├── lab-notes/          # *.md files (one per Lab Entry)
│   │   ├── people.ts           # Team member data (typed)
│   │   ├── process.ts          # Five-stage data (typed)
│   │   ├── focus.ts            # Focus card data (typed)
│   │   └── footer.ts           # Footer links and contact data
│   ├── lib/
│   │   ├── lab-notes.ts        # Markdown loader + validator
│   │   ├── people.ts           # People data validator/filter
│   │   ├── animation.ts        # Motion timing constants (TIMING)
│   │   ├── scroll.ts           # Scroll utilities (useNavVisibility, useBackgroundTransition)
│   │   ├── use-scroll-reveal.ts # whileInView hook wrapper
│   │   ├── color.ts            # HSL/hex conversion, contrast ratio utilities
│   │   └── breakpoints.ts      # Viewport breakpoint constants
│   └── hooks/
│       ├── useReducedMotion.ts    # Detects prefers-reduced-motion
│       └── useCursorPosition.ts   # Tracks mouse position for custom cursor
├── public/
│   └── images/
│       ├── focus/              # Macro-photography WebP/AVIF images
│       └── people/             # Team portrait WebP/AVIF images
├── tailwind.config.js          # Design tokens, custom colors, typography
├── vite.config.ts              # Build config, image optimization plugins
└── tests/
    ├── unit/                   # Vitest unit + property tests
    └── e2e/                    # Playwright layout smoke tests
```

The page is a single-page React application built with Vite. The build output (`dist/` directory) contains static HTML/CSS/JS files deployable to any CDN or static host (Vercel, Netlify, S3+CloudFront, GitHub Pages).

---

## Components and Interfaces

### ParticleField (Canvas Component)

Renders an animated Canvas particle field with connection algorithm for the Opening Section.

```ts
// components/canvas/ParticleField.tsx
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface ParticleFieldProps {
  particleCount?: number;      // 60–70 particles
  velocity?: number;           // 0.15px per frame
  connectionDistance?: number; // 120px
  lineOpacity?: number;        // 0.05 (5%)
  particleColor?: string;      // '#3B82F6' (Logic Blue)
  particleRadius?: number;     // 2px
}
```

**Implementation Algorithm:**

1. **Initialization:** Create `particleCount` particles with random positions within canvas bounds, assign random velocity vectors with magnitude ≤ `velocity`
2. **Animation Loop (requestAnimationFrame):** Update positions each frame, wrap edges (if x > width, x = 0; vice versa), then draw connections and particles
3. **Connection Algorithm:** For each unique particle pair (i, j), compute Euclidean distance `d = sqrt((xi-xj)² + (yi-yj)²)`; if `d < connectionDistance` (120px), draw line with `opacity = lineOpacity * (1 - d / connectionDistance)`
4. **Responsive Behavior:** ResizeObserver recalculates canvas dimensions on container resize; particle positions scale proportionally
5. **Performance Target:** Each frame (position updates + connection calculations + draw calls) must complete in under 16ms for 60fps
6. **Reduced Motion:** Check `window.matchMedia('(prefers-reduced-motion: reduce)')` on mount; skip `requestAnimationFrame` loop entirely if active

---

### CustomCursor (Spring Physics)

Renders a custom cursor with Framer Motion spring physics, visible only on pointer-fine devices.

```ts
// components/cursor/CustomCursor.tsx
import { motion, useSpring, useMotionValue } from 'framer-motion';

interface CustomCursorProps {
  baseSize?: number;    // 14px default
  hoverSize?: number;   // 44px on hover
  baseOpacity?: number; // 0.4 (40%)
  hoverOpacity?: number; // 0.8 (80%)
  springConfig?: {
    damping: number;    // 25
    stiffness: number;  // 350
    mass: number;       // 0.3
  };
}
```

**Spring Physics Configuration:**
- `useMotionValue(0)`: Stores raw mouse x/y coordinates without re-render
- `useSpring(cursorX, { damping: 25, stiffness: 350, mass: 0.3 })`: Applies spring physics
- **Damping (25):** Controls oscillation decay — reduces bouncing while allowing smooth approach
- **Stiffness (350):** Controls spring tension — cursor catches up quickly to mouse position
- **Mass (0.3):** Low inertia — highly responsive to directional changes

**Hover Detection:** `mouseover` events on `a`, `button`, `[role="button"]`, `input`, `textarea`, `select` selectors expand cursor from `baseSize` (14px) to `hoverSize` (44px) with border opacity 40% → 80%

**Desktop Only:** Rendered inside a `@media (hover: hover) and (pointer: fine)` conditional; body `cursor: none` is set only when cursor is rendered

---

### OpeningSection

Full-screen section with timed text reveal, particle field, ambient glow, and breathing animation.

```ts
// components/opening/OpeningSection.tsx
interface OpeningSectionProps {
  onScrollAway?: () => void;
}
```

**Display Behavior:**
- Single text line only: "Every breakthrough begins with a question."
- Text size: text-5xl (mobile) → text-8xl (tablet) → text-9xl (desktop)
- NO second text line or company name below hero text
- NO ChevronDown scroll indicator icon

**Corner Labels:**
- Bottom-left: "AARVATH MOBITECH" (System Grey #8E8E93, JetBrains Mono 11px uppercase, 0.25em letter-spacing) appears at 3s delay
- Top-right: "END OF INTRO" (Logic Blue #3B82F6, JetBrains Mono 11px uppercase, 0.25em letter-spacing) appears at 4s delay

Uses Framer Motion `initial`/`animate`/`transition` props orchestrated via `TIMING` constants. The particle field (`<ParticleField />`) is conditionally rendered based on `useReducedMotion()`. The breathing glow is a CSS `@keyframes` animation on the text `text-shadow` property with `6s ease-in-out infinite` duration.

---

### FloatingDock (Navigation)

Glassmorphic navigation pill that fades in after scrolling 70% through the Opening Section using `useScroll` + `useTransform`.

```ts
// components/nav/FloatingDock.tsx
const NAV_LINKS = [
  { label: 'Process',    href: '#process' },
  { label: 'Coming Soon', href: '#focus' },
  { label: 'People',     href: '#people' },
  { label: 'Lab Notes',  href: '#lab-notes' },
  { label: 'Contact',    href: '#contact' },
];
```

**Scroll Detection:**

```ts
// lib/scroll.ts
export function useNavVisibility(openingSectionRef: React.RefObject<HTMLElement>) {
  const { scrollYProgress } = useScroll({
    target: openingSectionRef,
    offset: ['start start', 'end start'],
  });
  const navOpacity = useTransform(scrollYProgress, [0.7, 0.8], [0, 1]);
  const navY = useTransform(scrollYProgress, [0.7, 0.8], [80, 0]);
  return { navOpacity, navY };
}
```

**Glassmorphism Styling (Tailwind):**
```
bg-white/[0.04] backdrop-blur-2xl border border-white/[0.08] shadow-2xl rounded-full
```

Position: `fixed bottom-5 left-1/2 -translate-x-1/2 z-50`

Active link: `bg-white/10 text-white`  
Hover link: `text-white bg-white/[0.04]`  
Tap targets: minimum `min-w-[44px] min-h-[44px]` on all breakpoints

---

### ProcessSection (with Progressive Vertical Line)

Uses `useScroll` + `useTransform` to animate center line height 0% → 100% as the visitor scrolls through the section. The vertical line is either extremely subtle (1px at 10% opacity) or completely removed from the design.

```ts
// content/process.ts
interface ProcessStageData {
  id: string;         // '01' through '05'
  label: string;      // 'XX / 05' — e.g., '01 / 05'
  description: string; // Logic Blue mono 12px uppercase with 0.25em letter-spacing — e.g., "Invention and truth, executed diligently"
  title: string;      // Stage name — e.g., 'Problem' (text-5xl → text-7xl)
  detail: string;     // Body text in System Grey (text-lg, leading-relaxed), 2-3 sentences
}

const PROCESS_STAGES: ProcessStageData[] = [
  {
    id: '01',
    label: '01 / 05',
    description: 'Invention and truth, executed diligently',
    title: 'Problem',
    detail: 'We start by understanding the core challenge. What is the real problem we are trying to solve? This stage defines the constraints and sets the foundation for everything that follows.'
  },
  {
    id: '02',
    label: '02 / 05',
    description: 'Deep research and exploration',
    title: 'Research',
    detail: 'We explore the solution space systematically. What has been tried before? What are the fundamental principles at play? Research gives us the map before we build the territory.'
  },
  {
    id: '03',
    label: '03 / 05',
    description: 'Building systems that work',
    title: 'Engineering',
    detail: 'This is where ideas become reality. We design, build, and integrate systems with precision. Engineering is about making the invisible visible and the impossible possible.'
  },
  {
    id: '04',
    label: '04 / 05',
    description: 'Testing hypotheses in reality',
    title: 'Prototype',
    detail: 'We test our assumptions in the real world. Does it work as intended? What breaks? Prototyping is where theory meets practice and where we learn the most.'
  },
  {
    id: '05',
    label: '05 / 05',
    description: 'Delivering value',
    title: 'Impact',
    detail: 'The final stage is about delivering real value. How does this solution improve the world? Impact is the measure of everything that came before.'
  },
];
```

**Section Structure:**
- Section heading: "The process is the product." (text-4xl mobile → text-6xl desktop, display font Fraunces)
- Stage index: "01 / 05" positioned at TOP LEFT of viewport (fixed or sticky), updates as visitor scrolls through stages
- Vertical line: 1px Logic Blue (#3B82F6) at 10% opacity maximum OR removed entirely
- Stages alternate left/right of center axis

**Stage Content Display Order (Top to Bottom):**
1. **Description** (mono Logic Blue 12px uppercase, 0.25em letter-spacing)
2. **Title** (display font Fraunces, text-5xl mobile → text-7xl desktop, Signal White)
3. **Detail** (body text System Grey, Inter, text-lg, leading-relaxed)

**Line Animation:**

```ts
const { scrollYProgress } = useScroll({
  target: sectionRef,
  offset: ['start end', 'end start'],
});
const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
```

Line gradient: `from-[#3B82F6] to-transparent` (Logic Blue → transparent)

**Stage Layout:** Alternating sides — odd-numbered stages (1, 3, 5) on right, even-numbered (2, 4) on left. Each stage enters via `whileInView` with `viewport={{ once: true, amount: 0.3 }}`, duration `0.5s`.

**Stage Dot:** `w-3 h-3 bg-[#3B82F6] ring-4 ring-[#3B82F6]/30 rounded-full` positioned on center line at each stage's row midpoint.

**Spacing:** `py-64 md:py-96` on section; `min-h-[80vh]` per stage; vertical separation creates nearly full-viewport spacing between stages.

---

### FocusSection (Horizontal Scroll with Snap)

Renders focus area cards in a horizontal scrollable container with CSS scroll-snap.

```ts
// content/focus.ts
type FocusStatus = 'Research' | 'Prototype' | 'Testing';

interface FocusCardData {
  id: string;
  title: string;        // 'Intelligent Systems' | 'Smart Devices' | 'Automation' | 'AI' | 'Future Interfaces'
  status: FocusStatus;
  image: string;        // path to macro-photography WebP/AVIF in public/images/focus/
}
```

**Horizontal Scroll Container:**
```
overflow-x-auto scrollbar-hide snap-x snap-mandatory flex gap-4 px-6
```

Each card: `snap-center shrink-0 w-72 h-96 md:w-80 md:h-[28rem] rounded-sm relative overflow-hidden`

**Image Treatment (CSS + Framer Motion):**
- Default: `opacity-[0.30] blur-md scale-105 transition-all duration-700 ease-out`
- Hover: `opacity-70 blur-0 scale-100`

**Status Tag:**
```tsx
<motion.span
  className="absolute top-3 right-3 font-mono text-[10px] text-[#3B82F6] uppercase tracking-widest
             bg-[#3B82F6]/10 border border-[#3B82F6]/20 px-2 py-0.5 rounded-full"
  animate={{ opacity: [0.6, 1, 0.6] }}
  transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
/>
```

**Section Label:** `"Coming Soon"` heading above the scroll container with mono subtitle `"— not yet ready to show"`.

**Staggered Reveal:** Cards enter via `delay: index * 0.1` stagger from left.

---

### LabNotesSection (Hover-Expandable Accordion)

Entries expand vertically on hover, revealing body text with a 500ms transition.

```ts
// lib/lab-notes.ts
interface LabEntry {
  slug: string;
  date: string;   // Format: 'DD MON YYYY' e.g. '15 NOV 2024'
  title: string;  // ≤ 100 characters
  body: string;   // 1–200 words
}

export function validateLabEntry(raw: unknown): LabEntry | null
export function loadLabEntries(): LabEntry[]   // sorted reverse chronological, max 10
```

**Accordion Behavior:**

```tsx
// components/lab-notes/LabEntry.tsx
<motion.div
  className="border-l-2 border-[#3B82F6]/20 transition-colors duration-500 pl-4"
  onHoverStart={() => setIsExpanded(true)}
  onHoverEnd={() => setIsExpanded(false)}
  whileHover={{ borderColor: '#3B82F6' }}
>
  {/* always visible: date + title */}
  <motion.div
    animate={{ height: isExpanded ? 'auto' : 0, opacity: isExpanded ? 1 : 0 }}
    transition={{ duration: 0.5, ease: 'easeInOut' }}
    style={{ overflow: 'hidden' }}
  >
    {/* body text */}
  </motion.div>
</motion.div>
```

**Staggered Reveal:** Entries animate in with `delay: index * 0.05` (0.05s stagger).

**Loading/Empty States:** Skeleton placeholder with `animate-pulse` for loading; styled empty state `"No entries yet."` message for zero items.

---

### PhilosophySection (Static Background with Blue Glow)

The Philosophy section uses a static Pure Black (#000000) background. No background color interpolation is applied.

```ts
// No useBackgroundTransition hook — static #000000 background
```

**Blue Glow:** `initial={{ opacity: 0 }} whileInView={{ opacity: 0.04 }}` on a `w-[800px] h-[150px] blur-[150px] bg-[#3B82F6]` div

**Mission Text (Latent Reveal):**
```tsx
<motion.h2
  initial={{ opacity: 0, y: 30, filter: 'blur(15px)' }}
  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
  viewport={{ once: true }}
  transition={{ duration: 2, ease: 'easeOut' }}
>
  We turn ambitious questions into engineered reality.
</motion.h2>
```

**Typography Sizes:**
- Mission statement: text-5xl (mobile) → text-9xl (tablet) → text-[10rem] (desktop, 10rem = 160px)

**Section Spacing:** `py-40 md:py-64`

**Footer Background:** `bg-[#000000] border-t border-white/[0.06]`

---

### PersonCard

```ts
// content/people.ts
interface TeamMember {
  id: string;
  name: string;
  role: string;       // mono Logic Blue uppercase
  curiosity: string;  // ≤ 160 characters, System Grey italic
  photo: string;      // path to WebP/AVIF in public/images/people/
}
```

`lib/people.ts` exports `filterValidMembers(raw: Partial<TeamMember>[]): TeamMember[]` which removes records missing any of: `photo`, `name`, `role`, `curiosity`.

**Photo Treatment:**
- Default: `grayscale contrast-125 brightness-90 transition-all duration-700`
- Hover: `grayscale-0 brightness-100`

**Grid Layout:** `grid grid-cols-1 md:grid-cols-3 gap-12` with `aspect-[3/4]` images (`rounded-sm`)

---

### Footer

```ts
// content/footer.ts
interface SocialLink {
  platform: 'LinkedIn' | 'GitHub' | 'X';
  url: string;
  icon: LucideIcon;
}

interface FooterData {
  email: string;
  location: string;    // 'Bangalore, India'
  socialLinks: SocialLink[];   // ≥ 2
  copyrightYear: number;       // computed at build time
}
```

**3-Column Grid:** Brand column | Contact column (email + location) | Connect column (social icon buttons)

**Social Icons:** `w-10 h-10 rounded-full border border-white/10 hover:border-[#3B82F6] hover:text-[#3B82F6] transition-colors duration-300`

**Footer Background:** `bg-[#000000] border-t border-white/[0.06]`

---

## Data Models

### Color System (Design Tokens)

All colors defined in `tailwind.config.js` as named tokens with exact hex values.

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        // Background
        'pure-black': '#000000',  // HSL: 0° 0% 0% — base background (was deep-obsidian)

        // Text
        'signal-white':   '#F2F2F7', // HSL: 240° 22% 96% — primary text
        'system-grey':    '#8E8E93', // HSL: 240° 2% 57%  — secondary/mono text

        // Accent
        'logic-blue':     '#3B82F6', // HSL: 217° 91% 60% — single accent color
      },
    },
  },
};
```

**Contrast Ratios (on Pure Black #000000):**
- Signal White (#F2F2F7): **21:1** — exceeds WCAG AAA
- System Grey (#8E8E93): **5.6:1** — exceeds WCAG AA (4.5:1 threshold)
- Logic Blue (#3B82F6): **8.4:1** — exceeds WCAG AA

---

### Typography Scale

```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        sans:  ['Inter', 'system-ui', 'sans-serif'],
        mono:  ['JetBrains Mono', 'Courier New', 'monospace'],
      },
      fontSize: {
        'xs':   ['0.75rem',  { lineHeight: '1.6' }],  // 12px
        'sm':   ['0.875rem', { lineHeight: '1.6' }],  // 14px
        'base': ['1.125rem', { lineHeight: '1.6' }],  // 18px — minimum body
        'lg':   ['1.25rem',  { lineHeight: '1.6' }],  // 20px
        'xl':   ['1.5rem',   { lineHeight: '1.4' }],  // 24px
        '2xl':  ['2rem',     { lineHeight: '1.3' }],  // 32px
        '3xl':  ['2.5rem',   { lineHeight: '1.2' }],  // 40px
        '4xl':  ['3rem',     { lineHeight: '1.15' }], // 48px — section headings mobile
        '5xl':  ['4rem',     { lineHeight: '1.1' }],  // 64px — stage names mobile, mission mobile
        '6xl':  ['5rem',     { lineHeight: '1.05' }], // 80px — section headings desktop
        '7xl':  ['6rem',     { lineHeight: '1' }],    // 96px — stage names desktop
        '8xl':  ['8rem',     { lineHeight: '1' }],    // 128px — hero tablet
        '9xl':  ['8rem',     { lineHeight: '1' }],    // 128px — hero desktop, mission tablet
        '[10rem]': ['10rem', { lineHeight: '0.9' }],  // 160px — mission desktop (custom size)
      },
      letterSpacing: {
        'tight':      '-0.02em',
        'tighter':    '-0.04em',
        'mono':       '0.15em',
        'mono-wide':  '0.25em',
      },
    },
  },
};
```

**Typography Usage:**
- Hero text: text-5xl (mobile) → text-8xl (tablet) → text-9xl (desktop)
- Section headings ("The process is the product.", "The people asking the questions.", "What we're testing today."): text-4xl (mobile) → text-6xl (desktop)
- Stage names in Process section: text-5xl (mobile) → text-7xl (desktop)
- Mission statement: text-5xl (mobile) → text-9xl (tablet) → text-[10rem] (desktop)
- Stage descriptions (blue mono): 12px (custom, not in Tailwind scale — use `text-[12px]`)

**Font Loading (index.html head):**
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..700&family=Inter:wght@300;400;500&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
```

---

### Animation Timing Constants

```ts
// lib/animation.ts
export const TIMING = {
  // Opening Section
  openingDelay1:   1200,  // First text reveal delay — range [1000, 1500]ms
  openingFade:     700,   // Fade-in duration — range [600, 800]ms
  brandDelay:      3000,  // "AARVATH MOBITECH" label delay — 3000ms
  endIntroDelay:   4000,  // "END OF INTRO" label delay — 4000ms
  breathingGlow:   6000,  // Text glow animation cycle — 6000ms

  // Navigation
  navFadeIn:       300,   // Nav fade-in duration — ≤ 300ms
  navTranslateY:   80,    // Nav y-translation start distance (px)

  // Scroll Reveals
  processReveal:   500,   // Process stage reveal — range [400, 600]ms
  sectionReveal:   600,   // General section reveal — ≤ 600ms
  staggerShort:    50,    // Short stagger — 0.05s between items
  staggerMedium:   100,   // Medium stagger — 0.1s between items
  staggerLong:     150,   // Long stagger — 0.15s between items

  // Interactions
  hoverStart:      0,     // Hover reaction start — ≤ 100ms
  hoverComplete:   300,   // Standard hover transition complete — ≤ 300ms
  imageTreatment:  700,   // Photo/image hover transition — 700ms

  // Accordion
  accordionExpand: 500,   // Lab notes accordion expansion — 500ms easeInOut

  // Philosophy
  latentReveal:    2000,  // Mission text reveal — 2000ms

  // Reduced Motion
  reducedMotion:   0.01,  // Duration replacement for prefers-reduced-motion
} as const;
```

---

### Motion System (Framer Motion Patterns)

**1. Latent Reveal (whileInView):**
```tsx
<motion.div
  initial={{ opacity: 0, y: 20, filter: 'blur(8px)' }}
  whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
  viewport={{ once: true, amount: 0.3 }}
  transition={{ duration: 0.6 }}
/>
```

**2. Scroll-Linked Transform (useScroll + useTransform):**
```ts
const { scrollYProgress } = useScroll({
  target: sectionRef,
  offset: ['start end', 'end start'],
});
const lineHeight = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
// Note: Philosophy section background is static #000000 (no color interpolation)
```

**3. Spring Physics (Custom Cursor):**
```ts
const cursorX = useMotionValue(0);
const springX = useSpring(cursorX, { damping: 25, stiffness: 350, mass: 0.3 });
```

**4. Staggered Children:**
```tsx
{items.map((item, index) => (
  <motion.div
    key={item.id}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay: index * 0.05 }}
  />
))}
```

**5. Hover Expansion (Accordion):**
```tsx
<motion.div
  onHoverStart={() => setIsExpanded(true)}
  onHoverEnd={() => setIsExpanded(false)}
  animate={{
    height: isExpanded ? 'auto' : 0,
    opacity: isExpanded ? 1 : 0,
  }}
  transition={{ duration: 0.5, ease: 'easeInOut' }}
/>
```

**6. Infinite Loop (Pulsing Tag):**
```tsx
<motion.span
  animate={{ opacity: [0.6, 1, 0.6] }}
  transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
/>
```

---

### Responsive Breakpoints

```ts
// lib/breakpoints.ts
export const BREAKPOINTS = {
  mobileMin:  320,
  mobileMax:  767,
  tabletMin:  768,
  tabletMax:  1023,
  desktopMin: 1024,
  wideMin:    1280,
  maxLayout:  1920,
} as const;
```

Tailwind responsive prefixes: `sm:` (640px), `md:` (768px), `lg:` (1024px), `xl:` (1280px), `2xl:` (1536px)

---

### Imagery Guidelines

**Macro Photography (Focus Cards):**
- **Subject Matter:** Raw materials — aluminum, silicon wafers, copper traces, glass lenses, solder joints, PCB texture
- **Lighting:** Low-key / chiaroscuro — single light source, heavy shadows, dramatic contrast
- **Depth of Field:** Shallow (f/1.4–f/2.8), subject in focus, background heavily blurred
- **Color Palette:** Dark charcoal tones, metallic silver, cobalt blue accents, shadow black
- **Forbidden:** Text overlays, logos, UI mockups, stock 3D renders, cliché AI graphics (neural networks, generic circuit boards)

**Team Portraits (People Cards):**
- **Treatment:** High-contrast black-and-white, heavy grain (ISO 3200+ aesthetic)
- **Lighting:** Side-lit (45°), Rembrandt or split lighting
- **Pose:** Looking off-screen or working — not smiling directly at camera
- **Aspect Ratio:** 3:4 vertical portrait
- **Format:** WebP or AVIF, optimized

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The site has pure data-transformation functions (Lab Notes loading, team member filtering, animation config validation), interactive UI components with parameterized behavior (custom cursor spring physics, accordion, particle field connection algorithm), and universal layout and styling invariants that hold across continuous input ranges (viewport widths, entry counts, scroll positions). All properties are tested with **fast-check** (TypeScript PBT library) at a minimum of 100 iterations per property.

---

### Property 1: Canvas Particle Field Performance

*For any* Canvas particle field rendering frame with particle count between 60 and 70, the frame computation time (position updates + connection calculations + draw calls) SHALL complete in less than 16ms to maintain the 60fps target.

**Validates: Requirements 1.4, 9.1**

---

### Property 2: Canvas Particle Connection Algorithm Correctness

*For any* two particles in the particle field, a connection line SHALL be drawn if and only if their Euclidean distance is strictly less than `connectionDistance` (120px), and the line opacity SHALL equal `lineOpacity * (1 - distance / connectionDistance)`.

**Validates: Requirements 1.4, 9.1**

---

### Property 3: Custom Cursor Spring Physics Responsiveness

*For any* mouse movement event, the custom cursor position SHALL begin moving toward the new mouse coordinates within one animation frame (< 16ms), and SHALL reach 95% of the target position within 300ms using spring config `{ damping: 25, stiffness: 350, mass: 0.3 }`.

**Validates: Requirements 9.2, 9.3**

---

### Property 4: Custom Cursor Hover State Expansion

*For any* interactive element (`a`, `button`, `[role="button"]`, form inputs) in the DOM, when the mouse cursor enters that element's bounding box, the custom cursor diameter SHALL animate from `baseSize` (14px) to `hoverSize` (44px), and the border opacity SHALL increase from 40% to 80%.

**Validates: Requirements 9.2, 9.3**

---

### Property 5: Custom Cursor Desktop-Only Rendering

*For any* device viewport, the custom cursor SHALL render if and only if the device matches `@media (hover: hover) and (pointer: fine)`. On all other devices (touch screens, tablets, phones), the cursor element SHALL not be present in the DOM and the native cursor SHALL remain visible.

**Validates: Requirements 9.4**

---

### Property 6: Floating Dock Visibility Threshold

*For any* scroll position within the Opening Section, the Floating Dock SHALL have opacity 0 and y-translation 80px when `scrollYProgress < 0.7`, SHALL transition smoothly when `0.7 ≤ scrollYProgress ≤ 0.8`, and SHALL have opacity 1 and y-translation 0px when `scrollYProgress > 0.8`.

**Validates: Requirements 2.1, 2.8**

---

### Property 7: Process Section Vertical Line Animation

*For any* scroll position within the Process Section, the vertical center line height SHALL equal `scrollYProgress * 100%` (where scrollYProgress ranges from 0 at section entry to 1 at section exit), producing a progressive drawing effect as the visitor scrolls.

**Validates: Requirements 3.2**

---

### Property 8: Horizontal Scroll Snap Behavior

*For any* Focus Card in the horizontal scroll container, when scrolling stops, the scroll position SHALL snap such that one card is fully visible and center-aligned to the snap container's alignment point.

**Validates: Requirements 4.2**

---

### Property 9: Focus Card Image Treatment Transition

*For any* Focus Card, the background image SHALL have initial state (`opacity: 30%`, `blur: md`, `scale: 105%`) and hover state (`opacity: 70%`, `blur: 0`, `scale: 100%`), with transition duration of exactly 700ms and easing function `ease-out`.

**Validates: Requirements 4.4**

---

### Property 10: Lab Notes Accordion Expansion Timing

*For any* Lab Entry, when hover state changes from false to true, the body text container height SHALL animate from `0` to `auto` with duration exactly 500ms and easing `easeInOut`, and opacity SHALL animate from 0 to 1 over the same duration.

**Validates: Requirements 6.3**

---

### Property 11: Philosophy Section Static Background

*For any* scroll position within the Philosophy Section, the background color SHALL remain constant at #000000 (Pure Black) with no interpolation or color transitions applied.

**Validates: Requirements 7.2**

---

### Property 12: Animation Timing Values Are Within Spec Ranges

*For any* animation timing configuration generated from the `TIMING` constants, each value SHALL fall within its defined bounds:
- `openingDelay1` ∈ [1000, 1500]ms
- `brandDelay` = 3000ms
- `endIntroDelay` = 4000ms
- `openingFade` ∈ [600, 800]ms
- `processReveal` ∈ [400, 600]ms
- `sectionReveal` ∈ [0, 600]ms
- `navFadeIn` ≤ 300ms
- `hoverComplete` ≤ 300ms

**Validates: Requirements 1.5, 1.8, 1.9, 3.2, 9.8**

---

### Property 13: Staggered Animation Delay Bounds

*For any* collection of animated items (focus cards, lab entries, process stages) using staggered animation, the delay between consecutive items SHALL be between 0.05s and 0.15s inclusive, and the total stagger duration for `n` items SHALL not exceed `(n - 1) * 0.15s`.

**Validates: Requirements 9.7**

---

### Property 14: Scroll Reveal Animation Durations ≤ 600ms

*For any* scroll-triggered reveal animation (using `whileInView`) on the page, the animation `duration` value applied to that element SHALL be greater than 0ms and less than or equal to 600ms.

**Validates: Requirements 9.8, 3.2**

---

### Property 15: Focus Card Status Tags From Valid Enum

*For any* collection of `FocusCardData` objects passed to the rendering function, every card's `status` field SHALL be a member of `{ "Research", "Prototype", "Testing" }`. No card with a `status` value outside this set SHALL be rendered.

**Validates: Requirements 4.5**

---

### Property 16: Team Member Curiosity Lines ≤ 160 Characters

*For any* team member record rendered in the People Section, the `curiosity` field SHALL contain at most 160 characters.

**Validates: Requirements 5.1**

---

### Property 17: Photo Treatment Applied Uniformly

*For any* set of rendered team member profile cards, every `<img>` element within those cards SHALL have the default filter classes `grayscale contrast-125 brightness-90` and hover state `grayscale-0 brightness-100` with transition duration of exactly 700ms.

**Validates: Requirements 5.2, 8.6**

---

### Property 18: Invalid Team Member Records Excluded From Output

*For any* team member data record missing one or more required fields (`photo`, `name`, `role`, `curiosity`), the `filterValidMembers` function SHALL exclude that record from the returned array. The count of rendered profile cards SHALL equal the count of fully valid records only.

**Validates: Requirements 5.7**

---

### Property 19: Lab Notes Display Count Within Bounds

*For any* data source containing `n` Lab Entry items (`n ≥ 0`), the Lab Notes Section SHALL display exactly `min(n, 10)` entries when `n ≥ 3`, and all `n` entries without error when `n < 3`.

**Validates: Requirements 6.1, 6.11**

---

### Property 20: Lab Entry Fields Satisfy Length Constraints

*For any* `LabEntry` object, `validateLabEntry` SHALL accept the entry if and only if: `title.length ≤ 100`, the `body` word count is between 1 and 200 inclusive, and `date` matches the pattern `DD MON YYYY` (e.g., `"15 NOV 2024"`).

**Validates: Requirements 6.2**

---

### Property 21: Lab Entries Rendered in Reverse Chronological Order

*For any* collection of Lab Entry items with distinct dates, the rendered order in the Lab Notes Section SHALL be strictly descending by date — for any adjacent rendered pair `(i, i+1)`, entry `i`'s date SHALL be greater than or equal to entry `i+1`'s date.

**Validates: Requirements 6.5**

---

### Property 22: No Horizontal Overflow at Any Supported Viewport Width

*For any* viewport width `w` in the range [320, 1920]px, the document body's `scrollWidth` SHALL equal its `clientWidth`, confirming no element causes horizontal overflow or clipping (excluding intentionally scrollable containers such as the Focus Section).

**Validates: Requirements 7.13, 10.1, 10.9**

---

### Property 23: Paragraph Line-Height ≥ 1.6

*For any* paragraph-level (`<p>`) element rendered in any section, the computed `line-height` value SHALL be at least 1.6 (unitless or equivalent).

**Validates: Requirements 8.3**

---

### Property 24: Body Text Contrast ≥ 4.5:1 (WCAG AA)

*For any* body text element using System Grey (#8E8E93) on the Pure Black background (#000000), the WCAG 2.1 contrast ratio SHALL be at least 4.5:1 (actual: 5.6:1).

**Validates: Requirements 11.1**

---

### Property 25: Display Text Contrast ≥ 3:1 (WCAG AA Large)

*For any* large display heading element using Signal White (#F2F2F7) on the Pure Black background (#000000), the WCAG 2.1 contrast ratio SHALL be at least 3.0:1 (actual: 21:1, exceeds AAA).

**Validates: Requirements 11.2**

---

### Property 26: All Interactive Elements Keyboard Focusable

*For any* interactive element rendered on the page (nav links, focus cards, scroll indicator), the element SHALL be reachable via sequential Tab key navigation in DOM order, SHALL display a visible focus indicator via `:focus-visible`, and SHALL have a non-negative `tabIndex`.

**Validates: Requirements 11.3**

---

## Error Handling

### Missing or Invalid Content Data

- **Team members:** `filterValidMembers()` silently drops records with missing fields. The page renders with however many valid records exist — including zero. No runtime crash.
- **Lab entries:** `validateLabEntry()` returns `null` for invalid entries. `loadLabEntries()` filters nulls before sorting. If zero valid entries exist, the Lab Notes section renders an empty state (`"No entries yet."` styled message). No error thrown.
- **Focus cards:** Data is static and typed at compile time — TypeScript prevents invalid `FocusStatus` values at build time.
- **Process stages:** Static typed data. Build fails if a stage is missing or malformed (compile error).

### Reduced Motion

All animation-related CSS transitions include a `@media (prefers-reduced-motion: reduce)` override setting `animation-duration: 0.01ms; transition-duration: 0.01ms`. The `useReducedMotion()` hook mirrors this at the React level for JS-driven delays (opening text reveal, particle field). The TIMING constant `reducedMotion: 0.01` is used as the replacement duration for all Framer Motion transitions when reduced motion is active.

### Canvas Particle Field

The `ParticleField` component checks `matchMedia('(prefers-reduced-motion: reduce)')` on mount and skips the `requestAnimationFrame` loop entirely. On resize events, the canvas dimensions recalculate and particles are repositioned proportionally; this prevents a brief flash of incorrect layout.

### Image Load Failures

Team photos and focus card images are `<img>` elements with descriptive `alt` text (informational) or `alt=""` (decorative). Broken image states gracefully collapse to the card background color. Focus card SVG images in `public/images/focus/` have no network dependency.

### Navigation at Small Viewport

At viewport widths < 480px, the five Nav link labels truncate gracefully within the pill container — tap targets remain ≥ 44×44px. The `rounded-full` pill adapts its width to content with `flex gap-1 px-3`. No hamburger drawer is required because the five short labels fit on a single row at minimum.

### Build-Time Validation

`scripts/validate-content.ts` runs during `vite build` and:
1. Validates all Lab Entry markdown files against the `LabEntry` schema (date format, word count, title length)
2. Validates all team member records (all four required fields present)
3. Asserts exactly five Process stages and five Focus cards are defined
4. Exits with non-zero code on failure, preventing a bad build from deploying

---

## Testing Strategy

### Dual Testing Approach

Both property tests and unit/example tests are required and complementary:

- **Property tests** (fast-check + Vitest): verify universal invariants across many generated inputs — data validation, animation timing ranges, layout logic, ordering, filtering, algorithm correctness
- **Unit / example tests** (Vitest + jsdom): verify specific behaviors with concrete inputs — DOM structure, element counts, semantic HTML, presence/absence of required elements
- **E2E / layout smoke tests** (Playwright): verify rendered layout at defined breakpoints, measure Lighthouse scores, check no horizontal overflow

### Property-Based Testing Setup

```ts
// tests/unit/lab-notes.property.test.ts
import { fc } from '@fast-check/vitest';
import { validateLabEntry } from '../../src/lib/lab-notes';

// Feature: aravath-mobitech-website, Property 20: Lab entry fields satisfy length constraints
it.prop([fc.record({
  slug: fc.string(),
  date: fc.constantFrom('15 NOV 2024', '01 JAN 2025'),
  title: fc.string({ maxLength: 200 }),
  body: fc.string(),
})])('validateLabEntry accepts entry iff title ≤100 chars and body ∈ [1,200] words', (raw) => {
  const result = validateLabEntry(raw);
  if (result !== null) {
    expect(result.title.length).toBeLessThanOrEqual(100);
    const wordCount = result.body.trim().split(/\s+/).length;
    expect(wordCount).toBeGreaterThanOrEqual(1);
    expect(wordCount).toBeLessThanOrEqual(200);
  }
});
```

Each property test is tagged with:
```ts
// Feature: aravath-mobitech-website, Property {N}: {property title}
```

Minimum 100 iterations per property (fast-check default). Critical correctness properties (P2 — particle algorithm, P18 — member filtering, P21 — chronological order) run 500 iterations.

### Test Categories and Coverage

| Category | Tool | Properties |
|---|---|---|
| Particle connection algorithm | Vitest + fast-check | P2 |
| Canvas frame performance | Vitest (perf.now mock) | P1 |
| Cursor spring physics | Vitest (physics sim) | P3 |
| Cursor hover expansion | Vitest + jsdom | P4 |
| Cursor desktop-only rendering | Vitest + jsdom | P5 |
| Nav visibility threshold | Vitest + fast-check | P6 |
| Process line scroll transform | Vitest + fast-check | P7 |
| Focus card image treatment | Vitest + jsdom | P9 |
| Accordion expansion timing | Vitest + jsdom | P10 |
| Background color interpolation | Vitest + fast-check | P11 (static #000000) |
| Animation timing range bounds | Vitest + fast-check | P12 |
| Stagger delay bounds | Vitest + fast-check | P13 |
| Scroll reveal duration budget | Vitest + fast-check | P14 |
| Focus card status enum | Vitest + fast-check | P15 |
| Curiosity line length | Vitest + fast-check | P16 |
| Photo treatment classes | Vitest + jsdom | P17 |
| Invalid member exclusion | Vitest + fast-check | P18 |
| Lab notes display count | Vitest + fast-check | P19 |
| Lab entry field constraints | Vitest + fast-check | P20 |
| Reverse chronological order | Vitest + fast-check | P21 |
| No horizontal overflow | Playwright | P22 |
| Paragraph line-height | Playwright + getComputedStyle | P23 |
| Body text contrast ratio | Vitest (color math) | P24 |
| Display text contrast ratio | Vitest (color math) | P25 |
| Keyboard focusability | Playwright | P26 |
| Snap behavior | Playwright | P8 |

### Smoke / Performance Tests

- **Lighthouse CI** (GitHub Actions): Performance ≥ 85 desktop / ≥ 75 mobile; LCP ≤ 2.5s; CLS ≤ 0.1
- **Bundle analysis**: asserts animation JS contribution ≤ 50KB uncompressed
- **Breakpoint rendering**: Playwright screenshots at 375px, 768px, 1280px compared to approved baselines

### Unit Tests (Example-Based)

Fixed-count constraints, DOM structure, semantic HTML, absence of forbidden elements:
- Nav contains exactly 5 links with correct labels/hrefs
- Opening section contains no logo, CTA button, or email form
- Process section renders exactly 5 stages in correct order
- Footer contains exactly one email address, ≥ 2 social links, current-year copyright
- Semantic HTML elements (`<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) present in DOM
- Reduced motion mode: all Framer Motion `duration` values equal `TIMING.reducedMotion` (0.01ms)
- Alt text: all informational `<img>` elements have non-empty `alt`; decorative `<img>` elements have `alt=""`
- Google Fonts links for Fraunces, Inter, JetBrains Mono present in document `<head>`

### Running Tests

```bash
# Property + unit tests (single run, no watch mode)
npx vitest --run

# E2E layout tests
npx playwright test

# Lighthouse CI
npx lhci autorun
```
