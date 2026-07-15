/**
 * PeopleSection — Server Component wrapper
 *
 * Loads team member data at build time and passes to client component.
 *
 * Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6
 */

import { filterValidMembers } from '@/lib/people';
import { people } from '@/content/people';
import PeopleSectionClient from './PeopleSectionClient';

export default function PeopleSection() {
  const members = filterValidMembers(people);
  return <PeopleSectionClient members={members} />;
}
