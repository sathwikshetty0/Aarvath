import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import type { LabEntry } from '@/types';

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const LAB_NOTES_DIR = path.join(process.cwd(), 'content', 'lab-notes');

/**
 * Validates a raw unknown object against the LabEntry schema.
 * Returns a LabEntry if valid, or null if any field fails validation.
 */
export function validateLabEntry(raw: unknown): LabEntry | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const r = raw as Record<string, unknown>;

  const slug = typeof r.slug === 'string' && r.slug.trim().length > 0 ? r.slug.trim() : null;
  const date = typeof r.date === 'string' && ISO_DATE_RE.test(r.date) ? r.date : null;
  const title =
    typeof r.title === 'string' && r.title.length > 0 && r.title.length <= 100 ? r.title : null;
  const body = typeof r.body === 'string' ? r.body : null;

  if (!slug || !date || !title || body === null) return null;

  const wordCount = body.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount < 1 || wordCount > 200) return null;

  return { slug, date, title, body };
}

/**
 * Reads all .md files from content/lab-notes/, parses frontmatter,
 * validates each entry, sorts descending by date, and returns up to 10.
 */
export function loadLabEntries(): LabEntry[] {
  if (!fs.existsSync(LAB_NOTES_DIR)) return [];

  const files = fs.readdirSync(LAB_NOTES_DIR).filter((f) => f.endsWith('.md'));

  const entries: LabEntry[] = files
    .map((file) => {
      const content = fs.readFileSync(path.join(LAB_NOTES_DIR, file), 'utf-8');
      const { data, content: body } = matter(content);
      const slug = path.basename(file, '.md');
      const raw = {
        slug,
        date:
          typeof data.date === 'object' && data.date instanceof Date
            ? data.date.toISOString().slice(0, 10)
            : String(data.date ?? ''),
        title: String(data.title ?? ''),
        body: body.trim(),
      };
      return validateLabEntry(raw);
    })
    .filter((e): e is LabEntry => e !== null);

  entries.sort((a, b) => b.date.localeCompare(a.date));
  return entries.slice(0, 10);
}
