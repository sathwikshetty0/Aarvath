/**
 * FocusSection — Server Component wrapper
 *
 * Loads focus cards data and passes to client component.
 */

import { focusCards } from '@/content/focus';
import FocusSectionClient from './FocusSectionClient';

export default function FocusSection() {
  return <FocusSectionClient cards={focusCards} />;
}
