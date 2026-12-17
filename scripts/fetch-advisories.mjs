#!/usr/bin/env node
/**
 * Drafts vulnerability advisories for the NETIX site.
 *
 * Picks:
 *   1. New entries in the CISA Known Exploited Vulnerabilities (KEV) catalog.
 *   2. New critical CVEs (CVSS ≥ 9.0) in NVD for products on the watch list,
 *      even before CISA lists them.
 * Ranks them by exploitation (KEV first), then by FIRST EPSS score, and writes
 * one Markdown file per language to src/content/advisories/{en,sl}/.
 *
 * The daily GitHub Action opens a pull request with the drafts; merging it
 * publishes them. Nothing here publishes on its own.
 *
 * Usage:
 *   node scripts/fetch-advisories.mjs [--since YYYY-MM-DD] [--max 8]
 *        [--pr-body path] [--fixtures dir] [--dry-run]
 *
 * Environment:
 *   NVD_API_KEY   optional, raises the NVD rate limit (free at nvd.nist.gov).
 */
import { mkdir, readFile, writeFile, access } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = join(ROOT, 'src/content/advisories');
const STATE = join(ROOT, 'src/data/advisories-state.json');

const KEV_URL = 'https://www.cisa.gov/sites/default/files/feeds/known_exploited_vulnerabilities.json';
// CISA's own mirror of the same catalog on GitHub, used if the main feed is unreachable.
const KEV_MIRROR = 'https://raw.githubusercontent.com/cisagov/kev-data/develop/known_exploited_vulnerabilities.json';
const NVD_URL = 'https://services.nvd.nist.gov/rest/json/cves/2.0';
const EPSS_URL = 'https://api.first.org/data/v1/epss';
const UA = 'netix-advisories/1.0 (+https://www.netix.si)';

/** Vendors and products NETIX clients typically run. Lower case, matched against vendor/product/description. */
const WATCHLIST = [
  'check point', 'checkpoint', 'fortinet', 'fortigate', 'fortios', 'palo alto', 'pan-os', 'cisco', 'juniper', 'junos',
  'sonicwall', 'sophos', 'watchguard', 'barracuda', 'f5', 'big-ip', 'citrix', 'netscaler', 'ivanti', 'pulse secure',
  'zyxel', 'mikrotik', 'ubiquiti', 'aruba', 'hpe', 'arista', 'netgear', 'draytek', 'openvpn', 'wireguard',
  'microsoft', 'windows', 'exchange', 'sharepoint', 'azure', 'active directory', 'vmware', 'esxi', 'vcenter', 'broadcom',
  'veeam', 'proxmox', 'nutanix', 'synology', 'qnap', 'sap', 'oracle', 'atlassian', 'confluence', 'jira', 'gitlab',
  'apache', 'nginx', 'openssh', 'openssl', 'linux kernel', 'red hat', 'ubuntu', 'manageengine', 'solarwinds', 'connectwise',
  'crowdstrike', 'trend micro', 'eset', 'kaspersky', 'teamviewer', 'anydesk',
];

const CATEGORY_RULES = [
  ['network', ['firewall', 'vpn', 'gateway', 'router', 'switch', 'check point', 'checkpoint', 'fortinet', 'fortigate', 'fortios', 'palo alto', 'pan-os', 'cisco', 'juniper', 'junos', 'sonicwall', 'sophos', 'watchguard', 'barracuda', 'f5', 'big-ip', 'citrix', 'netscaler', 'ivanti', 'pulse', 'zyxel', 'mikrotik', 'ubiquiti', 'aruba', 'arista', 'netgear', 'draytek', 'openvpn', 'secure access', 'load balancer']],
  ['infrastructure', ['vmware', 'esxi', 'vcenter', 'veeam', 'backup', 'hyper-v', 'proxmox', 'nutanix', 'synology', 'qnap', 'nas', 'storage', 'kubernetes', 'docker', 'active directory', 'solarwinds', 'manageengine', 'connectwise', 'rmm']],
  ['web', ['wordpress', 'drupal', 'joomla', 'apache', 'nginx', 'php', 'tomcat', 'struts', 'web', 'cms', 'gitlab', 'jenkins', 'confluence', 'jira']],
  ['business', ['sap', 'oracle', 'exchange', 'sharepoint', 'erp', 'crm', 'salesforce', 'outlook', 'office']],
  ['endpoint', ['windows', 'linux kernel', 'macos', 'ios', 'android', 'chrome', 'chromium', 'firefox', 'edge', 'safari', 'kernel', 'driver']],
];

