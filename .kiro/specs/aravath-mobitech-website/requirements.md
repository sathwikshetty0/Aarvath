# Requirements Document

## Introduction

The Aravath Mobitech website is a single-page, scroll-based company website that communicates the company's engineering philosophy, working process, and people — rather than listing products or services. The site is designed to feel like stepping into a working lab: dark, premium, quiet, and intelligent. It is built for an audience of potential collaborators, talent, and industry peers who value depth and substance over marketing copy. The website will serve as the company's primary public-facing digital presence during its product development phase.

---

## Glossary

- **Website**: The Aravath Mobitech single-page scroll-based website described in this document.
- **Opening_Section**: The full-screen introductory section that presents the company's tagline with timed fade-in text.
- **Process_Section**: The "How We Think" section presenting five sequential stages of the company's engineering process.
- **Focus_Section**: The "What We're Working On" section displaying abstract focus area cards with status tags.
- **People_Section**: The "The people asking the questions." section presenting team member profiles.
- **Lab_Notes_Section**: The "What we're testing today." journal-style feed of timestamped team entries.
- **Philosophy_Section**: The closing section with the company's mission statement and footer.
- **Nav**: The fixed, minimal navigation bar that appears after the Opening_Section.
- **Focus_Card**: A single card in the Focus_Section representing one abstract technology area.
- **Lab_Entry**: A single dated journal entry in the Lab_Notes_Section.
- **Reduced_Motion_Mode**: A site state activated when the visitor's operating system or browser has the `prefers-reduced-motion` media query set to `reduce`.
- **Viewport**: The visible area of the browser window at any given time.
- **CMS**: A content management system or markdown-based system used to manage Lab_Entry content without a full deployment.

---

## Requirements

---

### Requirement 1: Opening Section — Timed Introductory Text

**User Story:** As a first-time visitor, I want to see a powerful, full-screen opening with timed text, so that I immediately understand the company's character before encountering any navigation or marketing content.

#### Acceptance Criteria

