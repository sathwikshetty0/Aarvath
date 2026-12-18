import { origin, pages } from '@/lib/metadata';

export default function sitemap() {
  return Object.values(pages).map(({ path }) => ({
    url: new URL(path, origin).href,
  }));
}
