# netix.si

The NETIX website: static pages built with [Astro](https://astro.build), in English (`/`) and Slovenian (`/sl/`), hosted on Cloudflare Pages.

## What's where

| Path | What it is |
|---|---|
| `src/data/site.ts` | Company facts: address, registration number, founder, partners. **Placeholders are in `[square brackets]`**, and show highlighted in yellow on the site until filled in. |
| `src/data/services.ts` | The five service pages, both languages. |
| `src/views/` | Page layouts shared by both languages. `src/pages/` only maps URLs to them. |
| `src/content/advisories/{en,sl}/` | Vulnerability advisories, one Markdown file per CVE per language. |
| `scripts/fetch-advisories.mjs` | Drafts advisories from CISA KEV, NVD and FIRST EPSS. |
| `.github/workflows/advisories.yml` | Runs the script every morning and opens a pull request with the drafts. |
| `functions/api/contact.js` | Cloudflare Pages Function behind the contact form. |
| `public/_headers` | Security headers (CSP, HSTS and the rest). |
| `public/.well-known/security.txt` | Where to report a vulnerability in NETIX's own systems. |

## Run it locally

```sh
npm ci
npm run dev        # http://localhost:4321
npm run build      # output in dist/
```

Node 22.23.4 or newer (see `.node-version`).

## How advisories get published

1. Every day at 06:00 UTC the **Daily advisory drafts** workflow fetches new entries from the CISA Known Exploited Vulnerabilities catalog, plus critical (CVSS ≥ 9.0) CVEs from NVD for vendors on the watch list in the script.
2. It ranks them (exploited first, then relevance to network and infrastructure, then EPSS), writes up to 8 drafts in English and Slovenian, and opens or updates one pull request: **Advisory drafts for review**.
3. Review the drafts in the pull request: fix wording, translate the description in the Slovenian file, add your own take in `netixView:`, or delete drafts you don't want.
4. **Merge = publish.** Cloudflare rebuilds the site in about a minute; the RSS feeds and sitemap update with it.

Run it on demand from **Actions → Daily advisory drafts → Run workflow** (optionally with a start date).

## Deploy on Cloudflare Pages (one-time)

1. Cloudflare dashboard → **Workers & Pages → Create → Pages → Connect to Git**, pick `markoo81/netix_web`.
2. Build settings: framework preset **Astro**, build command `npm run build`, output directory `dist`. Production branch: `main`.
3. Deploy. The site appears at `https://<project>.pages.dev` (preview addresses are kept out of search engines).
4. Later, when you're ready to switch: **Custom domains → Set up a domain → `www.netix.si`** (and `netix.si`, redirected to www).
5. Optional: **Web Analytics** for the project (cookieless, already allowed by the CSP).

### Contact form

In the Pages project → **Settings → Variables and secrets**, add:

- `RESEND_API_KEY` (secret) from [resend.com](https://resend.com), after verifying `netix.si` there
- `CONTACT_TO` = `info@netix.si`
- `CONTACT_FROM` = `NETIX web <web@netix.si>`

Until these are set, the form tells visitors to e-mail info@netix.si directly.

### GitHub settings for the advisory workflow

- **Settings → Actions → General → Workflow permissions**: tick *Allow GitHub Actions to create and approve pull requests*.
- Optional: add an `NVD_API_KEY` repository secret ([free key](https://nvd.nist.gov/developers/request-an-api-key)) so the NVD lookups run faster.
