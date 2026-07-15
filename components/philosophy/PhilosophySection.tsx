'use client';

import { useEffect, useRef, useState } from 'react';
import { useScrollReveal } from '@/lib/use-scroll-reveal';
import { useReducedMotion } from '@/lib/scroll';
import Footer from './Footer';
import styles from './PhilosophySection.module.css';

export default function PhilosophySection() {
  const [ref, isVisible] = useScrollReveal<HTMLElement>(0.15);
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setScrollProgress(1); // fully shifted
      return;
    }

    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      
      // Map scroll from when top enters bottom of screen to when top reaches top of screen
      let progress = 1 - (rect.top / windowHeight);
      progress = Math.max(0, Math.min(1, progress));
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, [reducedMotion]);

  // #08080A to #0D1117 (rgb(8,8,10) to rgb(13,17,23))
  const r = Math.round(8 + (13 - 8) * scrollProgress);
  const g = Math.round(8 + (17 - 8) * scrollProgress);
  const b = Math.round(10 + (23 - 10) * scrollProgress);
  
  return (
    <section
      id="contact"
      ref={sectionRef}
      className={styles.section}
      aria-label="Philosophy and contact"
      data-testid="philosophy-section"
      style={{
        backgroundColor: `rgb(${r}, ${g}, ${b})`,
      }}
    >
      <div ref={ref as React.RefObject<HTMLDivElement>} className={`${styles.inner} ${isVisible ? styles.innerReveal : ''}`}>
        
        <div className={styles.statementWrapper}>
          <div className={styles.ambientGlow} aria-hidden="true" />
          
          <span className={styles.label}>Our Mission</span>
          
          <h2 className={styles.statement}>
            We turn ambitious questions into engineered reality.
          </h2>
        </div>

        <Footer />
      </div>
    </section>
  );
}
