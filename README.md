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
| `wrangler.jsonc`, `worker/index.js` | Cloudflare Workers settings, and the small Worker behind the contact form (`/api/contact`). |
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

## Deploy on Cloudflare Workers

The site runs as a Cloudflare Worker with static assets; all settings are in `wrangler.jsonc`.

- **Connected to GitHub (Workers Builds):** Workers & Pages → `netix-web` → Settings → Build. Build command `npm run build`, deploy command `npx wrangler deploy`, branch `main`.
- **By hand:** `npm run build && npx wrangler deploy`.

The test address `https://netix-web.<account>.workers.dev` is kept out of search engines. When ready, add `www.netix.si` under the Worker's **Settings → Domains & Routes**.

### Contact form

In the Worker → **Settings → Variables and secrets**, add:

- `RESEND_API_KEY` (secret) from [resend.com](https://resend.com), after verifying `netix.si` there
- `CONTACT_TO` = `info@netix.si`
- `CONTACT_FROM` = `NETIX web <web@netix.si>`

Until these are set, the form tells visitors to e-mail info@netix.si directly.

### GitHub settings for the advisory workflow

- **Settings → Actions → General → Workflow permissions**: tick *Allow GitHub Actions to create and approve pull requests*.
- Optional: add an `NVD_API_KEY` repository secret ([free key](https://nvd.nist.gov/developers/request-an-api-key)) so the NVD lookups run faster.
