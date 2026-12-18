import type { ProcessStageData } from '@/types';

export const processStages: ProcessStageData[] = [
  {
    id: 'problem',
    title: 'Problem',
    subtitle: 'Questioning assumptions.',
    description: 'We don\'t take briefs at face value. Before writing a single line of code, we dismantle assumptions and reframe the challenge to ensure we\'re solving the right problem, not just the obvious one.',
    order: 1,
  },
  {
    id: 'research',
    title: 'Research',
    subtitle: 'Deep investigation.',
    description: 'Great solutions require context. We dive deep into the domain, studying the constraints, edge cases, and prior art. This investigation shapes our architecture and guarantees our approach is grounded in reality.',
    order: 2,
  },
  {
    id: 'engineering',
    title: 'Engineering',
    subtitle: 'Building with rigour.',
    description: 'We engineer with uncompromising rigour. By choosing the most resilient tools and aggressively simplifying complex systems, we build software that doesn\'t just work—it endures and scales effortlessly under pressure.',
    order: 3,
  },
  {
    id: 'prototype',
    title: 'Prototype',
    subtitle: 'Exposing unknowns.',
    description: 'Ideas are cheap; implementation is everything. We rapidly forge working prototypes to stress-test our theories in the real world, exposing hidden unknowns early and sharpening our path toward the final product.',
    order: 4,
  },
  {
    id: 'impact',
    title: 'Impact',
    subtitle: 'Measuring success.',
    description: 'Ultimately, technology is merely a lever. We measure our success not by features shipped, but by the tangible, lasting difference our work creates for your business and the people who depend on it.',
    order: 5,
  },
];
