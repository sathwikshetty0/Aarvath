// Feature: aravath-mobitech-website, Property 8: Invalid Team Member Records Are Excluded From Output
import { describe, expect } from 'vitest';
import { it, fc } from '@fast-check/vitest';
import { filterValidMembers } from '../../lib/people';

// Arbitrary for a non-empty string
const nonEmptyStr = fc.string({ minLength: 1, maxLength: 100 });

// Partial team member record — all fields optional
const partialMemberArb = fc.record(
  {
    id: nonEmptyStr,
    name: nonEmptyStr,
    role: nonEmptyStr,
    education: nonEmptyStr,
    description: nonEmptyStr,
    photo: nonEmptyStr,
  },
  { requiredKeys: [] }
);

function isFullyValid(m: Record<string, unknown>): boolean {
  return (
    typeof m.id === 'string' && m.id.trim().length > 0 &&
    typeof m.name === 'string' && m.name.trim().length > 0 &&
    typeof m.role === 'string' && m.role.trim().length > 0 &&
    typeof m.education === 'string' && m.education.trim().length > 0 &&
    typeof m.description === 'string' && m.description.trim().length > 0 &&
    typeof m.photo === 'string' && m.photo.trim().length > 0
  );
}

describe('Property 8: Invalid Team Member Records Are Excluded From Output', () => {
  it.prop([fc.array(partialMemberArb, { minLength: 0, maxLength: 20 })])(
    'output count equals count of fully-valid input records',
    (records) => {
      const expectedCount = records.filter(isFullyValid).length;
      const result = filterValidMembers(records);
      expect(result.length).toBe(expectedCount);
    }
  );

  it.prop([fc.array(partialMemberArb, { minLength: 0, maxLength: 20 })])(
    'all output records have all required fields non-empty',
    (records) => {
      const result = filterValidMembers(records);
      for (const member of result) {
        expect(member.id.trim().length).toBeGreaterThan(0);
        expect(member.name.trim().length).toBeGreaterThan(0);
        expect(member.role.trim().length).toBeGreaterThan(0);
        expect(member.education.trim().length).toBeGreaterThan(0);
        expect(member.description.trim().length).toBeGreaterThan(0);
        expect(member.photo.trim().length).toBeGreaterThan(0);
      }
    }
  );

  it('records with any missing field are excluded', () => {
    const records = [
      { id: '1', name: 'Alice', role: 'Eng', education: 'Engineering', description: 'stuff', photo: '/img.webp' }, // valid
      { id: '2', name: 'Bob', role: 'Design', education: 'Engineering', description: 'art' }, // missing photo
      { id: '3', name: '', role: 'PM', education: 'Engineering', description: 'planning', photo: '/img2.webp' }, // empty name
      { id: '4', name: 'Carol', role: 'QA', education: 'Engineering', description: 'bugs', photo: '/img3.webp' }, // valid
    ];
    const result = filterValidMembers(records);
    expect(result.length).toBe(2);
    expect(result.map(m => m.name)).toEqual(['Alice', 'Carol']);
  });
});
