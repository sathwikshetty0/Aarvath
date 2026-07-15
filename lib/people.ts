import type { TeamMember } from '@/types';

/** Maximum allowed length for a team member's description line (Requirement 5.1) */
export const DESCRIPTION_MAX_LENGTH = 250;

export function filterValidMembers(raw: Partial<TeamMember>[]): TeamMember[] {
  return raw.filter((m): m is TeamMember =>
    typeof m.id === 'string' && m.id.trim().length > 0 &&
    typeof m.name === 'string' && m.name.trim().length > 0 &&
    typeof m.role === 'string' && m.role.trim().length > 0 &&
    typeof m.education === 'string' && m.education.trim().length > 0 &&
    typeof m.description === 'string' && m.description.trim().length > 0 &&
    m.description.length <= DESCRIPTION_MAX_LENGTH &&
    typeof m.photo === 'string' && m.photo.trim().length > 0
  );
}
