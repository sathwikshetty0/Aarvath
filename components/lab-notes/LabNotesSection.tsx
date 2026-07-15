/**
 * LabNotesSection — Server Component wrapper
 *
 * Loads Lab Notes data at build time and passes to client component.
 *
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7
 */

import { loadLabEntries } from '@/lib/lab-notes';
import LabNotesSectionClient from './LabNotesSectionClient';

export default function LabNotesSection() {
  const entries = loadLabEntries();
  return <LabNotesSectionClient entries={entries} />;
}
