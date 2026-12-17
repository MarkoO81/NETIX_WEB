import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { advisorySlug, getAdvisories } from '../../../lib/advisories';
import { advisoryPath } from '../../../i18n';

export async function GET(context: APIContext) {
  const items = await getAdvisories('sl');
  return rss({
    title: 'sl' === 'en' ? 'NETIX vulnerability advisories' : 'NETIX varnostna opozorila',
    description: 'sl' === 'en'
      ? 'Critical vulnerabilities with confirmed attacks, explained with the action to take.'
      : 'Kritične ranljivosti s potrjenimi napadi, razložene s priporočenimi ukrepi.',
    site: context.site!.href,
    customData: '<language>sl</language>',
    items: items.slice(0, 50).map((a) => ({
      title: `${a.data.cve}: ${a.data.title}`,
      description: `${a.data.summary} ${a.data.action}`,
      pubDate: a.data.published,
      link: advisoryPath('sl', advisorySlug(a)),
      categories: [a.data.vendor],
    })),
    stylesheet: false,
  });
}
