import type { Lang } from '../i18n';

type T = Record<Lang, string>;
type TL = Record<Lang, string[]>;

export interface Service {
  id: string;
  slug: T;
  title: T;
  /** One line for cards and the meta description. */
  short: T;
  /** Who it is for. */
  forWhom: T;
  problems: TL;
  deliverables: TL;
  steps: { title: T; text: T; duration: T }[];
  /** The search phrase each page targets, used in its <title>. */
  keyword: T;
}

export const services: Service[] = [
  {
    id: 'network-security',
    slug: { en: 'network-security', sl: 'omrezna-varnost' },
    title: { en: 'Network security', sl: 'Omrežna varnost' },
    keyword: { en: 'Firewall design, segmentation and Zero Trust', sl: 'Požarni zid, segmentacija in Zero Trust' },
    short: {
      en: 'Firewalls, segmentation and secure remote access, designed around how your business actually works.',
      sl: 'Požarni zidovi, segmentacija in varen oddaljeni dostop, zasnovani po meri tega, kako vaše podjetje dejansko deluje.',
    },
    forWhom: {
      en: 'IT managers and CIOs of companies with one or more sites, a flat or grown-over network, and firewalls that nobody dares to touch.',
      sl: 'Vodje IT in direktorji informatike v podjetjih z eno ali več lokacijami, z ravnim ali preraščenim omrežjem in požarnimi zidovi, ki se jih nihče ne upa dotakniti.',
    },
    problems: {
      en: [
        'One flat network: a single infected laptop can reach every server.',
        'A firewall rulebase with thousands of rules and no owner for most of them.',
        'A VPN that gives every remote user the whole network instead of the apps they need.',
      ],
      sl: [
        'Eno ravno omrežje: en okužen prenosnik doseže vse strežnike.',
        'Pravila požarnega zidu jih je na tisoče, za večino pa nihče ne ve, čemu služijo.',
        'VPN, ki vsakemu oddaljenemu uporabniku odpre celotno omrežje namesto le aplikacij, ki jih potrebuje.',
      ],
    },
    deliverables: {
      en: [
        'A zone and segmentation design with a traffic matrix your team can maintain',
        'Firewall design or migration plan, including rule cleanup',
        'Zero Trust or VPN replacement design for remote access',
        'Implementation support and a cut-over plan with rollback',
        'As-built documentation and a handover session',
      ],
      sl: [
        'Zasnova con in segmentacije z matriko prometa, ki jo vaša ekipa lahko vzdržuje',
        'Zasnova ali načrt migracije požarnega zidu, vključno s čiščenjem pravil',
        'Zasnova Zero Trust dostopa ali zamenjave VPN za oddaljeni dostop',
        'Podpora pri uvedbi in načrt preklopa z možnostjo povratka',
        'Dokumentacija izvedenega stanja in predaja ekipi',
      ],
    },
    steps: [
      { title: { en: 'Discovery', sl: 'Pregled stanja' }, text: { en: 'Map assets, flows and current rules.', sl: 'Popis sredstev, prometnih tokov in obstoječih pravil.' }, duration: { en: '1–2 weeks', sl: '1–2 tedna' } },
      { title: { en: 'Design', sl: 'Zasnova' }, text: { en: 'Zones, policies and the migration plan, reviewed with your team.', sl: 'Cone, politike in načrt migracije, usklajeni z vašo ekipo.' }, duration: { en: '2–3 weeks', sl: '2–3 tedne' } },
      { title: { en: 'Rollout', sl: 'Uvedba' }, text: { en: 'Staged cut-over, tested against real workflows.', sl: 'Postopen preklop, preizkušen na dejanskih delovnih procesih.' }, duration: { en: 'Per site', sl: 'Po lokacijah' } },
    ],
  },
  {
    id: 'network-architecture',
    slug: { en: 'network-architecture', sl: 'omrezna-arhitektura' },
    title: { en: 'Network architecture', sl: 'Omrežna arhitektura' },
    keyword: { en: 'Network design and redesign', sl: 'Načrtovanje in prenova omrežja' },
    short: {
      en: 'Design and redesign of routing, switching, data center and cloud networks.',
      sl: 'Načrtovanje in prenova usmerjanja, stikal, podatkovnih centrov in oblačnih omrežij.',
    },
    forWhom: {
      en: 'Companies planning a new site, a data center move, a cloud migration, or a network that has outgrown its original design.',
      sl: 'Podjetja, ki načrtujejo novo lokacijo, selitev podatkovnega centra, prehod v oblak ali imajo omrežje, ki je preraslo prvotno zasnovo.',
    },
    problems: {
      en: [
        'Outages that nobody can explain because the network was never documented.',
        'Branch sites and cloud connected in different ways, each one a special case.',
        'A refresh coming up with no clear target design to buy against.',
      ],
      sl: [
        'Izpadi, ki jih nihče ne zna pojasniti, ker omrežje ni bilo nikoli dokumentirano.',
        'Podružnice in oblak, povezani vsak na svoj način, vsaka povezava posebej.',
        'Prihaja zamenjava opreme, jasne ciljne zasnove za nakup pa ni.',
      ],
    },
    deliverables: {
      en: [
        'High-level and low-level design (HLD and LLD)',
        'IP addressing, routing and redundancy plan',
        'Vendor-neutral bill of materials and requirements for tenders',
        'Migration and cut-over plan',
        'Network diagrams your team can keep up to date',
      ],
      sl: [
        'Visokonivojska in podrobna zasnova (HLD in LLD)',
        'Načrt naslavljanja IP, usmerjanja in redundance',
        'Od proizvajalca neodvisen popis opreme in zahteve za razpise',
        'Načrt migracije in preklopa',
        'Omrežne sheme, ki jih vaša ekipa lahko sproti posodablja',
      ],
    },
    steps: [
      { title: { en: 'Requirements', sl: 'Zahteve' }, text: { en: 'Business, uptime and growth requirements in writing.', sl: 'Poslovne zahteve, zahteve po razpoložljivosti in rasti, zapisane.' }, duration: { en: '1 week', sl: '1 teden' } },
      { title: { en: 'Design', sl: 'Zasnova' }, text: { en: 'HLD, then LLD, each reviewed with you.', sl: 'Najprej HLD, nato LLD, vsakič pregledano z vami.' }, duration: { en: '2–4 weeks', sl: '2–4 tedne' } },
      { title: { en: 'Validate', sl: 'Preverjanje' }, text: { en: 'Lab or pilot site before the wide rollout.', sl: 'Laboratorij ali pilotna lokacija pred široko uvedbo.' }, duration: { en: '1–2 weeks', sl: '1–2 tedna' } },
    ],
  },
  {
    id: 'security-assessment',
    slug: { en: 'security-assessment', sl: 'varnostni-pregled' },
    title: { en: 'Security assessment', sl: 'Varnostni pregled' },
    keyword: { en: 'Firewall audit and architecture review', sl: 'Pregled požarnega zidu in arhitekture' },
    short: {
      en: 'Firewall rule review, architecture review and design validation before rollout.',
      sl: 'Pregled pravil požarnega zidu, pregled arhitekture in preverjanje zasnove pred uvedbo.',
    },
    forWhom: {
      en: 'Teams who want an independent second opinion before an audit, after an incident, or before signing off a design from an integrator.',
      sl: 'Ekipe, ki želijo neodvisno drugo mnenje pred revizijo, po incidentu ali preden potrdijo zasnovo integratorja.',
    },
    problems: {
      en: [
        'You are not sure what is exposed to the internet right now.',
        'An integrator delivered a design and you want it checked before you pay for it.',
        'An auditor or insurer is asking for proof that the firewall is reviewed.',
      ],
      sl: [
        'Niste prepričani, kaj je ta trenutek izpostavljeno internetu.',
        'Integrator je pripravil zasnovo, ki jo želite preveriti, preden jo plačate.',
        'Revizor ali zavarovalnica zahteva dokaz, da je požarni zid pregledan.',
      ],
    },
    deliverables: {
      en: [
        'A findings report ranked by risk, with the fix for each finding',
        'Firewall rule review: unused, shadowed and overly broad rules',
        'External exposure check of perimeter devices',
        'A one-page summary for management',
        'A walkthrough call with your team',
      ],
      sl: [
        'Poročilo o ugotovitvah, razvrščenih po tveganju, z rešitvijo za vsako',
        'Pregled pravil požarnega zidu: neuporabljena, zasenčena in preširoka pravila',
        'Preverjanje zunanje izpostavljenosti robnih naprav',
        'Enostranski povzetek za vodstvo',
        'Predstavitev ugotovitev vaši ekipi',
      ],
    },
    steps: [
      { title: { en: 'Scope', sl: 'Obseg' }, text: { en: 'Agree on devices, networks and what “done” means.', sl: 'Dogovor o napravah, omrežjih in o tem, kdaj je delo končano.' }, duration: { en: '1 day', sl: '1 dan' } },
      { title: { en: 'Review', sl: 'Pregled' }, text: { en: 'Configuration export, analysis and interviews.', sl: 'Izvoz konfiguracij, analiza in pogovori z ekipo.' }, duration: { en: '3–10 days', sl: '3–10 dni' } },
      { title: { en: 'Report', sl: 'Poročilo' }, text: { en: 'Ranked findings and a walkthrough.', sl: 'Razvrščene ugotovitve in predstavitev.' }, duration: { en: '2 days', sl: '2 dni' } },
    ],
  },
  {
    id: 'iso-27001-nis2',
    slug: { en: 'iso-27001-nis2', sl: 'iso-27001-nis2' },
    title: { en: 'ISO 27001 and NIS2', sl: 'ISO 27001 in NIS2' },
    keyword: { en: 'ISO 27001 gap analysis and NIS2 readiness', sl: 'Analiza vrzeli ISO 27001 in pripravljenost na NIS2 (ZInfV-1)' },
    short: {
      en: 'Know where you stand, who owns each risk, and what the auditor will ask for.',
      sl: 'Vedeli boste, kje ste, kdo je lastnik posameznega tveganja in kaj bo revizor zahteval.',
    },
    forWhom: {
      en: 'Companies that fall under NIS2 and the Slovenian ZInfV-1, or that need ISO 27001 to win or keep customers.',
      sl: 'Podjetja, ki jih zavezujeta direktiva NIS2 in ZInfV-1, ali ki potrebujejo ISO 27001, da pridobijo ali obdržijo stranke.',
    },
    problems: {
      en: [
        'You are not sure whether NIS2 applies to you, or what it requires.',
        'Policies exist on paper but nobody owns the risks behind them.',
        'A certification audit is coming and the evidence is scattered.',
      ],
      sl: [
        'Niste prepričani, ali vas NIS2 zavezuje, in kaj zahteva.',
        'Politike obstajajo na papirju, za tveganja za njimi pa nihče ne odgovarja.',
        'Bliža se certifikacijska presoja, dokazila pa so razpršena.',
      ],
    },
    deliverables: {
      en: [
        'NIS2 / ZInfV-1 applicability check',
        'Gap analysis against ISO/IEC 27001:2022 Annex A',
        'Risk register with named owners',
        'Prioritised remediation roadmap',
        'Audit preparation and support on the day',
      ],
      sl: [
        'Preverjanje, ali vas zavezujeta NIS2 in ZInfV-1',
        'Analiza vrzeli glede na prilogo A standarda ISO/IEC 27001:2022',
        'Register tveganj z imenovanimi lastniki',
        'Načrt odprave pomanjkljivosti po prioritetah',
        'Priprava na presojo in podpora na dan presoje',
      ],
    },
    steps: [
      { title: { en: 'Gap analysis', sl: 'Analiza vrzeli' }, text: { en: 'Interviews and evidence review against the standard.', sl: 'Pogovori in pregled dokazil glede na standard.' }, duration: { en: '2–3 weeks', sl: '2–3 tedne' } },
      { title: { en: 'Roadmap', sl: 'Načrt' }, text: { en: 'What to fix first, who owns it, and by when.', sl: 'Kaj urediti najprej, kdo je odgovoren in do kdaj.' }, duration: { en: '1 week', sl: '1 teden' } },
      { title: { en: 'Audit ready', sl: 'Pripravljeni na presojo' }, text: { en: 'Support until the certification audit.', sl: 'Podpora do certifikacijske presoje.' }, duration: { en: 'As needed', sl: 'Po potrebi' } },
    ],
  },
  {
    id: 'ai-security',
    slug: { en: 'ai-security', sl: 'varnost-umetne-inteligence' },
    title: { en: 'AI security and ISO 42001', sl: 'Varnost umetne inteligence in ISO 42001' },
    keyword: { en: 'AI security and ISO/IEC 42001', sl: 'Varnost umetne inteligence in ISO/IEC 42001' },
    short: {
      en: 'Use AI tools without handing them the keys to your data.',
      sl: 'Uporabljajte orodja umetne inteligence, ne da bi jim izročili ključe do svojih podatkov.',
    },
    forWhom: {
      en: 'Companies rolling out AI assistants, copilots or agents, and those preparing for the EU AI Act or ISO/IEC 42001.',
      sl: 'Podjetja, ki uvajajo AI asistente, kopilote ali agente, in podjetja, ki se pripravljajo na evropski Akt o umetni inteligenci ali ISO/IEC 42001.',
    },
    problems: {
      en: [
        'Staff paste customer data into AI tools nobody approved.',
        'An AI assistant was connected to email and file shares with full access.',
        'Customers ask how you govern AI, and there is no written answer.',
      ],
      sl: [
        'Zaposleni lepijo podatke strank v AI orodja, ki jih nihče ni odobril.',
        'AI asistent je povezan z e-pošto in deljenimi mapami s polnim dostopom.',
        'Stranke sprašujejo, kako upravljate umetno inteligenco, pisnega odgovora pa ni.',
      ],
    },
    deliverables: {
      en: [
        'Inventory of AI tools in use and the data they reach',
        'Access review and least-privilege design for AI integrations',
        'Guardrails: acceptable use policy and technical controls',
        'ISO/IEC 42001 AI management system, scoped to your size',
        'Safe AI workflows for your team',
      ],
      sl: [
        'Popis AI orodij v uporabi in podatkov, do katerih dostopajo',
        'Pregled dostopov in zasnova najmanjših potrebnih pravic za AI integracije',
        'Varovala: pravilnik o sprejemljivi rabi in tehnični ukrepi',
        'Sistem upravljanja umetne inteligence po ISO/IEC 42001, prilagojen vaši velikosti',
        'Varni delovni procesi z umetno inteligenco za vašo ekipo',
      ],
    },
    steps: [
      { title: { en: 'Inventory', sl: 'Popis' }, text: { en: 'Which AI tools, which data, which accounts.', sl: 'Katera AI orodja, kateri podatki, kateri računi.' }, duration: { en: '1 week', sl: '1 teden' } },
      { title: { en: 'Controls', sl: 'Ukrepi' }, text: { en: 'Access, policy and monitoring, in that order.', sl: 'Dostopi, pravila in nadzor, v tem vrstnem redu.' }, duration: { en: '2–4 weeks', sl: '2–4 tedne' } },
      { title: { en: 'Management system', sl: 'Sistem upravljanja' }, text: { en: 'ISO/IEC 42001, if you need it.', sl: 'ISO/IEC 42001, če ga potrebujete.' }, duration: { en: 'Optional', sl: 'Po želji' } },
    ],
  },
];