/** Common vulnerability types, for Slovenian titles. */
const TYPES_SL = [
  [/remote code execution/i, 'oddaljeno izvajanje kode'],
  [/os command injection|command injection/i, 'vrivanje ukazov'],
  [/sql injection/i, 'vrivanje SQL'],
  [/code injection/i, 'vrivanje kode'],
  [/authentication bypass|improper authentication|missing authentication/i, 'obid avtentikacije'],
  [/missing authorization|improper authorization|incorrect authorization/i, 'manjkajoča avtorizacija'],
  [/privilege escalation|escalation of privilege|privilege management|elevation of privilege/i, 'stopnjevanje pravic'],
  [/path traversal|directory traversal/i, 'prehod po imenikih'],
  [/deserialization/i, 'deserializacija nezaupanja vrednih podatkov'],
  [/cross-site scripting|xss/i, 'skriptiranje med spletnimi mesti (XSS)'],
  [/server-side request forgery|ssrf/i, 'ponarejanje zahtev na strežniku (SSRF)'],
  [/use-after-free|use after free/i, 'uporaba pomnilnika po sprostitvi'],
  [/out-of-bounds write|buffer overflow|heap overflow|stack overflow/i, 'prekoračitev medpomnilnika'],
  [/out-of-bounds read/i, 'branje izven meja pomnilnika'],
  [/hard-coded|hardcoded/i, 'vgrajene poverilnice'],
  [/unrestricted (file )?upload/i, 'neomejeno nalaganje datotek'],
  [/information disclosure|exposure of sensitive/i, 'razkritje informacij'],
  [/type confusion/i, 'zamenjava tipov'],
  [/security feature bypass|protection mechanism failure/i, 'obid varnostnega mehanizma'],
];

// ---------------------------------------------------------------- helpers

const args = parseArgs(process.argv.slice(2));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const today = new Date().toISOString().slice(0, 10);
const q = (s) => JSON.stringify(String(s ?? '')); // JSON strings are valid YAML scalars
const clean = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const firstSentence = (s) => (clean(s).match(/^.*?[.!?](\s|$)/)?.[0] ?? clean(s)).trim();
const dateEn = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
const dateSl = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('sl-SI', { day: 'numeric', month: 'numeric', year: 'numeric' });
const exists = (p) => access(p).then(() => true, () => false);

function parseArgs(argv) {
  const out = { max: 8 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--dry-run') out.dryRun = true;
    else if (a.startsWith('--')) out[a.slice(2).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = argv[++i];
  }
  out.max = Number(out.max) || 8;
  return out;
}

async function getJson(url, headers = {}, tries = 4) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json', ...headers } });
      if (res.ok) return await res.json();
      if (i >= tries || ![403, 429, 500, 502, 503, 504].includes(res.status)) throw new Error(`${res.status} ${res.statusText} for ${url}`);
    } catch (e) {
      if (i >= tries) throw e;
    }
    await sleep(2000 * 2 ** i);
  }
}

async function fixture(name) {
  return JSON.parse(await readFile(join(args.fixtures, name), 'utf8'));
}

