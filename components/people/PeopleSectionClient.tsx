'use client';

import type { TeamMember } from '@/types';
import { useScrollReveal } from '@/lib/use-scroll-reveal';
import PersonCard from './PersonCard';
import styles from './PeopleSection.module.css';

interface PeopleSectionClientProps {
  members: TeamMember[];
}

export default function PeopleSectionClient({ members }: PeopleSectionClientProps) {
  const [ref, isVisible] = useScrollReveal<HTMLElement>(0.15);

  return (
    <section
      id="people"
      ref={ref}
      className={`${styles.section} ${isVisible ? styles.sectionReveal : ''}`}
      aria-labelledby="people-heading"
    >
      <div className={styles.inner}>
        <h2 id="people-heading" className={styles.heading}>
          The Minds Behind It
        </h2>

        {members.length === 0 ? (
          <p className={styles.empty}>No team members yet.</p>
        ) : (
          <div className={styles.grid}>
            {members.map((member) => (
              <PersonCard key={member.id} member={member} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