/** The three pillars on the home page, each pointing at its lead service. */
export const pillars = [
  {
    service: 'network-security',
    tag: { en: '01 · Lead service', sl: '01 · Osrednja storitev' },
    lead: true,
    items: {
      en: ['Firewall design and migration', 'Zero Trust and VPN replacement', 'Firewall rule review'],
      sl: ['Zasnova in migracija požarnih zidov', 'Zero Trust in zamenjava VPN', 'Pregled pravil požarnega zidu'],
    },
  },
  {
    service: 'iso-27001-nis2',
    tag: { en: '02', sl: '02' },
    lead: false,
    title: { en: 'Compliance: ISO 27001 and NIS2', sl: 'Skladnost: ISO 27001 in NIS2' },
    items: {
      en: ['Gap analysis', 'NIS2 / ZInfV-1 readiness', 'Audit preparation'],
      sl: ['Analiza vrzeli', 'Pripravljenost na NIS2 / ZInfV-1', 'Priprava na presojo'],
    },
  },
  {
    service: 'ai-security',
    tag: { en: '03', sl: '03' },
    lead: false,
    title: { en: 'AI security', sl: 'Varnost umetne inteligence' },
    items: {
      en: ['AI access review', 'ISO/IEC 42001 management system', 'Safe AI workflows'],
      sl: ['Pregled dostopov AI', 'Sistem upravljanja po ISO/IEC 42001', 'Varni AI delovni procesi'],
    },
  },
];

export const getService = (id: string) => services.find((s) => s.id === id)!;