function categorize(text) {
  const t = text.toLowerCase();
  for (const [cat, words] of CATEGORY_RULES) if (words.some((w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(t))) return cat;
  return 'other';
}

const onWatchlist = (text) => {
  const t = text.toLowerCase();
  return WATCHLIST.some((w) => new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(t));
};

const titleCase = (s) => s.replace(/\b([a-z])/g, (m) => m.toUpperCase());

function typeSl(text) {
  for (const [re, sl] of TYPES_SL) if (re.test(text)) return sl;
  return null;
}

// ---------------------------------------------------------------- NVD

const nvdHeaders = process.env.NVD_API_KEY ? { apiKey: process.env.NVD_API_KEY } : {};
const nvdPause = process.env.NVD_API_KEY ? 800 : 6500; // NVD: 50 or 5 requests per 30 s

function fromNvd(cve) {
  const m = cve.metrics ?? {};
  const metric = m.cvssMetricV40?.[0] ?? m.cvssMetricV31?.[0] ?? m.cvssMetricV30?.[0];
  const cvss = metric?.cvssData?.baseScore;
  const vector = metric?.cvssData?.vectorString;
  const description = cve.descriptions?.find((d) => d.lang === 'en')?.value ?? '';
  const cwes = [...new Set((cve.weaknesses ?? []).flatMap((w) => w.description.map((d) => d.value)).filter((v) => /^CWE-\d+$/.test(v)))];
  const refs = (cve.references ?? []).filter((r) => /^https:\/\//.test(r.url));
  const vendorRefs = refs.filter((r) => (r.tags ?? []).some((t) => /Vendor Advisory|Patch|Mitigation/.test(t)));
  const cpe = (cve.configurations ?? []).flatMap((c) => c.nodes ?? []).flatMap((n) => n.cpeMatch ?? []).find((x) => x.vulnerable)?.criteria;
  let vendor = '', product = '';
  if (cpe) {
    const p = cpe.split(':');
    vendor = titleCase((p[3] ?? '').replace(/_/g, ' '));
    product = titleCase((p[4] ?? '').replace(/_/g, ' '));
  }
  return { cvss, vector, description, cwes, refs: (vendorRefs.length ? vendorRefs : refs).slice(0, 3).map((r) => r.url), vendor, product, published: cve.published };
}

async function nvdLookup(id) {
  if (args.fixtures) {
    const all = await fixture('nvd-lookup.json').catch(() => ({}));
    return all[id] ? fromNvd(all[id]) : null;
  }
  const data = await getJson(`${NVD_URL}?cveId=${encodeURIComponent(id)}`, nvdHeaders);
  await sleep(nvdPause);
  const cve = data.vulnerabilities?.[0]?.cve;
  return cve ? fromNvd(cve) : null;
}

async function nvdCritical(since) {
  if (args.fixtures) return (await fixture('nvd-critical.json')).vulnerabilities.map((v) => v.cve);
  const start = new Date(`${since}T00:00:00.000Z`);
  const end = new Date();
  if ((end - start) / 864e5 > 119) start.setTime(end.getTime() - 119 * 864e5); // NVD allows at most 120 days
  const url = `${NVD_URL}?cvssV3Severity=CRITICAL&pubStartDate=${start.toISOString()}&pubEndDate=${end.toISOString()}&resultsPerPage=2000`;
  const data = await getJson(url, nvdHeaders);
  await sleep(nvdPause);
  return (data.vulnerabilities ?? []).map((v) => v.cve);
}

async function epssScores(ids) {
  if (!ids.length) return {};
  const data = args.fixtures
    ? await fixture('epss.json').catch(() => ({ data: [] }))
    : await getJson(`${EPSS_URL}?cve=${ids.join(',')}`);
  return Object.fromEntries((data.data ?? []).map((d) => [d.cve, Number(d.epss)]));
}

// ---------------------------------------------------------------- drafting

function draft(c) {
  const name = clean(`${c.vendor} ${c.product}`);
  const typeEn = c.kev ? clean(c.kev.vulnerabilityName).replace(/\s+Vulnerability$/i, '') : '';
  // KEV names already read like "Barracuda Email Security Gateway OS Command Injection".
  const enTitle = typeEn || `${name}: critical vulnerability${c.cvss ? ` (CVSS ${c.cvss.toFixed(1)})` : ''}`;
  const tSl = typeSl(`${typeEn} ${c.description}`);
  const slTitle = `${name}: ${tSl ?? 'kritična ranljivost'}${c.exploited ? ' (aktivno izkoriščana)' : ''}`;
  const desc = clean(c.kev?.shortDescription || c.description);
  const nvdLink = `https://nvd.nist.gov/vuln/detail/${c.id}`;
  const sources = [
    ...c.vendorUrls.map((u, i) => ({ label: `${c.vendor || 'Vendor'} advisory${c.vendorUrls.length > 1 ? ` ${i + 1}` : ''}`, url: u })),
    ...(c.kev ? [{ label: 'CISA Known Exploited Vulnerabilities catalog', url: `https://www.cisa.gov/known-exploited-vulnerabilities-catalog?search_api_fulltext=${c.id}` }] : []),
    { label: `NVD entry for ${c.id}`, url: nvdLink },
  ];
  const sourcesSl = sources.map((s) => ({
    url: s.url,
    label: s.label.replace(/ advisory( \d)?$/, ' – varnostno obvestilo$1').replace('CISA Known Exploited Vulnerabilities catalog', 'Katalog CISA KEV').replace(/^NVD entry for/, 'Zapis NVD za'),
  }));

  const common = [
    `cve: ${q(c.id)}`,
    `vendor: ${q(c.vendor || 'Unknown vendor')}`,
    `product: ${q(c.product || 'Unknown product')}`,
    `category: ${c.category}`,
    `published: ${today}`,
    ...(c.kev ? [`kevDateAdded: ${c.kev.dateAdded}`, `kevDueDate: ${c.kev.dueDate}`] : []),
    `exploited: ${c.exploited}`,
    `ransomware: ${c.kev?.knownRansomwareCampaignUse === 'Known' ? 'Known' : 'Unknown'}`,
    ...(c.cvss !== undefined ? [`cvss: ${c.cvss}`] : []),
    ...(c.vector ? [`cvssVector: ${q(c.vector)}`] : []),
    ...(c.epss !== undefined ? [`epss: ${c.epss}`] : []),
    `cwes: [${c.cwes.map(q).join(', ')}]`,
  ];
  const fm = (lines, src) => ['---', ...lines, ...common, 'sources:', ...src.map((s) => `  - { label: ${q(s.label)}, url: ${q(s.url)} }`), 'netixView: ""', 'draft: false', '---', ''].join('\n');

  const enSummary = c.exploited
    ? `Attackers are actively exploiting this flaw in ${name}. If you run it, apply the vendor's fix or mitigation now and check for signs of compromise.`
    : `A critical flaw (CVSS ${c.cvss?.toFixed(1) ?? 'n/a'}) in ${name}. There is no confirmed exploitation yet, but flaws like this are usually exploited quickly: plan the update now.`;
  const slSummary = c.exploited
    ? `Napadalci to ranljivost v izdelku ${name} že aktivno izkoriščajo. Če ga uporabljate, takoj namestite popravek ali ublažitveni ukrep proizvajalca in preverite znake vdora.`
    : `Kritična ranljivost (CVSS ${c.cvss?.toFixed(1) ?? 'n/a'}) v izdelku ${name}. Izkoriščanje še ni potrjeno, a take ranljivosti napadalci običajno hitro izkoristijo: posodobitev načrtujte takoj.`;
  const enAction = c.exploited ? 'Apply the vendor fix or mitigation now, then check for signs of compromise.' : 'Plan the vendor update and limit exposure of the affected service.';
  const slAction = c.exploited ? 'Takoj namestite popravek ali ublažitveni ukrep in preverite znake vdora.' : 'Načrtujte posodobitev in omejite izpostavljenost prizadete storitve.';

  const en = fm([`title: ${q(enTitle)}`, `summary: ${q(enSummary)}`, `action: ${q(enAction)}`], sources) + [
    '## What is the vulnerability?',
    '',
    desc,
    '',
    '## Who is affected?',
    '',
    `Organisations running ${name}. Check the vendor advisory under Sources for the exact affected and fixed versions.${c.kev ? ` CISA added this flaw to its catalog of actively exploited vulnerabilities on ${dateEn(c.kev.dateAdded)}.` : ''}`,
    '',
    '## What to do now',
    '',
    `1. Apply the update or mitigation in the vendor advisory.${c.kev ? ` CISA requires US federal agencies to do this by ${dateEn(c.kev.dueDate)}, which is a good benchmark for everyone else.` : ''}`,
    '2. Make sure management interfaces of the product are not reachable from the internet; allow them only from admin networks.',
    c.exploited
      ? '3. Check the system for signs of compromise. Patching does not remove an attacker who is already in.'
      : '3. Watch the vendor advisory and the CISA KEV catalog for signs of active exploitation.',
    '4. If you cannot patch or mitigate, take the affected system out of service or isolate it until you can.',
    '',
  ].join('\n');

  const sl = fm([`title: ${q(slTitle)}`, `summary: ${q(slSummary)}`, `action: ${q(slAction)}`], sourcesSl) + [
    '## Za kakšno ranljivost gre?',
    '',
    `<!-- PREVEDI: izvirni opis je v angleščini. Prevedite ga ali ga skrajšajte pred objavo. -->`,
    `Izvirni opis (${c.kev ? 'CISA' : 'NVD'}): *${desc}*`,
    '',
    '## Koga zadeva?',
    '',
    `Organizacije, ki uporabljajo ${name}. Natančne prizadete in popravljene različice najdete v obvestilu proizvajalca pod Viri.${c.kev ? ` CISA jo je ${dateSl(c.kev.dateAdded)} dodala v katalog aktivno izkoriščanih ranljivosti.` : ''}`,
    '',
    '## Kaj storiti zdaj',
    '',
    `1. Namestite posodobitev ali ublažitveni ukrep iz obvestila proizvajalca.${c.kev ? ` CISA od ameriških zveznih ustanov zahteva, da to storijo do ${dateSl(c.kev.dueDate)}, kar je dobro merilo tudi za vse ostale.` : ''}`,
    '2. Poskrbite, da upravljalski vmesniki izdelka niso dosegljivi iz interneta; dovolite jih le iz administrativnih omrežij.',
    c.exploited
      ? '3. Preverite sistem za znake vdora. Popravek ne odstrani napadalca, ki je že v sistemu.'
      : '3. Spremljajte obvestilo proizvajalca in katalog CISA KEV za znake aktivnega izkoriščanja.',
    '4. Če popravka ali ublažitve ne morete namestiti, sistem izklopite ali izolirajte, dokler tega ne storite.',
    '',
  ].join('\n');

  return { en, sl, enTitle };
}

// ---------------------------------------------------------------- main

async function main() {
  const state = JSON.parse(await readFile(STATE, 'utf8').catch(() => '{}'));
  const seen = new Set(state.seen ?? []);
  const fallback = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10);
  const since = args.since ?? state.lastChecked ?? fallback; // first run: last 7 days
  console.log(`Looking for advisories since ${since} (max ${args.max}).`);

  const isNew = async (id) => !seen.has(id) && !(await exists(join(CONTENT, 'en', `${id.toLowerCase()}.md`)));

  // 1. CISA KEV
  const kev = args.fixtures
    ? await fixture('kev.json')
    : await getJson(KEV_URL).catch((e) => (console.warn(`KEV feed failed (${e.message}), using the GitHub mirror.`), getJson(KEV_MIRROR)));
  const kevNew = [];
  for (const v of kev.vulnerabilities ?? []) if (v.dateAdded >= since && (await isNew(v.cveID))) kevNew.push(v);
  console.log(`KEV: ${kevNew.length} new of ${kev.vulnerabilities?.length ?? 0}.`);

  // 2. NVD critical CVEs on the watch list
  const kevIds = new Set((kev.vulnerabilities ?? []).map((v) => v.cveID));
  let nvdNew = [];
  try {
    for (const cve of await nvdCritical(since)) {
      if (kevIds.has(cve.id) || !(await isNew(cve.id))) continue;
      const n = fromNvd(cve);
      if (n.cvss === undefined || n.cvss < 9) continue;
      if (!onWatchlist(`${n.vendor} ${n.product} ${n.description}`)) continue;
      nvdNew.push({ id: cve.id, n });
    }
  } catch (e) {
    console.warn(`NVD search failed, continuing with KEV only: ${e.message}`);
  }
  console.log(`NVD: ${nvdNew.length} new critical CVEs on the watch list.`);

  // 3. Rank: exploited first, then by EPSS
  const epss = await epssScores([...kevNew.map((v) => v.cveID), ...nvdNew.map((x) => x.id)]).catch((e) => {
    console.warn(`EPSS lookup failed: ${e.message}`);
    return {};
  });
  // Relevance to NETIX clients: perimeter and infrastructure first, watch-list vendors next.
  const weight = { network: 3, infrastructure: 2, business: 1, web: 1, endpoint: 0, other: 0 };
  const relevance = (text) => weight[categorize(text)] + (onWatchlist(text) ? 1 : 0);
  const ranked = [
    ...kevNew.map((v) => ({ id: v.cveID, kev: v, exploited: true, epss: epss[v.cveID], date: v.dateAdded, rel: relevance(`${v.vendorProject} ${v.product} ${v.vulnerabilityName}`) })),
    ...nvdNew.map((x) => ({ id: x.id, nvd: x.n, exploited: false, epss: epss[x.id], date: (x.n.published ?? '').slice(0, 10), rel: relevance(`${x.n.vendor} ${x.n.product} ${x.n.description}`) })),
  ].sort((a, b) =>
    Number(b.exploited) - Number(a.exploited) || b.rel - a.rel || (b.epss ?? 0) - (a.epss ?? 0) || b.date.localeCompare(a.date));
  const picked = ranked.slice(0, args.max);
  const skipped = ranked.slice(args.max);

  // 4. Enrich and write
  const written = [];
  for (const p of picked) {
    let n = p.nvd;
    if (!n) n = await nvdLookup(p.id).catch((e) => (console.warn(`NVD lookup ${p.id}: ${e.message}`), null));
    const kevUrls = p.kev ? (p.kev.notes ?? '').split(/\s*;\s*/).filter((u) => /^https:\/\//.test(u) && !/cisa\.gov|nvd\.nist\.gov/.test(u)) : [];
    const c = {
      id: p.id,
      kev: p.kev,
      exploited: p.exploited,
      epss: p.epss,
      vendor: clean(p.kev?.vendorProject || n?.vendor),
      product: clean(p.kev?.product || n?.product),
      description: n?.description ?? '',
      cvss: n?.cvss,
      vector: n?.vector,
      cwes: [...new Set([...(p.kev?.cwes ?? []), ...(n?.cwes ?? [])])],
      vendorUrls: [...new Set([...kevUrls, ...(n?.refs ?? [])])].slice(0, 3),
    };
    c.category = categorize(`${c.vendor} ${c.product} ${p.kev?.vulnerabilityName ?? ''}`);
    const { en, sl, enTitle } = draft(c);
    const file = `${p.id.toLowerCase()}.md`;
    if (!args.dryRun) {
      await mkdir(join(CONTENT, 'en'), { recursive: true });
      await mkdir(join(CONTENT, 'sl'), { recursive: true });
      await writeFile(join(CONTENT, 'en', file), en);
      await writeFile(join(CONTENT, 'sl', file), sl);
    }
    seen.add(p.id);
    written.push({ ...c, file, enTitle });
    console.log(`  ${p.exploited ? 'KEV' : 'NVD'} ${p.id} ${enTitle}`);
  }

  if (!args.dryRun && written.length) {
    const next = { lastChecked: today, seen: [...seen].slice(-1000) };
    await writeFile(STATE, JSON.stringify(next, null, 2) + '\n');
  }

  if (args.prBody) {
    const rows = written.map((w) =>
      `| ${w.exploited ? '🔴 KEV' : 'NVD'} | [${w.id}](https://nvd.nist.gov/vuln/detail/${w.id}) | ${w.enTitle.replace(/\|/g, '\\|')} | ${w.cvss?.toFixed(1) ?? '–'} | ${w.epss !== undefined ? (w.epss * 100).toFixed(1) + ' %' : '–'} | \`${w.file}\` |`);
    const body = [
      `New vulnerability advisory drafts since ${since}. **Merging this pull request publishes them** on www.netix.si.`,
      '',
      '| Source | CVE | Title | CVSS | EPSS | File |',
      '|---|---|---|---|---|---|',
      ...rows,
      '',
      skipped.length ? `Not drafted (over the daily limit of ${args.max}): ${skipped.map((s) => s.id).join(', ')}. They come back tomorrow if still new.\n` : '',
      '### Before you merge',
      '- [ ] Read each English draft in `src/content/advisories/en/` and fix anything wrong.',
      '- [ ] Translate the original description in each Slovenian draft (`src/content/advisories/sl/`, marked PREVEDI).',
      '- [ ] Optional: add your own take in `netixView:`; it shows as the “NETIX view” box.',
      '- [ ] Delete any draft you do not want to publish (delete both the `en` and `sl` file).',
      '',
      'Deleted drafts do not come back: the CVE is remembered in `src/data/advisories-state.json`.',
    ].join('\n');
    await writeFile(args.prBody, body);
  }

  if (process.env.GITHUB_OUTPUT) await writeFile(process.env.GITHUB_OUTPUT, `count=${written.length}\n`, { flag: 'a' });
  console.log(`Wrote ${written.length} advisories${args.dryRun ? ' (dry run, nothing saved)' : ''}.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
