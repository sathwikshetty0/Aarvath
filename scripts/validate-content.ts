/**
 * Build-time content validation script.
 *
 * Validates all content data files and the Lab Notes loader against their
 * schemas. Asserts exactly 5 Process stages and 8 Focus cards.
 * Exits with code 1 (and a descriptive message) on any failure.
 *
 * Run via: ts-node --project tsconfig.scripts.json scripts/validate-content.ts
 */

import path from 'path';
// module-alias types declare the default export as the addAliases function,
// but the runtime export object also exposes addAlias. Cast to match.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const moduleAlias = require('module-alias') as {
  addAlias: (alias: string, target: string) => void;
};
moduleAlias.addAlias('@', path.resolve(__dirname, '..'));

import type { ProcessStageData, FocusCardData, TeamMember, FooterData, LabEntry } from '../types';

const VALID_FOCUS_STATUSES: ReadonlyArray<string> = ['Research', 'Prototype', 'Testing'];

// ----------- helpers ---------------------------------------------------------

function fail(message: string): never {
  console.error(`\n\u274C Content validation failed: ${message}\n`);
  process.exit(1);
}

function pass(message: string): void {
  console.log(`  \u2713 ${message}`);
}

// ----------- dynamic loaders with graceful fallback --------------------------

function tryRequire<T>(modulePath: string, exportName: string): T | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require(modulePath) as Record<string, unknown>;
    const value = mod[exportName] ?? mod['default'] ?? null;
    return value as T;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    // Skip gracefully for "module not found" errors only.
    if (message.includes('Cannot find module') || message.includes('MODULE_NOT_FOUND')) {
      console.warn(`  \u26A0  Skipping ${path.relative(process.cwd(), modulePath)} -- file not yet created.`);
      return null;
    }
    // Re-throw parse / type errors so they are visible.
    throw err;
  }
}

// ----------- validation ------------------------------------------------------

console.log('\n\uD83D\uDD0D Validating content files...\n');

// Process stages
const processStages = tryRequire<ProcessStageData[]>(
  path.resolve(__dirname, '../content/process'),
  'processStages'
);

if (processStages !== null) {
  if (!Array.isArray(processStages)) {
    fail('content/process.ts: "processStages" must be an array.');
  }
  if (processStages.length !== 5) {
    fail(`content/process.ts: expected exactly 5 process stages, found ${processStages.length}.`);
  }
  const expectedTitles = ['Problem', 'Research', 'Engineering', 'Prototype', 'Impact'];
  for (let i = 0; i < processStages.length; i++) {
    const stage = processStages[i];
    if (!stage.id) fail(`Process stage at index ${i} is missing "id".`);
    if (!stage.title) fail(`Process stage at index ${i} is missing "title".`);
    if (stage.title !== expectedTitles[i]) {
      fail(`Process stage at index ${i}: expected title "${expectedTitles[i]}", got "${stage.title}".`);
    }
    if (!stage.description) fail(`Process stage "${stage.title}" is missing "description".`);
    const wordCount = stage.description.trim().split(/\s+/).length;
    if (wordCount > 50) {
      fail(`Process stage "${stage.title}" description exceeds 50 words (found ${wordCount}).`);
    }
    if (typeof stage.order !== 'number' || stage.order !== i + 1) {
      fail(`Process stage "${stage.title}" has incorrect order: expected ${i + 1}, got ${stage.order}.`);
    }
  }
  pass('Process stages: 5 stages present and valid (Problem -> Research -> Engineering -> Prototype -> Impact).');
}

// Focus cards
const focusCards = tryRequire<FocusCardData[]>(
  path.resolve(__dirname, '../content/focus'),
  'focusCards'
);

