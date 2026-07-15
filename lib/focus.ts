// Feature: aravath-mobitech-website, Property 5: Focus Card Status Tags Are From the Valid Enum
import type { FocusCardStatus } from '@/types';

export const VALID_STATUSES = ['Research', 'Prototype', 'Testing'] as const;

/**
 * Runtime type guard that checks whether a value is a valid FocusCardStatus.
 * Complements the compile-time TypeScript union type.
 */
export function isValidFocusCardStatus(s: unknown): s is FocusCardStatus {
  return VALID_STATUSES.includes(s as FocusCardStatus);
}
