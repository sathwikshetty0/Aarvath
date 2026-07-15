'use client';

import { useEffect, useRef, useState } from 'react';
import { processStages } from '@/content/process';
import ProcessStage from './ProcessStage';
import styles from './ProcessSection.module.css';
import { useReducedMotion } from '@/lib/scroll';

export default function ProcessSection() {
  const sorted = [...processStages].sort((a, b) => a.order - b.order);
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) {
      setScrollProgress(100);
      return;
    }

    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;
      
      // Calculate how far through the section we are
      // Start drawing when top of section is at middle of screen
      // Finish when bottom of section is at middle of screen
      const start = rect.top - windowHeight / 2;
      const totalHeight = rect.height;
      
      let progress = (-start / totalHeight) * 100;
      progress = Math.max(0, Math.min(100, progress));
      
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll(); // init

    return () => window.removeEventListener('scroll', handleScroll);
  }, [reducedMotion]);

  return (
    <section
      id="process"
      ref={sectionRef}
      className={styles.section}
      aria-label="How We Think"
      data-testid="process-section"
    >
      <div className={styles.inner}>
        <h2 className={styles.heading}>How We Think</h2>

        <div className={styles.stagesContainer}>
          {/* Center Trace Line */}
          <div className={styles.traceLineTrack}>
            <div 
              className={styles.traceLineFill} 
              style={{ height: `${scrollProgress}%` }}
              aria-hidden="true"
            />
          </div>

          <div className={styles.stages} data-testid="process-stages">
            {sorted.map((stage, index) => (
              <ProcessStage 
                key={stage.id} 
                stage={stage} 
                index={index} 
                total={sorted.length} 
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
