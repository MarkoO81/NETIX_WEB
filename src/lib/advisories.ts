import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from '../i18n';

export type Advisory = CollectionEntry<'advisories'>;

export const categories = {
  network: { en: 'Network & perimeter', sl: 'Omrežje in rob omrežja' },
  infrastructure: { en: 'Backup & infrastructure', sl: 'Varnostne kopije in infrastruktura' },
  web: { en: 'Web applications', sl: 'Spletne aplikacije' },
  business: { en: 'Business applications', sl: 'Poslovne aplikacije' },
  endpoint: { en: 'Endpoints & operating systems', sl: 'Končne točke in operacijski sistemi' },
  other: { en: 'Other', sl: 'Drugo' },
} as const;

/** "en/cve-2026-1234" → "cve-2026-1234" */
export const advisorySlug = (a: Advisory) => a.id.split('/').pop()!;

export async function getAdvisories(lang: Lang): Promise<Advisory[]> {
  const all = await getCollection('advisories', (a) => a.id.startsWith(`${lang}/`) && !a.data.draft);
  return all.sort((a, b) => b.data.published.getTime() - a.data.published.getTime() || b.data.cve.localeCompare(a.data.cve));
}

/** Slugs that exist in both languages, so a page can link to its twin. */
export async function twinExists(lang: Lang, slug: string) {
  const other = lang === 'en' ? 'sl' : 'en';
  const list = await getAdvisories(other);
  return list.some((a) => advisorySlug(a) === slug);
}
