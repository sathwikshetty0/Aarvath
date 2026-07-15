'use client';

import Image from 'next/image';
import { useReducedMotion } from '@/lib/scroll';
import ParticleField from '@/components/ambient/ParticleField';
import styles from './OpeningSection.module.css';

interface OpeningSectionProps {
  isScrolled: boolean;
}

export default function OpeningSection({ isScrolled }: OpeningSectionProps) {
  const reducedMotion = useReducedMotion();

  return (
    <section
      className={styles.section}
      aria-label="Opening"
    >
      {/* Canvas particle field — disabled under reduced motion */}
      <ParticleField />

      {/* Subtle blue ambient glow behind center */}
      <div className={styles.ambientGlow} aria-hidden="true" />

      {/* Massive, low-opacity shield logo acting as a watermark */}
      <div className={styles.logoWatermark} aria-hidden="true">
        <Image 
          src="/shield-logo.png" 
          alt="" 
          fill 
          className={styles.watermarkImage}
        />
      </div>

      {/* Central quote — blur-resolve animation */}
      <p
        className={`${styles.quote} ${reducedMotion ? styles.noMotion : ''}`}
      >
        Every breakthrough begins with a question.
      </p>

      {/* Brand mark — mono, bottom-left, delayed */}
      <span
        className={`${styles.brandMark} ${reducedMotion ? styles.noMotion : ''}`}
      >
        Aarvath Mobitech
      </span>

      {/* Scroll indicator — bobbing chevron */}
      <div
        className={`${styles.scrollIndicator} ${reducedMotion ? styles.noMotion : ''}`}
        aria-hidden="true"
        style={{
          opacity: isScrolled ? 0 : 1,
          pointerEvents: isScrolled ? 'none' : 'auto',
        }}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M6 9l6 6 6-6"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* 1px sentinel div for IntersectionObserver (createOpeningSentinel) */}
      <div id="opening-sentinel" className={styles.sentinel} aria-hidden="true" />
    </section>
  );
}
