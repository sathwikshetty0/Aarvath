'use client';

import type { FocusCardData } from '@/types';
import { useScrollReveal } from '@/lib/use-scroll-reveal';
import FocusCard from './FocusCard';
import styles from './FocusSection.module.css';

interface FocusSectionClientProps {
  cards: FocusCardData[];
}

export default function FocusSectionClient({ cards }: FocusSectionClientProps) {
  const [ref, isVisible] = useScrollReveal<HTMLElement>(0.15);

  return (
    <section
      id="coming-soon"
      ref={ref}
      className={`${styles.section} ${isVisible ? styles.sectionReveal : ''}`}
    >
      <div className={styles.inner}>
        <div className={styles.header}>
          <h2 className={styles.heading}>Projects</h2>
          <p className={styles.subtitle}>Prototypes and ongoing research</p>
        </div>

        <div className={`${styles.scrollContainer} hide-scrollbar`}>
          <div className={styles.track}>
            {cards.map((card, index) => (
              <FocusCard key={card.id} card={card} index={index} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