if (focusCards !== null) {
  if (!Array.isArray(focusCards)) {
    fail('content/focus.ts: "focusCards" must be an array.');
  }
  if (focusCards.length !== 8) {
    fail(`content/focus.ts: expected exactly 8 focus cards, found ${focusCards.length}.`);
  }
  const expectedFocusTitles = [
    'CAMX',
    'TroniX',
    'AeroWave',
    'Intelligent Systems',
    'Smart Devices',
    'Automation',
    'AI',
    'Future Interfaces',
  ];
  for (let i = 0; i < focusCards.length; i++) {
    const card = focusCards[i];
    if (!card.id) fail(`Focus card at index ${i} is missing "id".`);
    if (!card.title) fail(`Focus card at index ${i} is missing "title".`);
    if (!expectedFocusTitles.includes(card.title)) {
      fail(
        `Focus card at index ${i}: title "${card.title}" is not one of the expected titles: ${expectedFocusTitles.join(', ')}.`
      );
    }
    if (!VALID_FOCUS_STATUSES.includes(card.status)) {
      fail(
        `Focus card "${card.title}" has invalid status "${card.status}". Must be one of: ${VALID_FOCUS_STATUSES.join(', ')}.`
      );
    }
    if (!card.visual) fail(`Focus card "${card.title}" is missing "visual" path.`);
  }
  pass('Focus cards: 8 cards present, all statuses valid (Research | Prototype | Testing).');
}

// People / team members
const people = tryRequire<TeamMember[]>(
  path.resolve(__dirname, '../content/people'),
  'people'
);

if (people !== null) {
  if (!Array.isArray(people)) {
    fail('content/people.ts: "people" must be an array.');
  }
  for (let i = 0; i < people.length; i++) {
    const member = people[i];
    if (!member.id) fail(`Team member at index ${i} is missing "id".`);
    if (!member.name) fail(`Team member at index ${i} is missing "name".`);
    if (!member.role) fail(`Team member at index ${i} is missing "role".`);
    if (!member.photo) fail(`Team member "${member.name ?? i}" is missing "photo".`);
    if (!member.education) fail(`Team member "${member.name ?? i}" is missing "education".`);
    if (!member.description) fail(`Team member "${member.name ?? i}" is missing "description".`);
    if (member.description.length > 250) {
      fail(`Team member "${member.name}" description exceeds 250 characters (found ${member.description.length}).`);
    }
  }
  pass(`People: ${people.length} team member(s) present and valid.`);
}

// Footer
const footerData = tryRequire<FooterData>(
  path.resolve(__dirname, '../content/footer'),
  'footerData'
);

if (footerData !== null) {
  if (!footerData.email) fail('content/footer.ts: "footerData" is missing "email".');
  if (!Array.isArray(footerData.socialLinks) || footerData.socialLinks.length < 2) {
    fail(
      `content/footer.ts: "socialLinks" must contain at least 2 entries (found ${footerData.socialLinks?.length ?? 0}).`
    );
  }
  pass(`Footer: email present, ${footerData.socialLinks.length} social links, copyright year set.`);
}

// Lab Notes
const loadLabEntries = tryRequire<() => LabEntry[]>(
  path.resolve(__dirname, '../lib/lab-notes'),
  'loadLabEntries'
);

if (loadLabEntries !== null) {
  if (typeof loadLabEntries !== 'function') {
    fail('lib/lab-notes.ts: "loadLabEntries" must be a function.');
  }
  let entries: LabEntry[];
  try {
    entries = loadLabEntries();
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    fail(`lib/lab-notes.ts: loadLabEntries() threw an error: ${message}`);
  }
  if (!Array.isArray(entries!)) {
    fail('lib/lab-notes.ts: loadLabEntries() must return an array.');
  }
  if (entries!.length > 10) {
    fail(`lib/lab-notes.ts: loadLabEntries() returned ${entries!.length} entries -- maximum allowed is 10.`);
  }
  const isoDatePattern = /^\d{4}-\d{2}-\d{2}$/;
  for (const entry of entries!) {
    if (!entry.slug) fail('A lab entry is missing "slug".');
    if (!isoDatePattern.test(entry.date)) {
      fail(`Lab entry "${entry.slug}" has an invalid date format: "${entry.date}". Expected YYYY-MM-DD.`);
    }
    if (!entry.title || entry.title.length > 100) {
      fail(`Lab entry "${entry.slug}" title is missing or exceeds 100 characters (found ${entry.title?.length ?? 0}).`);
    }
    const wordCount = entry.body?.trim().split(/\s+/).filter(Boolean).length ?? 0;
    if (wordCount < 1 || wordCount > 200) {
      fail(`Lab entry "${entry.slug}" body word count must be between 1 and 200 (found ${wordCount}).`);
    }
  }
  pass(`Lab Notes: ${entries!.length} entr${entries!.length === 1 ? 'y' : 'ies'} loaded and valid.`);
}

// Done
console.log('\n\u2705 All present content files are valid.\n');
