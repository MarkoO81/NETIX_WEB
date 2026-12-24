/**
 * Cloudflare Worker for www.netix.si.
 *
 * Every page is a static file served from ./dist (see wrangler.jsonc). This
 * code runs only for /api/*, which today is just the contact form:
 * POST /api/contact sends the message by e-mail through Resend.
 *
 * Set in Cloudflare → Workers & Pages → netix-web → Settings → Variables and secrets:
 *   RESEND_API_KEY   secret, from resend.com (after verifying netix.si there)
 *   CONTACT_TO       where messages go, e.g. info@netix.si
 *   CONTACT_FROM     sender on a verified domain, e.g. "NETIX web <web@netix.si>"
 * Without them the form tells the visitor to e-mail info@netix.si directly.
 */
const PAGES = {
  en: { ok: '/contact/thanks/', form: '/contact/' },
  sl: { ok: '/sl/kontakt/hvala/', form: '/sl/kontakt/' },
};

const field = (form, name, max) => String(form.get(name) ?? '').trim().slice(0, max);

async function contact(request, env) {
  const url = new URL(request.url);
  const origin = request.headers.get('origin');
  if (origin && origin !== url.origin) return new Response('Forbidden', { status: 403 });

  let form;
  try {
    form = await request.formData();
  } catch {
    return new Response('Bad request', { status: 400 });
  }
  const lang = field(form, 'lang', 2) === 'sl' ? 'sl' : 'en';
  const pages = PAGES[lang];
  const go = (path) => Response.redirect(new URL(path, url.origin).href, 303);

  // Bots fill the hidden "website" field; pretend success.
  if (field(form, 'website', 200)) return go(pages.ok);

  const name = field(form, 'name', 120);
  const email = field(form, 'email', 200);
  const company = field(form, 'company', 200);
  const topic = field(form, 'topic', 60);
  const message = field(form, 'message', 5000);
  if (!name || !message || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return go(`${pages.form}?error=invalid#form`);

  if (!env.RESEND_API_KEY || !env.CONTACT_TO || !env.CONTACT_FROM) return go(`${pages.form}?error=unavailable#form`);

  const text = [
    `Name: ${name}`,
    `E-mail: ${email}`,
    `Company: ${company || '-'}`,
    `Page: ${topic || 'general'} (${lang})`,
    '',
    message,
  ].join('\n');

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM,
      to: [env.CONTACT_TO],
      reply_to: email,
      subject: `netix.si enquiry from ${name}${company ? ` (${company})` : ''}`,
      text,
    }),
  });
  if (!res.ok) return go(`${pages.form}?error=unavailable#form`);
  return go(pages.ok);
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/contact' || pathname === '/api/contact/') {
      if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
      return contact(request, env);
    }
    if (pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    return env.ASSETS.fetch(request);
  },
};
