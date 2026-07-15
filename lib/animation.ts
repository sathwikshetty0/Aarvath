export const TIMING = {
  openingDelay1:   { min: 1000, max: 1500, nominal: 1200 },
  openingDelay2:   { min: 2000, max: 2500, nominal: 2200 },
  openingFade:     { min: 600,  max: 800,  nominal: 700  },
  processReveal:   { min: 400,  max: 600,  nominal: 500  },
  sectionReveal:   { min: 0,    max: 600,  nominal: 400  },
  navFade:         { min: 0,    max: 300,  nominal: 300  },
  hoverStart:      { min: 0,    max: 100,  nominal: 0    },
  hoverComplete:   { min: 0,    max: 300,  nominal: 200  },
} as const;

export const OPENING_DELAY_1_MS = TIMING.openingDelay1.nominal;   // 1200
export const OPENING_DELAY_2_MS = TIMING.openingDelay1.nominal + TIMING.openingDelay2.nominal; // 3400
export const OPENING_FADE_DURATION_MS = TIMING.openingFade.nominal; // 700
export const PROCESS_REVEAL_DURATION_MS = TIMING.processReveal.nominal; // 500
export const SECTION_REVEAL_DURATION_MS = TIMING.sectionReveal.nominal; // 400
export const NAV_FADE_DURATION_MS = TIMING.navFade.nominal; // 300
export const HOVER_TRANSITION_DURATION_MS = TIMING.hoverComplete.nominal; // 200
