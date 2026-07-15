import type { TeamMember } from '@/types';

export const people: Partial<TeamMember>[] = [
  {
    id: 'member-1',
    name: 'Shreesha S Shetty',
    role: 'CO-FOUNDER & CEO',
    education: 'B.E., Electronics & Communication Engineering',
    description: 'Leads company strategy, partnerships, and overall program delivery across all engagements',
    photo: '/images/people/member-1.png',
  },
  {
    id: 'member-2',
    name: 'Sathwik Shetty N',
    role: 'CO-FOUNDER & CTO',
    education: 'B.E., Computer Science Engineering',
    description: 'Leads the product team, AI sound classification, embedded firmware, and the core sound-to-vibration technology stack.',
    photo: '/images/people/member-2.png',
  },
  {
    id: 'member-3',
    name: 'Shalvian John D\'Souza',
    role: 'CO-FOUNDER & COO–CFO',
    education: 'B.E., Mechanical Engineering',
    description: 'Leads operations and finance for the company',
    photo: '/images/people/member-3.png',
  },
];
