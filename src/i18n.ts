export type Lang = 'en' | 'sl';
export const langs: Lang[] = ['en', 'sl'];

/** Every page that exists in both languages, keyed by a stable name. */
export const routes = {
  home: { en: '/', sl: '/sl/' },
  work: { en: '/work/', sl: '/sl/reference/' },
  about: { en: '/about/', sl: '/sl/o-nas/' },
  advisories: { en: '/advisories/', sl: '/sl/opozorila/' },
  contact: { en: '/contact/', sl: '/sl/kontakt/' },
  thanks: { en: '/contact/thanks/', sl: '/sl/kontakt/hvala/' },
  privacy: { en: '/privacy/', sl: '/sl/zasebnost/' },
  rss: { en: '/advisories/rss.xml', sl: '/sl/opozorila/rss.xml' },
} as const;

export type RouteKey = keyof typeof routes;

export const servicePath = (lang: Lang, slug: string) =>
  lang === 'en' ? `/services/${slug}/` : `/sl/storitve/${slug}/`;

export const advisoryPath = (lang: Lang, slug: string) =>
  lang === 'en' ? `/advisories/${slug}/` : `/sl/opozorila/${slug}/`;

export const ui = {
  en: {
    skip: 'Skip to content',
    nav: { services: 'Services', work: 'Case studies', advisories: 'Advisories', about: 'About', cta: 'Book a call' },
    langName: 'English',
    otherLangLabel: 'Slovenščina',
    footer: {
      tagline: 'Network and security architecture for companies that can’t afford downtime.',
      privacy: 'Privacy',
      rss: 'Advisories RSS',
      securityTxt: 'security.txt',
      sources: 'Advisories are drafted from public sources (CISA KEV, NIST NVD, FIRST EPSS) and reviewed by a NETIX engineer before publishing.',
    },
    exploited: 'Exploited in the wild',
    added: 'Added',
    due: 'CISA deadline',
    allAdvisories: 'All advisories',
    learnMore: 'Learn more',
    readMore: 'Read the advisory',
    bookCall: 'Book a 30 minute call',
    dateLocale: 'en-GB',
  },
  sl: {
    skip: 'Preskoči na vsebino',
    nav: { services: 'Storitve', work: 'Reference', advisories: 'Opozorila', about: 'O nas', cta: 'Rezervirajte klic' },
    langName: 'Slovenščina',
    otherLangLabel: 'English',
    footer: {
      tagline: 'Omrežna in varnostna arhitektura za podjetja, ki si ne morejo privoščiti izpada.',
      privacy: 'Zasebnost',
      rss: 'RSS opozoril',
      securityTxt: 'security.txt',
      sources: 'Opozorila pripravljamo iz javnih virov (CISA KEV, NIST NVD, FIRST EPSS), pred objavo pa jih pregleda inženir NETIX.',
    },
    exploited: 'Aktivno izkoriščana',
    added: 'Dodano',
    due: 'Rok CISA',
    allAdvisories: 'Vsa opozorila',
    learnMore: 'Več o storitvi',
    readMore: 'Preberite opozorilo',
    bookCall: 'Rezervirajte 30-minutni klic',
    dateLocale: 'sl-SI',
  },
} as const;

export const formatDate = (lang: Lang, d: Date) =>
  d.toLocaleDateString(ui[lang].dateLocale, {
    day: 'numeric',
    month: lang === 'en' ? 'short' : 'numeric',
    year: 'numeric',
    timeZone: 'Europe/Ljubljana',
  });
