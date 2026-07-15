'use client';

import type { LabEntry as LabEntryType } from '@/types';
import { useScrollReveal } from '@/lib/use-scroll-reveal';
import LabEntry from './LabEntry';
import styles from './LabNotesSection.module.css';

interface LabNotesSectionClientProps {
  entries: LabEntryType[];
}

export default function LabNotesSectionClient({ entries }: LabNotesSectionClientProps) {
  const [ref, isVisible] = useScrollReveal<HTMLElement>(0.15);

  return (
    <section
      id="lab-notes"
      ref={ref}
      className={`${styles.section} ${isVisible ? styles.sectionReveal : ''}`}
      aria-labelledby="lab-notes-heading"
    >
      <div className={styles.inner}>
        <h2 id="lab-notes-heading" className={styles.heading}>
          Lab Notes
        </h2>

        {entries.length === 0 ? (
          <p className={styles.empty}>No notes published yet.</p>
        ) : (
          <div className={styles.list}>
            {entries.map((entry) => (
              <LabEntry key={entry.slug} entry={entry} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
