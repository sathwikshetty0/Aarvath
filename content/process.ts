import type { ProcessStageData } from '@/types';

export const processStages: ProcessStageData[] = [
  {
    id: 'problem',
    title: 'Problem',
    subtitle: 'Questioning assumptions.',
    description: 'We start by questioning assumptions and finding the real challenge worth solving.',
    order: 1,
  },
  {
    id: 'research',
    title: 'Research',
    subtitle: 'Deep investigation.',
    description: 'Deep investigation into the domain, constraints, and prior art that shapes our approach.',
    order: 2,
  },
  {
    id: 'engineering',
    title: 'Engineering',
    subtitle: 'Building with rigour.',
    description: 'We build with rigour, choosing the right tools and keeping systems simple.',
    order: 3,
  },
  {
    id: 'prototype',
    title: 'Prototype',
    subtitle: 'Exposing unknowns.',
    description: 'Working prototypes expose unknowns early and sharpen the path to a real solution.',
    order: 4,
  },
  {
    id: 'impact',
    title: 'Impact',
    subtitle: 'Measuring success.',
    description: 'We measure success by the tangible difference our work creates in the world.',
    order: 5,
  },
];
