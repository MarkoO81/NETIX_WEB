import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * One Markdown file per advisory per language:
 *   src/content/advisories/en/cve-2026-12345.md
 *   src/content/advisories/sl/cve-2026-12345.md
 * scripts/fetch-advisories.mjs writes them; the daily pull request is where
 * they are reviewed. Set `draft: true` to keep one off the site.
 */
const advisories = defineCollection({
  loader: glob({ pattern: '{en,sl}/*.md', base: './src/content/advisories' }),
  schema: z.object({
    title: z.string(),
    cve: z.string().regex(/^CVE-\d{4}-\d{4,}$/),
    vendor: z.string(),
    product: z.string(),
    category: z.enum(['network', 'infrastructure', 'web', 'business', 'endpoint', 'other']),
    /** One line: what to do now. Shown on cards. */
    action: z.string(),
    /** Two sentences for the "In short" box. */
    summary: z.string(),
    published: z.coerce.date(),
    kevDateAdded: z.coerce.date().optional(),
    kevDueDate: z.coerce.date().optional(),
    exploited: z.boolean().default(false),
    ransomware: z.enum(['Known', 'Unknown']).default('Unknown'),
    cvss: z.number().min(0).max(10).optional(),
    cvssVector: z.string().optional(),
    epss: z.number().min(0).max(1).optional(),
    cwes: z.array(z.string()).default([]),
    sources: z.array(z.object({ label: z.string(), url: z.url() })).default([]),
    /** Marko's own take. Left empty, the "NETIX view" box is hidden. */
    netixView: z.string().optional(),
    reviewedBy: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { advisories };