1. THE Website SHALL render the Opening_Section as full-screen on initial page load, occupying 100% of the Viewport height and width.
2. WHEN the Opening_Section is rendered, THE Website SHALL display a background color of #000000 (Pure Black, HSL: 0° 0% 0%), with no visible navigation, logo, hero image, or CTA button.
3. THE Opening_Section SHALL display a subtle blue ambient glow with 120px blur radius and 3% opacity positioned behind the center text.
4. THE Opening_Section SHALL render a Canvas particle field containing 60 to 70 blue dots with velocity of 0.15px per frame, connection distance of 120px, line opacity of 5%, and faint lines connecting nearby particles.
5. WHEN the Opening_Section loads, THE Website SHALL fade in the text "Every breakthrough begins with a question." from blur over 2.5 seconds, with text size of text-5xl on mobile scaling to text-8xl on tablet and text-9xl on desktop, centered in the Viewport.
6. THE Opening_Section SHALL apply a breathing text-shadow glow animation to the primary text with 6-second ease-in-out infinite duration.
7. THE Opening_Section SHALL NOT display a second text line or company name below the hero text.
8. WHEN 3 seconds have elapsed after page load, THE Website SHALL display the brand text "AARVATH MOBITECH" in JetBrains Mono at 11px, uppercase, with 0.25em letter-spacing, in System Grey color (#8E8E93), positioned at the bottom-left corner with appropriate padding.
9. WHEN 4 seconds have elapsed after page load, THE Website SHALL display the text "END OF INTRO" in JetBrains Mono at 11px, uppercase, with 0.25em letter-spacing, in Logic Blue color (#3B82F6), positioned at the top-right corner with appropriate padding.
10. THE Opening_Section SHALL NOT display a ChevronDown scroll indicator icon.
11. THE Opening_Section SHALL contain no logo wall, hero image, email signup form, or call-to-action button.
12. WHEN the visitor initiates a scroll gesture, THE Website SHALL transition away from the Opening_Section and into the next section.
13. IF Reduced_Motion_Mode is active, THEN THE Opening_Section SHALL display all text elements immediately without animation delays, disable the Canvas particle field, disable the breathing glow animation, and display both corner labels ("AARVATH MOBITECH" and "END OF INTRO") immediately at page load.

---

### Requirement 2: Navigation — The Floating Dock

**User Story:** As a visitor who has scrolled past the opening, I want a glassmorphic floating navigation dock, so that I can jump to any section without losing my place in the page.

#### Acceptance Criteria

1. WHEN the visitor has scrolled 70% through the Opening_Section, THE Nav SHALL fade into view with a y-translation animation from 80px to 0px, and remain fixed at bottom-5 position centered horizontally (z-index: 50) for the remainder of the page.
2. THE Nav SHALL render as a glassmorphic pill with bg-white/4% opacity, backdrop-blur-2xl, border-white/8%, shadow-2xl, and rounded-full styling.
3. THE Nav SHALL contain exactly five links: "Process", "Coming Soon", "People", "Lab Notes", and "Contact".
4. THE Nav SHALL contain no dropdown menus, mega-menus, or sub-navigation items.
5. WHEN a Nav link is activated, THE Website SHALL smooth-scroll to the corresponding section on the page.
6. WHEN a Nav link is active (visitor is viewing its corresponding section), THE Website SHALL apply bg-white/10 and text-white styling to that link.
7. WHEN the visitor hovers over a Nav link, THE Website SHALL apply text-white and bg-white/4% styling to that link.
8. WHILE the visitor has not scrolled 70% through the Opening_Section, THE Nav SHALL remain hidden from view.
9. THE Nav SHALL render correctly and remain usable at Viewport widths of 320–479px (mobile), 480–1023px (tablet), and 1024px and above (desktop), with each interactive Nav link having a minimum tap target of 44×44 CSS pixels.
10. IF Reduced_Motion_Mode is active, THEN THE Nav SHALL appear with a 0ms transition and no y-translation animation when the 70% scroll threshold is reached.

---

### Requirement 3: Process Section — The Circuit Path

**User Story:** As a visitor, I want to see the company's engineering process presented as a clear sequential journey with a progressive vertical line, so that I understand how Aarvath Mobitech works from problem to impact.

#### Acceptance Criteria

1. THE Process_Section SHALL display the section heading "The process is the product." at the top of the section in display font (Fraunces) at text-4xl size on mobile scaling to text-6xl on desktop.
2. THE Process_Section SHALL present exactly five named stages in this order: "Problem", "Research", "Engineering", "Prototype", and "Impact".
3. THE Process_Section SHALL display a stage index in format "01 / 05" positioned at TOP LEFT of the Viewport using fixed or sticky positioning, updating as the visitor scrolls through stages.
4. THE Process_Section SHALL render a vertical CSS line down the center of the section that is either extremely subtle (1px at 10% opacity) or completely removed from the design.
5. IF a vertical line is rendered, THEN THE vertical line SHALL use Logic Blue (#3B82F6) at 10% opacity maximum.
6. THE Process_Section SHALL display stages on alternating sides of the center line (or center axis if line is removed), with odd-numbered stages on the right and even-numbered stages on the left.
7. EACH stage SHALL display content in this exact order from top to bottom:
   - A mono-spaced description line in Logic Blue color (#3B82F6), JetBrains Mono font, 12px size, uppercase, with 0.25em letter-spacing (e.g., "Invention and truth, executed diligently")
   - A large serif stage name in Signal White color (#F2F2F7), Fraunces font, text-5xl size on mobile scaling to text-7xl on desktop (e.g., "Problem")
   - Body detail text in System Grey color (#8E8E93), Inter font, text-lg size with leading-relaxed line-height, containing 2-3 sentences explaining the stage
8. EACH stage SHALL display a Logic Blue dot (12px diameter with ring-4 glow effect) positioned on the center vertical axis.
9. THE Process_Section SHALL apply py-64 spacing on mobile and py-96 spacing on desktop, with each stage having a minimum height of 80vh (80% of Viewport height).
10. THE Process_Section SHALL use full-width layout with vertical spacing between stages creating nearly full-viewport separation for each stage.
11. IF Reduced_Motion_Mode is active, THEN THE Process_Section SHALL display all five stages fully visible without scroll-triggered animations, and the stage index SHALL update without animation as stages scroll into view.

---

### Requirement 4: Focus Area Section — The Specimen Cards

**User Story:** As a visitor, I want to see what technology areas the company is working in through horizontal scrollable cards with macro-photography imagery, so that I understand the company's scope without being shown unreleased product details.

#### Acceptance Criteria

1. THE Focus_Section SHALL display exactly five Focus_Cards representing: "Intelligent Systems", "Smart Devices", "Automation", "AI", and "Future Interfaces".
2. THE Focus_Section SHALL render as a horizontal scroll section with overflow-x-auto and hidden scrollbar.
3. EACH Focus_Card SHALL be borderless with macro-photography imagery as background, rendered at w-72 h-96 on mobile scaling to w-80 h-28rem on desktop, with shrink-0 and rounded-sm styling.
4. EACH Focus_Card image SHALL have initial treatment of 30% opacity, blur-md filter, and scale-105 transform, transitioning on hover to 70% opacity, blur-0 filter, and scale-100 transform over 700ms ease-out duration.
5. EACH Focus_Card SHALL display exactly one status tag drawn from the set: "Research", "Prototype", or "Testing", rendered in mono 10px Logic Blue pill style with pulsing animation (3-second duration), positioned at top-right of the card.
6. EACH Focus_Card SHALL render its title text as visible, readable text directly on the card.
7. THE Focus_Section SHALL display a section-level label reading "Coming Soon" with a mono subtitle "— not yet ready to show".
8. THE Focus_Section SHALL contain no email signup form, no CTA button, and no link to a product page.
9. THE Focus_Section imagery SHALL follow macro-photography guidelines: raw materials (aluminum, silicon, copper, glass, solder), low-key/chiaroscuro lighting, shallow depth of field, color palette of Deep Charcoal/Metallic Silver/Cobalt Blue/Shadow Black, with no text in images, no logos, no UI mockups, and no stock renders.

---

### Requirement 5: People Section — The People

**User Story:** As a visitor, I want to see the real people behind the company with authentic high-contrast portraits and context, so that I can connect with the team on a human level.

#### Acceptance Criteria

1. THE People_Section SHALL display a section heading "The people asking the questions." at the top of the section in display font (Fraunces).
2. THE People_Section SHALL display one profile card per team member, each containing: a photograph rendered at a consistent 3:4 aspect ratio with rounded-sm styling, a full name in display font at text-2xl size, a role title in mono 11px Logic Blue uppercase with 0.15em letter-spacing, and a personal curiosity line of no more than 160 characters in System Grey italic text-base.
2. THE People_Section SHALL apply photographic treatment uniformly across all team member photographs using grayscale, contrast-125, and brightness-90 filters, with hover state transitioning to grayscale-0 and brightness-100 over 700ms duration.
3. THE People_Section SHALL use high-contrast black-and-white portraits with heavy grain, side-lit composition, and subjects looking off-screen or working (not smiling directly at camera).
4. THE People_Section SHALL render as a 3-column grid (md:grid-cols-3) with gap-12 spacing on desktop; IF the Viewport width is less than 768px, THEN THE People_Section SHALL render in a single-column layout or horizontally scrollable card row.
5. THE People_Section SHALL contain no links to external social profiles, no email addresses, and no contact forms.
6. WHEN a new team member is added to the data source, THE People_Section SHALL render the new profile card without requiring changes to the page layout or stylesheet.
7. IF a team member record in the data source is missing one or more required fields — photograph, full name, role title, or personal curiosity line — THEN THE People_Section SHALL exclude that incomplete profile card from the rendered output without affecting the display of all other profile cards.

---

### Requirement 6: Lab Notes Section — What We're Testing

**User Story:** As a returning visitor, I want to read the team's ongoing lab notes in a brutalist left-aligned list with hover-expandable entries, so that I can follow the company's thinking and stay engaged over time.

#### Acceptance Criteria

1. THE Lab_Notes_Section SHALL display a section heading "What we're testing today." at the top of the section in display font (Fraunces).
2. THE Lab_Notes_Section SHALL display a minimum of three and a maximum of ten Lab_Entry items on initial page load, rendered in a brutalist left-aligned list layout with max-width of 4xl.
2. WHEN a Lab_Entry is rendered, THE Lab_Notes_Section SHALL display: a date in Logic Blue mono font (format: DD MON YYYY, e.g., "15 NOV 2024"), an entry title in display font at text-xl scaling to text-2xl size, and a body text of at least 1 word and no more than 200 words.
3. WHEN the visitor hovers over a Lab_Entry, THE Lab_Notes_Section SHALL expand the body text vertically with transition-all duration-500 ease-in-out, animating from max-h-0 to max-h-32.
4. THE Lab_Entry body text SHALL render in System Grey color at text-base size with leading-relaxed line-height.
5. THE Lab_Notes_Section SHALL present entries in reverse chronological order, with the most recent Lab_Entry first.
6. WHEN a new Lab_Entry is added via the CMS or markdown source, THE Lab_Notes_Section SHALL reflect the new entry on the next page load without requiring changes to HTML templates or stylesheets.
7. THE Lab_Notes_Section SHALL render Lab_Entry content using a distinct font family or font style applied via a dedicated CSS class used exclusively for Lab_Entry content, visually differentiating it from the body text style used in other sections.
8. THE Lab_Notes_Section SHALL contain no comment fields, no social sharing buttons, and no subscription forms.
9. THE Lab_Notes_Section SHALL support loading skeleton display with animated pulse effect for content loading states.
10. THE Lab_Notes_Section SHALL support empty state display when no Lab_Entry items exist.
11. IF fewer than three Lab_Entry items exist in the data source, THEN THE Lab_Notes_Section SHALL render all available entries without error.

---

### Requirement 7: Philosophy Close and Footer

**User Story:** As a visitor who has reached the end of the page, I want to see a closing mission statement with ambient background transition and a structured footer, so that the page ends with impact and provides essential contact information.

#### Acceptance Criteria

1. THE Philosophy_Section SHALL apply py-40 spacing on mobile and py-64 spacing on desktop.
2. THE Philosophy_Section SHALL use a static background color of #000000 (Pure Black).
3. THE Philosophy_Section SHALL display a faint blue glow (800px width, 150px blur, 4% opacity) that fades in behind the mission text as the section comes into view.
4. THE Philosophy_Section SHALL display the closing statement: "We turn ambitious questions into engineered reality." as large display text at text-5xl on mobile scaling to text-9xl on tablet and text-[10rem] (10rem) on desktop.
5. THE closing statement text SHALL fade in from blur(15px) and y:30px translate over 2 seconds using Latent Reveal animation pattern.
6. THE Philosophy_Section SHALL display a label "Our Mission" in mono Logic Blue uppercase with 0.25em letter-spacing above the mission statement.
7. THE Philosophy_Section SHALL render the footer immediately below the closing statement with bg-[#000000] and border-t at white/6% opacity.
8. THE footer SHALL use a 3-column grid layout containing: Brand column, Contact column (with email that transitions to Logic Blue on hover, and "Bangalore, India" location text), and Connect column (with social links).
9. THE footer SHALL contain exactly one contact email address and at least two social profile links (LinkedIn, GitHub, X).
10. THE social profile links SHALL render as circular icon buttons (w-10 h-10) with border-white/10, transitioning to Logic Blue color on hover.
11. THE footer SHALL display at the bottom: copyright notice "© 2026 Aarvath Mobitech" and tagline "Built with intent." in mono 11px System Grey.
12. THE Philosophy_Section SHALL contain no newsletter signup form, no lead-capture form, and no secondary CTA button.
13. WHILE the Viewport width is between 320px and 1920px inclusive, THE footer SHALL display all content without text truncation, content clipping, or horizontal scrolling.
14. IF Reduced_Motion_Mode is active, THEN THE Philosophy_Section SHALL display the mission text immediately without blur/translate animation, and the background SHALL remain static at #000000 color.

---

### Requirement 8: Visual Design System — "The Architecture of Thought"

**User Story:** As a visitor, I want the site to have a cohesive, premium visual identity based on "The Architecture of Thought" design language, so that every section feels part of a single intentional design rather than a collection of templates.

#### Acceptance Criteria

1. THE Website SHALL use the following color system:
   - Base Background: #000000 (HSL: 0° 0% 0%) - Pure Black
   - Primary Text: #F2F2F7 (HSL: 240° 22% 96%) - Signal White with contrast ratio of 21:1
   - Secondary/Mono Text: #8E8E93 (HSL: 240° 2% 57%) - System Grey with contrast ratio of 5.6:1
   - Accent (Logic Blue): #3B82F6 (HSL: 217° 91% 60%) - For status tags, trace lines, dates, and ambient glows
2. THE Website SHALL use the following typography system:
   - Headlines (The Soul): Fraunces (Soft Serif with opsz variable axis) at 3rem (text-5xl) minimum for hero text scaling to 6rem (text-8xl) to 8rem (text-9xl) and up to 10rem (text-[10rem]) for mission statement, with tight tracking (-0.02em to -0.04em)
   - Section Headings: text-4xl (2.25rem) on mobile scaling to text-6xl (3.75rem) on desktop
   - Stage Names: text-5xl (3rem) on mobile scaling to text-7xl (4.5rem) on desktop
   - Technical Text: JetBrains Mono at 11px to 14px with tracking of 0.15em to 0.25em, uppercase for dates and labels
   - Body: Inter at minimum 18px (1.125rem) with line height of 1.6 and font weights 300 to 500
3. THE Website SHALL apply a line spacing of at least 1.6 to all paragraph-level body text content, excluding navigation labels, button labels, and caption text.
4. THE Website SHALL use Logic Blue (#3B82F6) as the single accent color, applied to status tags, trace lines, dates, ambient glows, and interactive hover states.
5. THE Website SHALL not use autoplay carousels, gradients spanning more than three color stops, or cliché AI-themed imagery (e.g., neural network brain graphics, generic circuit board photos).
6. WHEN a visitor moves the cursor over an interactive element, THE Website SHALL begin the visual state change within 100ms of the cursor entering the element, completing the transition within 700ms maximum (300ms standard, 700ms for photo treatments), with an opacity delta of at least 0.15 or equivalent visual change.

---

### Requirement 9: Ambient Motion, Scroll Effects, and Custom Cursor

**User Story:** As a visitor, I want subtle, purposeful motion throughout the site with a custom cursor, so that the page feels alive and thoughtful without being distracting or overwhelming.

#### Acceptance Criteria

1. THE Website SHALL include a Canvas particle field in the Opening_Section with 60 to 70 blue dots, velocity of 0.15px per frame, connection distance of 120px, and 5% line opacity connecting nearby particles.
2. THE Website SHALL render a custom cursor as a small hollow circle (14px diameter, border color #3B82F6 at 40% opacity) with spring physics (damping: 25, stiffness: 350, mass: 0.3).
3. THE custom cursor SHALL expand to 44px diameter with brighter border on hover over interactive elements.
4. THE custom cursor SHALL only display on desktop devices using @media (hover: hover) and (pointer: fine), with native cursor hidden via cursor: none on body.
5. THE Website SHALL use Framer Motion for animations with Latent Reveal pattern: opacity 0 + blur(8px) transitioning to opacity 1 + blur(0px) over 1 to 2.5 seconds.
6. THE Website SHALL trigger scroll-based animations using whileInView with viewport={{ once: true }} configuration.
7. THE Website SHALL apply staggering of 0.05 to 0.15 seconds between animated items in lists and grids.
8. WHEN a visitor scrolls, THE Website SHALL trigger section reveal animations that complete within 600ms per element.
9. THE Website SHALL not include autoplay video backgrounds, aggressive parallax effects, or full-screen transitions that block reading.
10. ALL motion effects SHALL be implemented using Framer Motion and Canvas API (for particle field only), contributing no more than 50KB of uncompressed JavaScript to the page bundle specifically for animation.
11. IF Reduced_Motion_Mode is active, THEN THE Website SHALL set all animation durations to 0.01ms, disable smooth scroll, disable the Canvas particle field, and hide the custom cursor while showing the native cursor.

---

### Requirement 10: Responsive Layout and Performance

**User Story:** As a visitor on any device, I want the site to load quickly and display correctly on my screen with optimized imagery, so that I have a high-quality experience regardless of my device or connection speed.

#### Acceptance Criteria

1. THE Website SHALL render at Viewport widths of 375px (mobile), 768px (tablet), and 1280px (desktop) with no overlapping or clipped elements, no horizontal overflow, and all interactive elements reachable.
2. THE Website SHALL achieve a Largest Contentful Paint (LCP) time of 2.5 seconds or less measured using the Lighthouse Moto G4 throttling profile.
3. THE Website SHALL achieve a Cumulative Layout Shift (CLS) score of 0.1 or less as measured by Lighthouse.
4. THE Website SHALL serve all images in WebP or AVIF format.
5. THE Website SHALL apply lazy loading to all images not visible within the initial Viewport at each tested breakpoint (375px, 768px, 1280px).
6. THE Website SHALL serve macro-photography images for Focus_Cards following these guidelines: raw materials (aluminum, silicon, copper, glass, solder), low-key/chiaroscuro lighting, shallow depth of field, color palette of Deep Charcoal/Metallic Silver/Cobalt Blue/Shadow Black, with no text in images, no logos, no UI mockups, and no stock renders.
7. THE Website SHALL serve team portrait images following these guidelines: high-contrast black-and-white with heavy grain, side-lit composition, subjects looking off-screen or working (not smiling directly at camera).
8. THE Website SHALL achieve a Lighthouse Performance score of 85 or above on desktop and 75 or above on mobile.
9. THE Website SHALL render without overlapping or clipped elements and without horizontal overflow at all Viewport widths between 375px and 1280px inclusive.
10. THE Website SHALL be built using React with Tailwind CSS and Vite, using Framer Motion for animations, Canvas API for particle field, and Lucide React for icons.
11. THE Website SHALL load Google Fonts for Fraunces, Inter, and JetBrains Mono typefaces.

---

### Requirement 11: Accessibility

**User Story:** As a visitor using assistive technology or operating in a low-contrast environment, I want the site to be accessible, so that I can fully experience its content regardless of my abilities.

#### Acceptance Criteria

1. THE Website SHALL maintain a minimum colour contrast ratio of 4.5:1 between body text and its background colour, as defined by WCAG 2.1 Level AA.
2. THE Website SHALL maintain a minimum colour contrast ratio of 3:1 between large display text (18pt or 14pt bold and above) and its background colour, as defined by WCAG 2.1 Level AA.
3. THE Website SHALL ensure all interactive elements (Nav links, Focus_Cards, scroll indicator) are reachable via Tab key navigation in DOM order, display a visible focus indicator when focused, and activate their primary action when the Enter key is pressed.
4. THE Website SHALL provide descriptive alt text for all informational images conveying purpose or content, and an empty alt attribute (`alt=""`) for all decorative images.
5. IF Reduced_Motion_Mode is active, THEN THE Website SHALL fully comply with WCAG 2.1 Success Criterion 2.3.3 (Animation from Interactions) by removing all non-essential motion.
6. THE Website SHALL use semantic HTML elements (e.g., `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`) to ensure correct document structure for screen readers.
