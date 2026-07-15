/**
 * app/page.tsx — Root page (React Server Component)
 */

import OpeningSection from '@/components/opening/OpeningSection';
import ProcessSection from '@/components/process/ProcessSection';
import FocusSection from '@/components/focus/FocusSection';
import PeopleSection from '@/components/people/PeopleSection';
import LabNotesSection from '@/components/lab-notes/LabNotesSection';
import PhilosophySection from '@/components/philosophy/PhilosophySection';
import NavScrollWrapper from '@/components/nav/NavScrollWrapper';
import CustomCursor from '@/components/ambient/CustomCursor';
import styles from './page.module.css';

const NAV_LINKS = [
  { label: 'Process', href: '#process' },
  { label: 'Coming Soon', href: '#coming-soon' },
  { label: 'People', href: '#people' },
  { label: 'Lab Notes', href: '#lab-notes' },
  { label: 'Contact', href: '#contact' },
];

export default function Home() {
  return (
    <>
      {/* Custom interactive cursor for desktop */}
      <CustomCursor />

      {/* Nav is fixed; NavScrollWrapper manages visibility on scroll */}
      <NavScrollWrapper links={NAV_LINKS} />

      <main className={styles.pageContent}>
        <OpeningSection isScrolled={false} />
        <ProcessSection />
        <FocusSection />
        <PeopleSection />
        <LabNotesSection />
        <PhilosophySection />
      </main>
    </>
  );
}
