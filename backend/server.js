// FIRST, before express: server error reporting to Sentry, off unless
// SENTRY_DSN is set. See backend/instrument.js and backend/sentry-scrub.js.
const { reportServerError } = require('./instrument');
const express = require('express');
const path = require('path');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const compression = require('compression');
const crypto = require('crypto');
const expressRateLimit = require('express-rate-limit');
/* EVERY LIMITER COUNTS AN IPv6 CLIENT BY ITS /64, added 2026-11-12. Version 7
   of express-rate-limit keys on the full address, and one subscriber is given
   at least a /64 (2^64 addresses), so stepping through them bought a fresh
   budget on every limiter here: sign up, login, codes, all of it. A /64 is
   what one phone or one home network gets, so this counts IPv6 the way IPv4
   already counts behind a router. Every limiter is built through this. */
const rateLimit = (opts) => expressRateLimit({ keyGenerator: rateLimitKey, ...opts });

/* IPv4, and IPv4 written inside IPv6 (::ffff:1.2.3.4), stay the address
   itself. Anything it cannot read falls back to the address too: a key
   function that threw would refuse every request it guards, sign in included. */
/* WHICH ADDRESS IS THE CLIENT, measured 2026-12-07 with /api/admin/proxy-probe
   on the live service: Railway puts TWO public hops in X-Forwarded-For, and
   req.ip under `trust proxy` 1 (the last one) did NOT equal X-Real-IP. So it
   was most likely a Railway edge address, every limiter counted everybody
   behind that edge as one caller, and ten wrong passwords from anyone could
   lock sign in for all of them. X-Real-IP is the client by Railway's own
   account, and Railway overwrites any value a caller sends (the probe's
   spoofed 203.0.113.7 never arrived), so keying on it cannot be worse than
   req.ip was. The probe's realIpIndexInXff confirms it. Anything that is not an address falls back to
   req.ip, which is all a local or CI server has. Holds only behind Railway's
   edge; the probe re-checks it. */
function rateLimitKey(req) {
  const real = String((req && req.headers && req.headers['x-real-ip']) || '').trim();
  const ip = /^[0-9a-f.:]{2,45}$/i.test(real) && /[.:]/.test(real)
    ? real
    : String((req && req.ip) || '');
  try {
    if (/^::ffff:\d+\.\d+\.\d+\.\d+$/i.test(ip)) return ip.slice(7);
    if (!ip.includes(':')) return ip;
    const halves = ip.split('%')[0].split('::');
    if (halves.length > 2) return ip;
    const left = halves[0] ? halves[0].split(':') : [];
    const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
    const groups = halves.length === 2
      ? [...left, ...Array(Math.max(0, 8 - left.length - right.length)).fill('0'), ...right]
      : left;
    const head = groups.slice(0, 4);
    if (head.length < 4 || !head.every((g) => /^[0-9a-f]{1,4}$/i.test(g))) return ip;
    return `${head.map((g) => parseInt(g, 16).toString(16)).join(':')}::/64`;
  } catch {
    return ip;
  }
}
const { OAuth2Client } = require('google-auth-library');

const app = express();
app.set('trust proxy', 1);
// Measured 2026-12-27: the landing page 61 KB to 15, a list of 40 subscriptions
// 13 KB to under 1. Anything under a kilobyte goes out as it is.
app.use(compression());
const PORT = process.env.PORT || 3000;
/* JWT_SECRET is REQUIRED, with no fallback and no reference to NODE_ENV.
 *
 * It used to default to a hardcoded dev string and only refuse to boot when
 * NODE_ENV === 'production'. That guard could not do its job here, because
 * nothing in this deployment sets NODE_ENV: the Dockerfile did not, and Railway
 * does not set it for a Dockerfile build. So the one configuration the check
 * existed for was the one configuration it never ran in, and an unset
 * JWT_SECRET in Railway would have booted the real service on a signing key
 * that is committed to this repository. Anyone able to read the repo could then
 * mint a token for any user id.
 *
 * A secret in git history cannot be un-published, so the old default is
 * refused BY VALUE as well. Removing the fallback alone would leave a
 * deployment that had copied that string into its environment running on a key
 * everybody can read, and it would look configured.
 *
 * No NODE_ENV condition at all, deliberately. An environment variable is a
 * statement about which log level you want, not about whether auth tokens need
 * to be forgeable. The Dockerfile now also sets NODE_ENV=production, but that
 * is defence in depth for the libraries that read it, never what makes this
 * check fire. */
const LEAKED_DEV_SECRET = 'subtrimmer-dev-secret-change-in-production';
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.trim().length === 0) {
  console.error('FATAL: JWT_SECRET is not set. Refusing to start: without it there is no safe key to sign auth tokens with, and a default would be one anybody could read in the source.');
  process.exit(1);
}
if (JWT_SECRET === LEAKED_DEV_SECRET) {
  console.error('FATAL: JWT_SECRET is set to the old hardcoded development value, which is published in this repository. Refusing to start. Generate a new one, for example `node -e "console.log(require(\'crypto\').randomBytes(48).toString(\'base64url\'))"`.');
  process.exit(1);
}
/* A warning rather than a refusal, and the asymmetry is on purpose. Absent and
   publicly-known are binary facts about a key being unsafe. "Shorter than I
   would like" is a judgement, and a boot-time refusal on a threshold picked
   here would take a working service down over one. */
if (JWT_SECRET.length < 32) {
  console.warn(`WARNING: JWT_SECRET is only ${JWT_SECRET.length} characters. 32 or more is recommended; 48 random bytes base64url encoded is a good default.`);
}

console.log('DATABASE_URL set:', !!process.env.DATABASE_URL);
if (!process.env.DATABASE_URL) {
  console.error('FATAL: DATABASE_URL environment variable is not set. Set it to your PostgreSQL connection string.');
  process.exit(1);
}
if (!process.env.CRON_SECRET) {
  console.warn('WARNING: CRON_SECRET is not set. Email reminder cron endpoint will reject all requests.');
}
if (!process.env.REVENUECAT_WEBHOOK_SECRET) {
  console.warn('WARNING: REVENUECAT_WEBHOOK_SECRET is not set. The RevenueCat webhook endpoint will reject all requests.');
}
if (!process.env.REVENUECAT_SECRET_API_KEY) {
  console.warn('WARNING: REVENUECAT_SECRET_API_KEY is not set. /api/auth/verify-premium will REFUSE every request with 503 rather than trust the client, and so will the RevenueCat webhook, so no purchase can be confirmed until this is set.');
}
if (!process.env.GOOGLE_CLIENT_IDS) {
  console.warn('WARNING: GOOGLE_CLIENT_IDS is not set. /api/auth/google will reject all requests until it is set to a comma-separated list of your Android/iOS/Web Google OAuth client IDs.');
}

// CORS is a browser-only mechanism, so the important case here is the one
// with NO Origin header: the React Native app, the cron-job.org pings, the
// RevenueCat webhook, and curl all send none, and every one of them must
// keep working. Those pass through untouched. Browsers get an allowlist:
// the marketing site (which is same-origin anyway) and localhost, kept
// because the Expo web build is served from a random localhost port during
// development. Note that CORS is not the security boundary here, the Bearer
// token is; a disallowed origin simply receives no CORS headers rather than
// an error, which is what a browser expects.
const ALLOWED_ORIGINS = [
  'https://subtrimio.com',
  'https://www.subtrimio.com',
  'https://subscription-trimmer-mobile-production.up.railway.app',
];
/* Response headers the browser half of this service was missing entirely. The
 * API is consumed by a native app, which ignores all of these, but the same
 * Express app also serves the landing pages, the legal documents and
 * /delete-account, and those are ordinary web pages.
 *
 * HSTS only on a request that already arrived over TLS, which is what
 * `req.secure` reports now that trust proxy is set. Sending it over plain HTTP
 * is meaningless, and sending it from a context that might not have TLS is how
 * a domain locks itself out. No `preload`, and no includeSubDomains beyond this
 * host: the apex is forwarded by Squarespace rather than served here, so this
 * service is not in a position to make promises about it.
 *
 * NO CSP HERE, deliberately, and not from caution alone: the landing page
 * carries four inline <script> blocks and two inline <style> blocks and loads
 * the PostHog snippet from eu-assets.i.posthog.com, sending to eu.i.posthog.com.
 * A useful policy means nonces, which means tools/build-landing.py emitting them
 * and the pages being served through a template rather than as static files. A
 * policy loose enough to avoid that work ('unsafe-inline') would buy almost
 * nothing. Worth doing as its own change, with the page tested; not worth
 * breaking analytics or the signup form to look thorough. */
/* Express announces itself in an X-Powered-By header on every response, which
   tells a scanner which framework's advisories to try first (audit 2026-12-15). */
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (req.secure) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000');
  }
  next();
});

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
    if (/^http:\/\/localhost(:\d+)?$/.test(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials: false,
}));

// Marketing landing page, served at the domain root so ads and links have a
// real destination. Static file, same-origin with the API, so its account
// form can call /api/auth/register and /api/auth/login directly.
// Two pages, one per language, paired by hreflang in their heads. A separate
// URL rather than a client-side toggle: a toggle would leave Google with a
// single page and the German copy effectively unindexed, which is most of the
// reason for translating it. Both are generated by tools/build-landing.py.
app.get('/de', (req, res) => {
  res.sendFile(path.join(__dirname, 'landing-de.html'));
});
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'landing.html'));
});

// Public cancellation guides, generated by tools/build-guides.mjs from the same
// lib/cancellation-guides.ts the app reads. The manifest is the allowlist: a
// slug not in it falls through to the 404, so no request can name another file.
// Read once at boot; a missing or broken manifest means no guide routes rather
// than a crash, since the landing page and the API must never depend on it.
const GUIDE_SLUGS = (() => {
  try {
    const m = JSON.parse(require('fs').readFileSync(path.join(__dirname, 'guides', 'manifest.json'), 'utf8'));
    return m.guides.map((g) => ({ slug: g.slug, lastmod: g.lastmod })).filter((g) => /^[a-z0-9-]+$/.test(g.slug));
  } catch (e) {
    console.warn('Cancellation guides not served:', e.message);
    return [];
  }
})();
const GUIDE_SET = new Set(GUIDE_SLUGS.map((g) => g.slug));
function sendGuide(lang, file, res) {
  res.set('Cache-Control', 'public, max-age=3600');
  res.sendFile(path.join(__dirname, 'guides', lang, file));
}
app.get('/cancel', (req, res, next) => (GUIDE_SET.size ? sendGuide('en', 'index.html', res) : next()));
app.get('/de/kuendigen', (req, res, next) => (GUIDE_SET.size ? sendGuide('de', 'index.html', res) : next()));
app.get('/cancel/:slug', (req, res, next) => (GUIDE_SET.has(req.params.slug) ? sendGuide('en', `${req.params.slug}.html`, res) : next()));
app.get('/de/kuendigen/:slug', (req, res, next) => (GUIDE_SET.has(req.params.slug) ? sendGuide('de', `${req.params.slug}.html`, res) : next()));

// The comparison pages, generated by tools/build-guides.mjs from
// tools/site-articles.mjs. One fixed route per page from the manifest, no
// parameter in it, so no request can name a file. As with the guides, a missing
// manifest means no pages rather than a crash.
const ARTICLES = (() => {
  try {
    const m = JSON.parse(require('fs').readFileSync(path.join(__dirname, 'articles', 'manifest.json'), 'utf8'));
    return m.articles.filter((a) => /^[a-z0-9-]+$/.test(a.file) && /^\/[a-z0-9/-]+$/.test(a.path.en) && /^\/de\/[a-z0-9-]+$/.test(a.path.de));
  } catch (e) {
    console.warn('Articles not served:', e.message);
    return [];
  }
})();
for (const a of ARTICLES) {
  for (const lang of ['en', 'de']) {
    app.get(a.path[lang], (req, res) => {
      res.set('Cache-Control', 'public, max-age=3600');
      res.sendFile(path.join(__dirname, 'articles', lang, `${a.file}.html`));
    });
  }
}

// The logo as vector. The design handoff inlined a 1.5MB PNG of this five
// times; one cached file is a kilobyte and stays sharp at any size.
app.get('/mark.svg', (req, res) => {
  res.set('Cache-Control', 'public, max-age=604800');
  res.type('image/svg+xml').sendFile(path.join(__dirname, 'mark.svg'));
});

// The site's typeface, Montserrat, the same family the app ships, as Latin
// woff2 subsets, rebuilt as backend/fonts/README.md says. Served from here
// rather than Google Fonts: embedding those sends every visitor's IP to Google,
// which a German court ruled unlawful without consent in 2022. The pattern is
// an allowlist, so no request can name any other file in this directory.
app.get('/fonts/:file', (req, res, next) => {
  if (!/^Montserrat-(Regular|SemiBold|Bold|ExtraBold)\.woff2$/.test(req.params.file)) return next();
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.type('font/woff2').sendFile(path.join(__dirname, 'fonts', req.params.file));
});

// Landing page assets and search-engine plumbing for subtrimio.com.
app.get('/og.png', (req, res) => {
  res.set('Cache-Control', 'public, max-age=86400');
  res.sendFile(path.join(__dirname, 'og.png'));
});
// The German page points at its own card. Same layout, German headline, so a
// link shared from /de does not preview in English.
app.get('/og-de.png', (req, res) => {
  res.set('Cache-Control', 'public, max-age=86400');
  res.sendFile(path.join(__dirname, 'og-de.png'));
});
app.get('/icon.png', (req, res) => {
  res.set('Cache-Control', 'public, max-age=604800');
  res.sendFile(path.join(__dirname, 'icon.png'));
});

// Real screenshots of the app for the landing page (tools/build-landing.py,
// pass 20, 2026-12-16): the site shows the app as it is, never a drawn one.
// An allowlist like the fonts, so no request can name any other file.
app.get('/site/:file', (req, res, next) => {
  if (!/^app-(dashboard|stats)-(en|de)\.webp$/.test(req.params.file)) return next();
  res.set('Cache-Control', 'public, max-age=604800');
  res.type('image/webp').sendFile(path.join(__dirname, 'site', req.params.file));
});

/* ── Unsubscribe ────────────────────────────────────────────────────────────
   Two routes for one action. GET is the link a person clicks in the footer.
   POST is RFC 8058 one-click, which is what Gmail and Yahoo call when the
   reader presses their own unsubscribe button, and it must act without any
   confirmation step or it does not count.

   No auth: the signature in the URL IS the authorisation, which is the point.
   Somebody who wants to stop receiving email should never be asked to log in
   first, and an unsubscribe that needs a password is an unsubscribe that does
   not work. */
function unsubscribePage(title, body, lang = 'en', extra = '') {
  return `<!doctype html><html lang="${lang === 'de' ? 'de' : 'en'}"><head><meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${title} · Trimio</title></head>
    <body style="margin:0;font-family:system-ui,-apple-system,sans-serif;background:#F3F5F6;color:#142B3A">
      <div style="max-width:440px;margin:12vh auto;padding:40px 32px;background:#FFFFFF;border:1px solid #E2E6E9;border-radius:12px;text-align:center">
        <h1 style="font-size:22px;margin:0 0 12px">${title}</h1>
        <p style="color:#52616B;font-size:15px;line-height:1.6;margin:0">${body}</p>
        ${extra}
        <p style="margin-top:28px"><a href="${PUBLIC_URL}" style="color:#1F7A62;font-size:14px">www.subtrimio.com</a></p>
      </div></body></html>`;
}

/* Reads the user id out of the link and checks its HMAC, and CHANGES NOTHING.
   Split out of applyUnsubscribe because opening the link must not act: mail
   security scanners open every link in an email to check it, so a GET that
   unsubscribed would switch reminders off before the reader ever saw them.
   Returns the user id for a good link, null otherwise. */
function verifyUnsubscribe(req) {
  const id = parseInt(req.query.u ?? req.body?.u, 10);
  const token = req.query.t ?? req.body?.t;
  if (!id || !token) return null;
  const expected = unsubscribeToken(id);
  // Constant time, so the endpoint cannot be used as an oracle to guess a
  // token one character at a time.
  const a = Buffer.from(String(token));
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return id;
}

async function applyUnsubscribe(req) {
  const id = verifyUnsubscribe(req);
  if (!id) return false;
  await pool.query('UPDATE users SET email_opt_out = TRUE WHERE id = $1', [id]);
  await pool.query(
    'UPDATE notification_preferences SET email_reminders = FALSE WHERE user_id = $1',
    [id]
  );
  return true;
}

/* The page answers in the language of the BROWSER the link was opened in,
   via Accept-Language, rather than reading users.language. That works the same
   for a link that failed verification, where the user id in the URL cannot be
   trusted, and a German reader of a German email opens it in a German browser. */
const UNSUBSCRIBE_PAGE = {
  en: {
    okTitle: 'You are unsubscribed',
    okBody: 'You will not receive any more emails from Trimio. Push notifications and the app itself are unaffected, and you can turn email reminders back on any time in Account Settings.',
    badTitle: 'That link did not work',
    badBody: 'It may have been altered or truncated by your email client. You can turn email reminders off directly in the app under Account Settings.',
    confirmTitle: 'Unsubscribe from Trimio emails?',
    confirmBody: 'Renewal reminders and other emails from Trimio will stop. Push notifications and the app itself are not affected.',
    confirmButton: 'Unsubscribe',
  },
  de: {
    okTitle: 'Du bist abgemeldet',
    okBody: 'Du bekommst keine E-Mails mehr von Trimio. Push-Benachrichtigungen und die App selbst sind davon nicht betroffen, und du kannst E-Mail-Erinnerungen jederzeit in den Kontoeinstellungen wieder einschalten.',
    badTitle: 'Der Link hat nicht funktioniert',
    badBody: 'Dein E-Mail-Programm hat ihn vielleicht verändert oder gekürzt. Du kannst E-Mail-Erinnerungen auch direkt in der App unter Kontoeinstellungen ausschalten.',
    confirmTitle: 'Von Trimio-E-Mails abmelden?',
    confirmBody: 'Erinnerungen an anstehende Verlängerungen und andere E-Mails von Trimio kommen dann nicht mehr. Push-Benachrichtigungen und die App selbst sind davon nicht betroffen.',
    confirmButton: 'Abmelden',
  },
};

/* OPENING THE LINK ONLY ASKS. Mail security scanners open the links in an
   email to check them, so a GET that acted unsubscribed people from the
   reminders they pay for without them ever clicking. The page carries a
   button that posts the same link back; the POST below is what acts. */
app.get('/unsubscribe', async (req, res) => {
  try {
    const id = verifyUnsubscribe(req);
    const lang = languageOf(req);
    const c = UNSUBSCRIBE_PAGE[lang];
    if (!id) return res.status(400).type('html').send(unsubscribePage(c.badTitle, c.badBody, lang));
    const form = `<form method="post" action="/unsubscribe" style="margin-top:24px">
          <input type="hidden" name="u" value="${id}" />
          <input type="hidden" name="t" value="${escapeHtml(String(req.query.t))}" />
          <input type="hidden" name="confirm" value="1" />
          <button type="submit" style="font:inherit;font-weight:600;font-size:15px;color:#fff;background:#142B3A;border:0;border-radius:8px;padding:12px 28px;min-height:48px;cursor:pointer">${c.confirmButton}</button>
        </form>`;
    res.type('html').send(unsubscribePage(c.confirmTitle, c.confirmBody, lang, form));
  } catch (err) {
    handleError(err, res);
  }
});

/* Two callers. A mail provider's RFC 8058 one-click POST, which must act with
   no confirmation and wants a bare 2xx; and the button on the page above,
   which sends confirm=1 and gets the page that says it worked. */
app.post('/unsubscribe', express.urlencoded({ extended: false }), async (req, res) => {
  try {
    const ok = await applyUnsubscribe(req);
    if (req.body?.confirm === '1') {
      const lang = languageOf(req);
      const c = UNSUBSCRIBE_PAGE[lang];
      return res.status(ok ? 200 : 400).type('html').send(
        ok ? unsubscribePage(c.okTitle, c.okBody, lang) : unsubscribePage(c.badTitle, c.badBody, lang)
      );
    }
    // One-click senders want a 2xx and nothing else; a body or a redirect here
    // gets read as a failure by some providers.
    res.sendStatus(ok ? 200 : 400);
  } catch (err) {
    handleError(err, res);
  }
});

/* ── Account deletion, from a browser ───────────────────────────────────────
   Google Play requires a deletion route reachable WITHOUT installing the app,
   declared in the Data Safety form, on top of the in-app one that already
   exists in Account Settings. This page is that route. It deliberately does
   not delete anything by itself: deletion needs the account password or a
   fresh Google sign in, neither of which belongs in a URL, so it explains the
   in-app path and gives an email address for anyone who cannot reach it. */
/* NOT FROM_EMAIL. That is the SENDING address, `noreply@` by convention and
   `noreply@subtrimio.com` by default (it was `noreply@trimio.app`, a domain
   this project does not even own, until 2026-12-07).
   Telling somebody to email a no-reply address, on the one page whose entire
   job is to give them a way to reach us, would have published a dead end to
   Google. The support address is the one the legal documents already use in
   23 places. */
const SUPPORT_EMAIL = 'Trimio@subtrimio.com';

const DELETE_PAGE = {
  en: {
    title: 'Delete your Trimio account',
    body: `In the app, open <strong>Profile &rarr; Account Settings</strong>, scroll to the bottom and tap
     <strong>Delete My Account</strong>. You will be asked for your password, or to confirm with Google
     if you signed in that way.<br /><br />
     This permanently removes your account, every subscription you tracked, your settings and your
     notification history. It cannot be undone.<br /><br />
     If you pay for Premium, deleting your account does not cancel it: cancel it first in the
     Google Play Store, under Subscriptions, or Google keeps charging you.<br /><br />
     If you no longer have the app installed, email
     <a href="mailto:${SUPPORT_EMAIL}" style="color:#1F7A62">${SUPPORT_EMAIL}</a> from the address on
     the account and it will be deleted for you.`,
  },
  de: {
    title: 'Trimio Konto löschen',
    body: `Öffne in der App <strong>Profil &rarr; Kontoeinstellungen</strong>, scrolle nach unten und
     tippe auf <strong>Mein Konto löschen</strong>. Du wirst nach deinem Passwort gefragt, oder nach
     einer Bestätigung mit Google, falls du dich so angemeldet hast.<br /><br />
     Damit werden dein Konto, alle erfassten Abos, deine Einstellungen und dein
     Benachrichtigungsverlauf dauerhaft gelöscht. Das lässt sich nicht rückgängig machen.<br /><br />
     Wenn du für Premium zahlst, wird es durch das Löschen nicht gekündigt: Kündige es zuerst im
     Google Play Store unter Abos, sonst bucht Google weiter ab.<br /><br />
     Wenn du die App nicht mehr installiert hast, schreib von der Adresse des Kontos an
     <a href="mailto:${SUPPORT_EMAIL}" style="color:#1F7A62">${SUPPORT_EMAIL}</a>, dann löschen wir
     es für dich.`,
  },
};

app.get('/delete-account', (req, res) => {
  /* Play only needs one URL, but somebody asking to delete their account should
     not have to read a second language to do it. Accept-Language is the only
     signal a server-rendered page has, and only the FIRST tag counts: browsers
     send the preferred language first, so matching `de` anywhere would serve
     German to "en-GB,de;q=0.7", who plainly asked for English. */
  const wantsGerman = /^\s*de\b/i.test(req.headers['accept-language'] || '');
  const copy = wantsGerman ? DELETE_PAGE.de : DELETE_PAGE.en;
  res.type('html').send(unsubscribePage(copy.title, copy.body));
});
// Every URL advertised here uses the www host. The bare domain 301s to www at
// the DNS level, so listing bare URLs meant publishing redirects as the
// preferred address and splitting ranking signals across two hosts.
const SITE = 'https://www.subtrimio.com';
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE}/sitemap.xml\n`);
});
// Plain facts for AI assistants, written by tools/build-landing.py.
app.get('/llms.txt', (req, res) => {
  res.set('Cache-Control', 'public, max-age=3600');
  res.type('text/plain').sendFile(path.join(__dirname, 'llms.txt'));
});
// Each guide and article in both languages, paired as alternates like the pages above.
function guideSitemapEntries() {
  const pair = (en, de) => `<xhtml:link rel="alternate" hreflang="en" href="${SITE}${en}"/>`
    + `<xhtml:link rel="alternate" hreflang="de" href="${SITE}${de}"/>`
    + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${en}"/>`;
  const url = (loc, alts, lastmod) => `<url><loc>${SITE}${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}${alts}</url>\n`;
  let out = GUIDE_SET.size ? url('/cancel', pair('/cancel', '/de/kuendigen')) + url('/de/kuendigen', pair('/cancel', '/de/kuendigen')) : '';
  for (const g of GUIDE_SLUGS) {
    const alts = pair(`/cancel/${g.slug}`, `/de/kuendigen/${g.slug}`);
    out += url(`/cancel/${g.slug}`, alts, g.lastmod) + url(`/de/kuendigen/${g.slug}`, alts, g.lastmod);
  }
  for (const a of ARTICLES) {
    const alts = pair(a.path.en, a.path.de);
    out += url(a.path.en, alts, a.lastmod) + url(a.path.de, alts, a.lastmod);
  }
  return out;
}
app.get('/sitemap.xml', (req, res) => {
  // The two language versions are declared as alternates of each other, which
  // is what tells Google they are one page in two languages rather than
  // duplicate content competing with itself.
  const alts = `<xhtml:link rel="alternate" hreflang="en" href="${SITE}/"/>`
             + `<xhtml:link rel="alternate" hreflang="de" href="${SITE}/de"/>`
             + `<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>`;
  res.type('application/xml').send(
    '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
    + 'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
    + `<url><loc>${SITE}/</loc>${alts}</url>\n`
    + `<url><loc>${SITE}/de</loc>${alts}</url>\n`
    + `<url><loc>${SITE}/privacy-policy</loc>`
    + `<xhtml:link rel="alternate" hreflang="en" href="${SITE}/privacy-policy"/>`
    + `<xhtml:link rel="alternate" hreflang="de" href="${SITE}/de/datenschutz"/>`
    + '</url>\n'
    + `<url><loc>${SITE}/de/datenschutz</loc>`
    + `<xhtml:link rel="alternate" hreflang="en" href="${SITE}/privacy-policy"/>`
    + `<xhtml:link rel="alternate" hreflang="de" href="${SITE}/de/datenschutz"/>`
    + '</url>\n'
    + `<url><loc>${SITE}/terms</loc>`
    + `<xhtml:link rel="alternate" hreflang="en" href="${SITE}/terms"/>`
    + `<xhtml:link rel="alternate" hreflang="de" href="${SITE}/de/nutzungsbedingungen"/>`
    + '</url>\n'
    + `<url><loc>${SITE}/de/nutzungsbedingungen</loc>`
    + `<xhtml:link rel="alternate" hreflang="en" href="${SITE}/terms"/>`
    + `<xhtml:link rel="alternate" hreflang="de" href="${SITE}/de/nutzungsbedingungen"/>`
    + '</url>\n'
    + `<url><loc>${SITE}/legal-notice</loc>`
    + `<xhtml:link rel="alternate" hreflang="en" href="${SITE}/legal-notice"/>`
    + `<xhtml:link rel="alternate" hreflang="de" href="${SITE}/impressum"/>`
    + '</url>\n'
    + `<url><loc>${SITE}/impressum</loc>`
    + `<xhtml:link rel="alternate" hreflang="en" href="${SITE}/legal-notice"/>`
    + `<xhtml:link rel="alternate" hreflang="de" href="${SITE}/impressum"/>`
    + '</url>\n'
    + guideSitemapEntries()
    + '</urlset>\n');
});

// Plain server-rendered HTML so Play Console's "must link directly to the
// policy text, no extra navigation" check passes — the in-app screen at
// app/privacy-policy.tsx is the source of truth; keep this in sync with it.
// Server-rendered like the privacy policy so it can be linked directly from
// the site, the signup consent, and Play Console. Written to describe what
// Trimio actually does: no bank connection, manual entry, Google as the
// seller of record. Section 10 is the important one for this product, since
// the whole promise is a reminder arriving in time.
const TERMS_SECTIONS = [
  { title: "1. Who We Are", body: "Trimio is operated by Ismael Naranjo, based in Vienna, Austria. You can reach us at Trimio@subtrimio.com. These Terms of Service govern your use of the Trimio mobile application, the Trimio website, and related services (the \"Service\")." },
  { title: "2. Acceptance", body: "By downloading the app, creating an account, or otherwise using the Service, you agree to these Terms. If you do not agree, please do not use the Service. Your use is also governed by our Privacy Policy, which explains how your information is handled." },
  { title: "3. Eligibility", body: "You must be at least 16 years old to create a Trimio account." },
  { title: "4. What Trimio Does and Does Not Do", body: "Trimio helps you keep track of subscriptions you tell it about, and reminds you before a renewal date you have entered. Trimio does not connect to your bank, does not read your transactions, does not hold or move money, and cannot cancel a subscription on your behalf. Every subscription in Trimio is one you added yourself, and every renewal date is one you provided or confirmed." },
  { title: "5. Your Account", body: "You must provide a valid email address to create an account. You are responsible for keeping your password confidential and for activity that happens under your account. Please tell us promptly at Trimio@subtrimio.com if you believe your account has been used without your permission." },
  { title: "6. Your Content", body: "The subscription details you enter remain yours. You grant us only the permission needed to store that information and show it back to you, and to operate features you have enabled, such as reminders. We do not sell your content and we do not use it for advertising." },
  { title: "7. Free and Premium Plans", body: "Trimio is free to use for up to five subscriptions. Premium removes that limit and unlocks additional features, described in the app at the point of purchase. Premium is offered as a monthly or yearly auto renewing subscription, or as a lifetime one time purchase. The lifetime option does not renew and is charged once." },
  { title: "8. Payments, Renewals and Refunds", body: "Premium is sold through Google Play Billing, and Google, not Trimio, is the seller of record. Prices are shown in the app before you confirm. A monthly or yearly plan renews automatically at the listed price unless you cancel at least 24 hours before the renewal date, and you manage or cancel it in your Google Play account rather than in Trimio. Refund requests are handled by Google under Google Play policies. We never see or store your card details." },
  { title: "9. Right of Withdrawal", body: "If you are a consumer in the European Union you normally have fourteen days to withdraw from a distance contract. Because Premium is delivered immediately on purchase, that right may end once delivery begins and you have acknowledged it, in line with Section 18 of the Austrian Fern und Auswaertsgeschaefte Gesetz. As Google is the seller of record, exercise any withdrawal or refund right through Google Play. Nothing here removes rights you have by law." },
  { title: "10. Reminders Are Best Effort", body: "Trimio sends reminders on a best effort basis. Delivery depends on things outside our control, including your device settings, notification permissions, battery optimisation, network availability, email filtering, and the accuracy of the dates you entered. A reminder may be delayed or may not arrive. You remain responsible for your own subscriptions, for cancelling anything you no longer want, and for any charge made by a third party. Trimio is a reminder, not a guarantee." },
  { title: "11. Accuracy and Not Financial Advice", body: "Trimio shows totals and dates based on what you entered, so its figures are only as accurate as that information. It does not provide financial, tax, legal, or investment advice, and nothing in the Service is a recommendation to buy, keep, or cancel anything." },
  { title: "12. Acceptable Use", body: "Please do not use the Service to break the law, to infringe anyone's rights, to attempt unauthorised access to our systems or another person's account, to disrupt or overload the Service, to reverse engineer it except where that right cannot lawfully be restricted, or to resell or redistribute it without our permission." },
  { title: "13. Availability and Changes", body: "We aim to keep the Service running and accurate, but it is offered as it is. We may add, change, or remove features, and we may suspend the Service for maintenance. If we plan to discontinue the Service entirely, we will give you reasonable notice so you can export or record your data." },
  { title: "14. Intellectual Property", body: "The Trimio name, logo, design, and software belong to us and are protected by law. These Terms give you a personal, non exclusive, non transferable, revocable licence to use the Service. Names and logos of the subscription services you track belong to their respective owners, and Trimio is not affiliated with or endorsed by them." },
  { title: "15. Suspension and Termination", body: "You may stop using the Service and delete your account at any time from Profile, then Account Settings. Deleting your account permanently removes your data as described in the Privacy Policy. We may suspend or close an account that breaches these Terms, that is used unlawfully, or that puts the Service or other people at risk, and where it is reasonable to do so we will tell you why and give you a chance to put things right." },
  { title: "16. Liability", body: "Nothing in these Terms limits liability that cannot be limited by law, including liability for death or personal injury caused by negligence, for fraud, or under mandatory consumer protection or product liability rules. Subject to that, the Service is provided as it is, we are not liable for indirect or consequential loss, and we are not liable for a subscription charge you incurred because a reminder was late, missing, or based on a date entered incorrectly. Our total liability in any twelve month period is limited to the greater of the amount you paid us in that period or fifty euro." },
  { title: "17. Your Statutory Rights", body: "If you are a consumer, you keep all rights given to you by the mandatory law of your country of residence. Where these Terms conflict with such a right, that right prevails." },
  { title: "18. Changes to These Terms", body: "We may update these Terms as the Service develops or the law changes. If a change is material we will give you reasonable notice in the app or by email before it takes effect. Continuing to use the Service after that point means you accept the updated Terms. If you do not accept them, you may delete your account." },
  { title: "19. Governing Law", body: "These Terms are governed by Austrian law, excluding its conflict of law rules and the UN Convention on Contracts for the International Sale of Goods. If you are a consumer, you may also rely on the mandatory law of your country of residence, and you may bring proceedings in the courts of that country." },
  { title: "20. Contact", body: "Questions about these Terms are welcome at Trimio@subtrimio.com." },
];

const PRIVACY_POLICY_SECTIONS = [
  { title: '1. Who We Are', body: 'Trimio is operated by Ismael Naranjo, based in Vienna, Austria, who acts as the data controller under the General Data Protection Regulation (GDPR). You can reach us at Trimio@subtrimio.com.' },
  { title: '2. Information We Collect', body: "We collect only what's necessary to operate Trimio: account information (email address, the name you give, encrypted password, account creation date, account identifier, and the language you use Trimio in: passwords are hashed using bcrypt and never stored in plain text); if you sign in with Google, the identifier, name and email address Google shares with us; if you invite friends or were invited, your referral code and whose code you used; the subscription data you manually enter (service name, billing amount and currency, billing cycle, renewal date, and category); premium subscription information from RevenueCat (subscription status, purchase and expiration dates, premium entitlement status, and anonymous customer identifiers: we never receive or store your payment card details, as all payments are processed by Google Play Billing); device and diagnostic information (device model, OS version, app version, crash reports, and anonymous performance metrics); and product usage analytics (which in-app actions you take, such as completing onboarding or adding a subscription, linked to an internal account identifier rather than your name or email) to help us maintain and improve the Service. Like any online service, our servers and the services listed in section 5 process your device's IP address to deliver each request and to limit abuse; we do not store it with your account." },
  { title: '3. How We Use Your Information', body: 'We use your information to create and manage your account, authenticate your identity, deliver the core subscription tracking features, verify active Premium subscriptions, send renewal reminder emails and notifications where enabled, send one email if you cancel a Premium subscription (see section 4), improve application performance and stability, detect and prevent fraud or abuse, respond to support requests, and comply with legal obligations. We do not sell your personal information and do not use it for advertising purposes.' },
  { title: '4. Legal Basis for Processing (GDPR)', body: 'Account creation and authentication, storing the subscription data you enter, and verifying Premium subscription status are necessary for the performance of a contract (Art. 6(1)(b) GDPR). Sending renewal reminder emails relies on your consent (Art. 6(1)(a) GDPR), which you may withdraw at any time without affecting the lawfulness of prior processing. Crash reporting, diagnostics, product usage analytics, and fraud prevention rely on our legitimate interest in maintaining and improving a stable and secure service (Art. 6(1)(f) GDPR). Any processing required to comply with legal obligations relies on Art. 6(1)(c) GDPR. If you cancel a Premium subscription, we send you one email a few days later saying your access continues until the end of the period you paid for and how to keep Premium if the cancellation was a mistake; this relies on our legitimate interest in direct marketing to our customers (Art. 6(1)(f) GDPR), and you can object to it at any time (see section 11).' },
  { title: '5. Third-Party Service Providers', body: 'Trimio uses a small number of trusted providers to operate the Service, each bound by appropriate data processing agreements: Railway (cloud hosting infrastructure, United States), RevenueCat (subscription management, United States), Google Play Billing (payment processing, United States), Sentry (crash reporting and diagnostics, United States), Expo (delivery of app updates, United States), PostHog (product usage analytics, European Union), and Brevo/Sendinblue (transactional and reminder emails, European Union). When the app updates its exchange rates, it asks Frankfurter (api.frankfurter.app), a free public exchange rate service, directly: that request carries your device\'s IP address, as every internet request does, and nothing from your account.' },
  { title: '6. International Data Transfers', body: 'Some of our service providers are located in the United States. When your personal data is transferred outside the European Economic Area (EEA), we ensure appropriate safeguards are in place in accordance with GDPR Chapter V. For transfers to US-based providers (Railway, RevenueCat, Google, Sentry, Expo) we rely on Standard Contractual Clauses (SCCs) approved by the European Commission, or an equivalent transfer mechanism where applicable. PostHog and Brevo/Sendinblue process data within the EEA, so no such transfer mechanism is needed for them.' },
  { title: '7. Payments', body: 'All purchases are handled by Google Play Billing, and subscription validation is performed using RevenueCat. Trimio never has access to your credit or debit card details, bank account information, or any other payment credentials.' },
  { title: '8. Data Security', body: 'We implement appropriate technical and organizational safeguards, including HTTPS encrypted communication, secure password hashing (bcrypt), restricted server access, secure cloud infrastructure (Railway), regular software updates, and access controls to protect personal information. No online service can guarantee absolute security. If you become aware of any security concern, contact us immediately at Trimio@subtrimio.com.' },
  { title: '9. Data Retention', body: 'We retain personal information only for as long as necessary to provide the Service, maintain your account, fulfill contractual obligations, comply with applicable laws, resolve disputes, and prevent fraud. When you delete your account, your personal information is permanently deleted within 30 days, unless a longer retention period is required by applicable law.' },
  { title: '10. Account Deletion', body: 'You may permanently delete your account at any time through the Account Settings screen inside the app. If you cannot access your account, contact us at Trimio@subtrimio.com. Once processed, your personal information will be permanently deleted within 30 days unless legal obligations require otherwise.' },
  { title: '11. Your Privacy Rights', body: 'Under the GDPR, you have the right to access a copy of the personal information we hold about you, rectify inaccurate or incomplete information, request erasure of your personal information, restrict how we process your information, object to processing based on legitimate interests, receive your data in a structured, commonly used, machine-readable format (available to all users regardless of subscription tier), and withdraw consent at any time where processing is based on consent. To exercise any of these rights, contact us at Trimio@subtrimio.com. We aim to respond within the timeframe required by applicable law, generally within 30 days. Right to object to direct marketing: you can object at any time, free of charge and without giving a reason, to the email we send after a Premium cancellation, by using the unsubscribe link in it or by writing to us, and we will stop.' },
  { title: '12. Right to Lodge a Complaint', body: 'If you believe we have not handled your personal information in accordance with applicable law, you have the right to lodge a complaint with the competent supervisory authority. For users in Austria, this is the Österreichische Datenschutzbehörde (DSB), Barichgasse 40-42, 1030 Vienna, Austria (www.dsb.gv.at, dsb@dsb.gv.at). We encourage you to contact us first so we can address your concern directly.' },
  { title: '13. Data Sharing', body: 'We do not sell, rent, lease, or trade your personal information. We share information only when necessary to operate the Service through our listed providers, process Premium subscriptions, provide customer support, detect fraud or abuse, comply with legal obligations, or protect the rights, safety, and security of our users or our business.' },
  { title: "14. Children's Privacy", body: 'Trimio is not intended for children under the age of 16. Article 8 of the GDPR lets each member state set its own digital consent age between 13 and 16: Austria sets it at 14, Germany at 16. Trimio applies 16 across every market it serves, which is the stricter of the two and matches the minimum age in our Terms of Service. We do not knowingly collect personal information from children under 16. If we become aware that personal information has been collected from a child under 16, we will promptly delete that information. On Android, where the law requires it, the app asks Google Play for your age range. It stays on your phone and is used only to apply the minimum age: if Google Play reports that you are under 16, Trimio cannot be used on that phone.' },
  { title: '15. Cookies and Analytics', body: 'Trimio does not use advertising cookies or advertising identifiers, and does not sell or share analytics data with advertisers. Crash and performance diagnostics are anonymous. Product usage analytics (via PostHog, hosted in the EU) are linked to an internal account identifier so we can see, for example, where people drop off during onboarding, but never to your name, email, or the specific subscriptions you track, session recording and automatic screen capture are both turned off. The Trimio website at subtrimio.com uses the same EU hosted PostHog to count page views and whether a visit led to an account being created. It sets no cookies and stores nothing on your device, it honours the Do Not Track setting in your browser, and it never sends anything you type into a form.' },
  { title: '16. Business Transfers', body: 'If Trimio is involved in a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction. Any successor will remain bound by the commitments in this Privacy Policy.' },
  { title: '17. Changes to This Privacy Policy', body: 'We may update this Privacy Policy periodically to reflect legal, technical, or operational changes. When significant updates are made, we will revise the "Last Updated" date and notify users within the application where appropriate. Continued use of the Service after an update constitutes acceptance of the revised Privacy Policy.' },
  { title: '18. Contact Us', body: 'For any questions, requests, or concerns regarding this Privacy Policy or our privacy practices, contact us at Trimio@subtrimio.com. We aim to respond to all privacy-related inquiries within 30 days.' },
];

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

// The German copies live in backend/legal-de.json rather than as more arrays
// here, because generating JS string literals for 15,000 characters of legal
// prose is a quoting accident waiting to happen. tools/check-legal-sync.py
// checks the JSON against these arrays, so the two cannot drift apart.
const LEGAL_DE = require('./legal-de.json');
const toSections = (pairs) => pairs.map(([title, body]) => ({ title, body }));

function legalPage(title, updated, intro, sections, lang) {
  const body = sections.map(
    (s) => `<h2>${escapeHtml(s.title)}</h2><p>${escapeHtml(s.body)}</p>`
  ).join('\n');
  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang || 'en')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
  body { font-family: -apple-system, Helvetica, Arial, sans-serif; max-width: 700px; margin: 40px auto; padding: 0 20px; color: #142B3A; background: #FFFFFF; line-height: 1.6; }
  h1 { font-size: 26px; } h2 { font-size: 18px; margin-top: 32px; }
  p { color: #142B3A; }
  .updated { color: #52616B; font-size: 13px; }
</style>
</head>
<body>
<h1>${escapeHtml(title)}</h1>
<p class="updated">${escapeHtml(updated)}</p>
<p>${escapeHtml(intro)}</p>
${body}
</body>
</html>`;
}

// Impressum and Offenlegung. An Austrian business website must name who runs
// it with a postal address (ECG section 5) and its media owner (MedienG
// section 25). German is the legally relevant version; /legal-notice says the
// same in English. Added 2026-10-11 with the owner's details. If a trade
// licence (Gewerbe) or VAT number (UID) is ever registered, both belong here
// too, with the licensing authority.
const IMPRESSUM = {
  de: {
    title: 'Impressum',
    updated: 'Angaben gemäß § 5 ECG und Offenlegung gemäß § 25 MedienG \u00b7 Stand: 11. Oktober 2026',
    intro: 'Diese Website und die App Trimio werden betrieben von:',
    sections: [
      { title: 'Betreiber und Medieninhaber', body: 'Ismael Naranjo, Grassigasse 7, 1140 Wien, Österreich' },
      { title: 'Kontakt', body: 'E-Mail: trimio@subtrimio.com' },
      { title: 'Unternehmensgegenstand', body: 'Entwicklung und Betrieb der App Trimio, mit der man Abonnements verwalten und an Verlängerungen erinnert werden kann.' },
      { title: 'Grundlegende Richtung', body: 'Informationen über die App Trimio und Anleitungen zum Kündigen von Abonnements.' },
    ],
  },
  en: {
    title: 'Legal notice',
    updated: 'Information under section 5 of the Austrian E-Commerce Act (ECG) and section 25 of the Austrian Media Act (MedienG) \u00b7 Updated: 11 October 2026',
    intro: 'This website and the Trimio app are operated by:',
    sections: [
      { title: 'Operator and media owner', body: 'Ismael Naranjo, Grassigasse 7, 1140 Vienna, Austria' },
      { title: 'Contact', body: 'Email: trimio@subtrimio.com' },
      { title: 'Business purpose', body: 'Developing and operating the Trimio app, which helps people track their subscriptions and be reminded before renewals.' },
      { title: 'Editorial line', body: 'Information about the Trimio app and guides to cancelling subscriptions.' },
    ],
  },
};
app.get('/impressum', (req, res) => {
  const c = IMPRESSUM.de;
  res.set('Content-Type', 'text/html').send(legalPage(c.title, c.updated, c.intro, c.sections, 'de'));
});
app.get('/legal-notice', (req, res) => {
  const c = IMPRESSUM.en;
  res.set('Content-Type', 'text/html').send(legalPage(c.title, c.updated, c.intro, c.sections, 'en'));
});

app.get('/privacy-policy', (req, res) => {
  res.set('Content-Type', 'text/html').send(legalPage(
    'Trimio Privacy Policy',
    'Effective date: April 27, 2025 \u00b7 Last updated: December 14, 2026',
    'Thank you for choosing Trimio. This Privacy Policy explains how Trimio collects, uses, stores, protects, and shares your information when you use the Trimio mobile application and related services (the "Service"). By creating an account or using the Service, you acknowledge that you have read and understood this Privacy Policy.',
    PRIVACY_POLICY_SECTIONS));
});

app.get('/terms', (req, res) => {
  res.set('Content-Type', 'text/html').send(legalPage(
    'Trimio Terms of Service',
    'Effective date: September 4, 2026 \u00b7 Last updated: December 14, 2026',
    'These Terms of Service set out the agreement between you and Trimio. Please read them alongside our Privacy Policy, which explains how your information is handled.',
    TERMS_SECTIONS));
});

// German copies of both documents. The app and the Play listing are German, so
// serving the terms and the privacy policy only in English left the two
// documents a German user is most entitled to understand in a language the
// rest of the product had already stopped using. Same effective dates as the
// English, because they are the same documents.
/* The heading, the date line and the intro used to be inline string literals
   here, while the SECTIONS came from legal-de.json. That split meant the app
   could not render a complete German document without either importing this
   file or copying three strings, and a copy is a thing that drifts. They now
   live in legal-de.json alongside the sections, so the served page and the
   in-app screen read the same source and cannot disagree. */
app.get('/de/datenschutz', (req, res) => {
  res.set('Content-Type', 'text/html').send(legalPage(
    LEGAL_DE.meta.privacyTitle,
    LEGAL_DE.meta.privacyUpdated,
    LEGAL_DE.meta.privacyIntro,
    toSections(LEGAL_DE.privacy), 'de'));
});
app.get('/de/nutzungsbedingungen', (req, res) => {
  res.set('Content-Type', 'text/html').send(legalPage(
    LEGAL_DE.meta.termsTitle,
    LEGAL_DE.meta.termsUpdated,
    LEGAL_DE.meta.termsIntro,
    toSections(LEGAL_DE.terms), 'de'));
});

/* A NUL character is valid JSON and PostgreSQL cannot store one in text, so it
   answered 500 and sent a Sentry event wherever a string reached a query,
   sign in included (2026-12-31 review). Refused while parsing, for every route. */
app.use(express.json({
  reviver: (_key, value) => {
    if (typeof value === 'string' && value.includes('\u0000')) throw new SyntaxError('NUL character in the body');
    return value;
  },
}));

/* Error text a person reads, in German. The app shows `err.response.data.error`
   verbatim on login, signup, verification and password reset, so every one of
   these reached a German reader in English, on the screens a new user meets
   first. Translating here rather than in each handler fixes every installed
   build with a backend deploy alone, the same reasoning as NOTIFICATION_TEXT.

   DELIBERATELY ABSENT:
   - machine codes (FREE_LIMIT_REACHED, DUPLICATE_SUBSCRIPTION and friends),
     which clients compare by value;
   - 'Email already registered', because app/register.tsx tests the message for
     "already" and swaps in its own localised line. It is never shown raw in the
     app, and translating it would break that check on every installed build;
   - parameter errors only another developer can trigger. */
const ERROR_TEXT_DE = {
  'Unauthorized': 'Du bist nicht angemeldet. Bitte melde dich erneut an.',
  'Internal server error': 'Etwas ist schiefgelaufen. Bitte versuche es erneut.',
  'User not found': 'Konto nicht gefunden.',
  'Subscription not found': 'Abo nicht gefunden.',
  'Too many attempts. Please try again in 15 minutes.': 'Zu viele Versuche. Bitte versuche es in 15 Minuten erneut.',
  'Too many requests. Please try again in 15 minutes.': 'Zu viele Anfragen. Bitte versuche es in 15 Minuten erneut.',
  'Too many requests. Please try again in an hour.': 'Zu viele Anfragen. Bitte versuche es in einer Stunde erneut.',
  'Too many requests. Please try again shortly.': 'Zu viele Anfragen. Bitte versuche es gleich noch einmal.',
  'Too many requests. Please try again later.': 'Zu viele Anfragen. Bitte versuche es später erneut.',
  'Email and password required': 'Bitte gib E-Mail-Adresse und Passwort ein.',
  'Email required': 'Bitte gib deine E-Mail-Adresse ein.',
  'Please enter a valid email address': 'Bitte gib eine gültige E-Mail-Adresse ein.',
  'This account holds the most subscriptions one account can have.':
    'Dieses Konto enthält bereits die Höchstzahl an Abos.',
  'Too many new accounts from this network today. Please try again tomorrow.':
    'Von diesem Netzwerk wurden heute zu viele neue Konten erstellt. Bitte versuche es morgen erneut.',
  'Password required': 'Bitte gib dein Passwort ein.',
  'Invalid email or password': 'E-Mail-Adresse oder Passwort ist falsch.',
  'Name must be under 80 characters': 'Der Name darf höchstens 80 Zeichen lang sein.',
  'Name must be under 120 characters': 'Der Name darf höchstens 120 Zeichen lang sein.',
  'Category must be under 100 characters': 'Die Kategorie darf höchstens 100 Zeichen lang sein.',
  'Invalid trial end date': 'Das Ende der Testphase ist kein gültiges Datum.',
  'Password must be at least 8 characters.': 'Das Passwort muss mindestens 8 Zeichen lang sein.',
  'Password must be 72 bytes or fewer. Accented characters and emoji count as more than one byte each.':
    'Das Passwort darf höchstens 72 Byte lang sein. Umlaute und Emojis zählen jeweils als mehr als ein Byte.',
  'Password must contain at least one uppercase letter.': 'Das Passwort muss mindestens einen Großbuchstaben enthalten.',
  'Password must contain at least one number.': 'Das Passwort muss mindestens eine Zahl enthalten.',
  'Code required': 'Bitte gib den Code ein.',
  'Invalid code': 'Ungültiger Code.',
  'Invalid or expired code': 'Ungültiger oder abgelaufener Code.',
  'Code expired. Request a new one.': 'Der Code ist abgelaufen. Fordere einen neuen an.',
  'Code expired. Please request a new one.': 'Der Code ist abgelaufen. Fordere einen neuen an.',
  'Email, code and new password required': 'Bitte gib E-Mail-Adresse, Code und neues Passwort ein.',
  'Current password required': 'Bitte gib dein aktuelles Passwort ein.',
  'Current password is incorrect': 'Dein aktuelles Passwort ist falsch.',
  'Incorrect password': 'Falsches Passwort.',
  'Invalid Google token': 'Die Anmeldung mit Google ist fehlgeschlagen. Bitte versuche es erneut.',
  'Google sign-in is not configured': 'Die Anmeldung mit Google ist gerade nicht verfügbar.',
  'Google account email is not verified': 'Die E-Mail-Adresse deines Google-Kontos ist nicht bestätigt.',
  'Google account does not match': 'Dieses Google-Konto gehört nicht zu deinem Trimio-Konto.',
  'Name and price required': 'Bitte gib Name und Preis ein.',
  'Price must be a positive number under 99,999': 'Der Preis muss eine positive Zahl unter 99.999 sein.',
  'Invalid next billing date': 'Ungültiges Abrechnungsdatum.',
  'Invalid billing cycle': 'Ungültiger Abrechnungszeitraum.',
  'Referral code required': 'Bitte gib einen Empfehlungscode ein.',
  'Invalid referral code': 'Ungültiger Empfehlungscode.',
  'You already redeemed a referral code': 'Du hast bereits einen Empfehlungscode eingelöst.',
};

/* Mounted before the rate limiters on purpose: express-rate-limit sends its
   `message` object through res.json, so their refusals are translated too. Only
   an error status with a KNOWN string changes; anything else passes untouched. */
app.use((req, res, next) => {
  if (languageOf(req) !== 'de') return next();
  const json = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode >= 400 && body && typeof body.error === 'string'
        && Object.prototype.hasOwnProperty.call(ERROR_TEXT_DE, body.error)) {
      body = { ...body, error: ERROR_TEXT_DE[body.error] };
    }
    return json(body);
  };
  next();
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

/* NEW ACCOUNTS PER IP PER DAY, added 2026-11-12. authLimiter alone allowed 10
   every 15 minutes, about 960 accounts a day from one machine, each with a 14
   day trial and a verification email sent through Brevo. This counts only
   requests that SUCCEED (skipFailedRequests), so somebody retrying a weak
   password is not charged for it, and it sits BESIDE authLimiter, not instead
   of it. 20 is far above what one public address produces at this scale, but a
   carrier puts many people behind one address (CGNAT): raise it if real
   signups ever approach it, do not remove it. In memory, so a deploy resets it. */
const signupLimiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 20,
  skipFailedRequests: true,
  message: { error: 'Too many new accounts from this network today. Please try again tomorrow.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const emailLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { error: 'Too many requests. Please try again in an hour.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  message: { result: { data: null }, error: { code: 'RATE_LIMITED', message: 'Too many requests. Slow down.' } },
  standardHeaders: true,
  legacyHeaders: false,
});

const codeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Too many attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

/* For the two unauthenticated token endpoints, /api/auth/google and
   /api/auth/refresh. They were the only routes left with no ceiling at all,
   which is easy to miss because neither is a password endpoint and the mount
   list below reads complete without them.

   DELIBERATELY MUCH LOOSER THAN authLimiter, and that is the whole design of
   it. authLimiter's 10 per 15 minutes is right for logging in, which one
   person does rarely. A refresh is different: the access token lives an hour,
   so EVERY active user refreshes roughly hourly, and mobile carriers put large
   numbers of subscribers behind a single CGNAT address. express-rate-limit
   keys on IP, so a tight ceiling here would be spent by ordinary traffic from
   one carrier and would sign real people out. That is a worse outcome than the
   abuse it would prevent.

   240 per 15 minutes is far above anything a shared address produces at this
   scale and still bounds an attacker to something that cannot exhaust the
   service. The ceiling is the point, not its exact height: raise it if real
   traffic ever approaches it, do not remove it.

   Neither endpoint is an auth bypass, the token checks themselves are sound
   (/api/auth/google verifies through google-auth-library with the audience
   pinned, /api/auth/refresh matches a hashed 40 byte random token). This is
   about not lending the service out: google verification makes an OUTBOUND
   call to Google before anything can reject it, so an unlimited caller gets
   this server doing paid network work on demand. */
const tokenLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 240,
  message: { error: 'Too many requests. Please try again shortly.' },
  standardHeaders: true,
  legacyHeaders: false,
});

/* Login has its OWN instance and counts only FAILED attempts. Sharing
   authLimiter meant registering, logging in and deleting an account all spent
   one budget, and counting successes meant several people on one mobile
   carrier address (CGNAT) could lock each other out just by signing in
   normally. A guesser only ever fails, so skipping successes costs an attacker
   nothing and spares real users. The per-ACCOUNT counter beside the login
   handler covers the other gap: guesses spread across many addresses. */
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  message: { error: 'Too many attempts. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

/* The signed in account routes, which had no ceiling at all: one account in a
   loop could hold the database. As loose as tokenLimiter and for its reason
   (CGNAT): every launch asks /me once. A 429 there reads as "try again later" in
   the app, which opens on its saved user and stays signed in. */
const accountLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 600,
  message: { error: 'Too many requests. Please try again shortly.' },
  standardHeaders: true,
  legacyHeaders: false,
});

/* Answers under /api are about one person, so nothing between here and the phone
   may keep a copy. catalogue.prices, the same for everyone, sets its own. */
app.use('/api', (req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

app.use('/api/auth/register', authLimiter);
app.use('/api/auth/register', signupLimiter);
app.use('/api/auth/login', loginLimiter);
app.use('/api/auth/google', tokenLimiter);
app.use('/api/auth/refresh', tokenLimiter);
// Authenticated, but every call is a RevenueCat API request, so one account
// looping on it spends Trimio's RevenueCat quota. The loose limiter is plenty
// for a real purchase and its launch retry.
app.use('/api/auth/verify-premium', tokenLimiter);
app.use('/api/auth/forgot-password', emailLimiter);
app.use('/api/auth/resend-verification', emailLimiter);
app.use('/api/auth/verify-email', codeLimiter);
app.use('/api/auth/reset-password', codeLimiter);
app.use('/api/auth/account', authLimiter);
app.use('/api/auth/me', accountLimiter);
app.use('/api/auth/profile', accountLimiter);
app.use('/api/auth/logout', accountLimiter);
app.use('/api/trpc', apiLimiter);

/* Its own instance rather than a reused one, because express-rate-limit keeps a
   counter PER INSTANCE and keys it on IP: sharing authLimiter would let the
   owner reading stats from home spend the login budget of anybody else on the
   same address. The ceiling exists to slow guessing at CRON_SECRET, which
   secretMatches already compares in constant time. */
const adminLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Too many requests. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/admin', adminLimiter);

/* POSTGRES TLS, and why verification is off by default here.
 *
 * Railway's Postgres image generates its OWN private CA and signs the server
 * certificate with it. No public root signs it, so `rejectUnauthorized: true`
 * with the system trust store fails the handshake outright, and the public TCP
 * proxy additionally presents a certificate for a name that is not the host you
 * dialled. There is therefore no configuration of "verify against the public
 * CAs" that both works and means anything.
 *
 * So the connection is ENCRYPTED but UNAUTHENTICATED, and the honest threat
 * model is: passive eavesdropping on the path is covered, active
 * man-in-the-middle is not. What limits that is the path, not the TLS. THIS
 * DEPLOYMENT USES THE PUBLIC TCP PROXY (shuttle.proxy.rlwy.net), not the private
 * network, which was tried on 2026-10-24 and did not resolve (see CLAUDE.md), so
 * the path is Railway's edge rather than a private network. The database
 * password, rotated that day, is what actually protects it.
 *
 * DATABASE_CA_CERT exists and is deliberately NOT set: Railway's CA rotates and
 * the proxy host is not in the certificate, so pinning it would take the
 * service down later (CLAUDE.md records the measurement). Unset, behaviour is
 * exactly as described above. */
const DATABASE_CA_CERT = process.env.DATABASE_CA_CERT;
if (process.env.DATABASE_URL) {
  console.log('Postgres TLS:', DATABASE_CA_CERT
    ? 'verifying the server certificate against DATABASE_CA_CERT'
    : 'encrypted, certificate NOT verified (set DATABASE_CA_CERT to verify)');
}
/* Every call to a third party (Brevo, RevenueCat, PostHog) carries this
   timeout. Without one, Node's fetch waits up to five minutes for headers, so a
   hung provider holds the request, and in the daily email job every later
   recipient, for that long. A timeout throws like any other network failure,
   which each caller already handles: sendEmail retries, the RevenueCat lookup
   answers 500 and writes nothing, the PostHog erasure is swallowed. */
const OUTBOUND_TIMEOUT_MS = 10000;

const DB_QUERY_TIMEOUT_MS = 15000;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL
    ? (DATABASE_CA_CERT ? { ca: DATABASE_CA_CERT, rejectUnauthorized: true } : { rejectUnauthorized: false })
    : false,
  // Recycle idle clients well before Railway's Postgres (or a proxy in
  // between) silently closes them -- otherwise the pool hands out a
  // connection it thinks is fine but the far end has already dropped,
  // which surfaces as ECONNRESET on the next query after a quiet period
  // (e.g. the first request after overnight low traffic).
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  /* A QUERY THAT GETS NO ANSWER GIVES ITS CONNECTION BACK (2026-12-27). A
     network that drops silently leaves the socket open with nobody on the
     other end, and pg waits on it for as long as the kernel does, many
     minutes. Ten of those is the whole pool: measured with a 5 second silent
     drop, every request still failed 90 seconds after the link was back. The
     app gives up at 20 seconds, so nothing useful runs longer than this. A
     timed out connection is thrown away, never reused. */
  query_timeout: DB_QUERY_TIMEOUT_MS,
  keepAlive: true,
});

// Without this, an error on a client sitting idle in the pool (as opposed
// to one actively running a query) has no listener and crashes the whole
// process instead of just failing the query that eventually hits it.
pool.on('error', (err) => {
  console.error('Unexpected error on idle Postgres client:', logSafe(err));
});

const BREVO_API_KEY = process.env.BREVO_API_KEY;
// Railway sets SMTP_FROM. The fallback is on subtrimio.com, the domain Brevo
// authenticates (DKIM, SPF), so an unset variable still sends rather than
// signing as trimio.app, a domain this project does not own.
const FROM_EMAIL = process.env.SMTP_FROM || 'noreply@subtrimio.com';
console.log('BREVO_API_KEY set:', !!BREVO_API_KEY);
console.log('FROM_EMAIL:', FROM_EMAIL);

const PUBLIC_URL = process.env.PUBLIC_URL || 'https://www.subtrimio.com';

/* Signs the user id so an unsubscribe link cannot be used to opt somebody
   else out by editing the number in the URL. HMAC rather than a stored token
   because it needs no table and never expires, which is the correct lifetime
   for "stop emailing me". */
function unsubscribeToken(userId) {
  return crypto.createHmac('sha256', JWT_SECRET).update(`unsub:${userId}`).digest('hex').slice(0, 32);
}

function unsubscribeUrlFor(userId) {
  return `${PUBLIC_URL}/unsubscribe?u=${userId}&t=${unsubscribeToken(userId)}`;
}

/* Every bulk email carries a visible opt out. Gmail and Yahoo have required
   one-click List-Unsubscribe from bulk senders since February 2024, and
   without it deliverability degrades for every message including the
   transactional ones, so this is a inbox-placement matter as much as a legal
   one. The win-back email is plainly marketing; the renewal digest is the
   service people asked for, but it is still recurring bulk mail and the same
   rules apply to it. */
/* The REASON line differs per email because it has to be true. Both used to
   say "because you turned on email reminders", which the win-back email has no
   claim to: it goes to people who cancelled Premium, whether or not they ever
   turned email reminders on. */
const EMAIL_FOOTER = {
  en: {
    reminders: 'You are receiving this because you turned on email reminders in Trimio.',
    premium: 'You are receiving this because you had Trimio Premium.',
    unsubscribe: 'Unsubscribe from Trimio emails',
  },
  de: {
    reminders: 'Du bekommst diese E-Mail, weil du E-Mail-Erinnerungen in Trimio eingeschaltet hast.',
    premium: 'Du bekommst diese E-Mail, weil du Trimio Premium hattest.',
    unsubscribe: 'Von Trimio E-Mails abmelden',
  },
};

function emailFooter(unsubscribeUrl, lang = 'en', reason = 'reminders') {
  if (!unsubscribeUrl) return '';
  const c = EMAIL_FOOTER[lang === 'de' ? 'de' : 'en'];
  return `<p style="color:#8A949B;font-size:12px;text-align:center;margin-top:28px;line-height:1.6">
      ${c[reason] || c.reminders}<br />
      <a href="${unsubscribeUrl}" style="color:#1F7A62">${c.unsubscribe}</a>
    </p>`;
}

async function sendEmail(to, subject, html, opts = {}) {
  const { retries = 3, unsubscribeUrl = null } = opts;
  if (!BREVO_API_KEY) {
    // Who it was for helps on a laptop and has no place in a live server's log.
    console.log(`[DEV] Email to ${process.env.NODE_ENV === 'production' ? '[email]' : to} | ${subject}`);
    return;
  }
  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': BREVO_API_KEY, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
        body: JSON.stringify({
          sender: { name: 'Trimio', email: FROM_EMAIL },
          to: [{ email: to }],
          subject,
          htmlContent: html,
          ...(unsubscribeUrl ? {
            headers: {
              'List-Unsubscribe': `<${unsubscribeUrl}>`,
              'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
            },
          } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Email send failed');
      console.log('Email sent:', json.messageId);
      return;
    } catch (e) {
      const isLastAttempt = attempt === retries - 1;
      console.error(`Email send attempt ${attempt + 1}/${retries} failed:`, e.message.replace(EMAIL_IN_TEXT, '[email]'));
      if (isLastAttempt) {
        // A fresh error on purpose: Brevo's own message can quote the address.
        reportServerError(new Error(`Email send failed after ${retries} attempts`), 'sendEmail');
        throw e;
      }
      await new Promise((resolve) => setTimeout(resolve, 1000 * 2 ** attempt));
    }
  }
}

/* The two code emails, verification and password reset.

   Both were English only until 2026-10-01, which made the verification email
   the FIRST thing a German user ever received from Trimio, in the wrong
   language, on the one step that gates everything behind it: is_verified
   controls the referral reward and both bulk email queries.

   The language comes from the REQUEST rather than from users.language, and
   that is deliberate. Both of these are triggered by the person who will read
   the mail, from the app they are holding, so Accept-Language is the most
   current signal there is and costs no extra query. users.language exists for
   the opposite case, the referral email, which writes to an inviter who is not
   holding a phone at all. At register time the column is not even written yet. */
const CODE_EMAIL = {
  verify: {
    en: {
      subject: 'Verify your Trimio account',
      heading: 'Verify your Trimio email',
      body: 'Enter this code in the app to activate your account:',
      expiry: "This code expires in 24 hours. If you didn't create a Trimio account, ignore this email.",
    },
    de: {
      subject: 'Bestätige dein Trimio Konto',
      heading: 'Bestätige deine Trimio E-Mail',
      body: 'Gib diesen Code in der App ein, um dein Konto zu aktivieren:',
      expiry: 'Dieser Code läuft in 24 Stunden ab. Falls du kein Trimio Konto erstellt hast, ignoriere diese E-Mail.',
    },
  },
  reset: {
    en: {
      subject: 'Reset your Trimio password',
      heading: 'Reset your password',
      body: 'Enter this code in the app to reset your password:',
      expiry: "This code expires in 1 hour. If you didn't request this, ignore this email.",
    },
    de: {
      subject: 'Trimio Passwort zurücksetzen',
      heading: 'Passwort zurücksetzen',
      body: 'Gib diesen Code in der App ein, um dein Passwort zurückzusetzen:',
      expiry: 'Dieser Code läuft in einer Stunde ab. Falls du das nicht angefordert hast, ignoriere diese E-Mail.',
    },
  },
};

async function sendCodeEmail(kind, email, code, lang) {
  const c = CODE_EMAIL[kind][lang === 'de' ? 'de' : 'en'];
  await sendEmail(
    email,
    c.subject,
    `<div style="font-family:sans-serif;max-width:400px;margin:auto;padding:32px;background:#F3F5F6;border-radius:12px">
      <h2 style="color:#142B3A;margin-bottom:8px">${c.heading}</h2>
      <p style="color:#52616B">${c.body}</p>
      <div style="font-size:40px;font-weight:900;letter-spacing:12px;color:#142B3A;text-align:center;padding:24px 0">${code}</div>
      <p style="color:#52616B;font-size:12px">${c.expiry}</p>
    </div>`
  );
}

async function sendVerificationEmail(email, code, lang) {
  await sendCodeEmail('verify', email, code, lang);
}

async function sendPasswordResetEmail(email, code, lang) {
  await sendCodeEmail('reset', email, code, lang);
}

/* The confirmation that an account is gone.

   Not required by Play or by GDPR, and added because without it the only way to
   find out your account was deleted is to open the app and find yourself logged
   out. Deletion needs the password or a fresh Google sign in, so a stolen token
   alone cannot do it, but the person whose account it was should still be told
   by the one channel that does not depend on them still having the app.

   It carries NO unsubscribe footer, unlike every bulk email here. Two reasons:
   this is transactional rather than bulk, so RFC 8058 does not apply, and
   unsubscribeUrlFor HMACs the user id, which by this point names a row that no
   longer exists. The link would resolve to nothing. */
const DELETED_EMAIL = {
  en: {
    subject: 'Your Trimio account has been deleted',
    heading: 'Your account has been deleted',
    body: `Your Trimio account is gone, along with every subscription you tracked, your settings,
     your reminders and your notification history. Nothing was kept, and this cannot be undone.`,
    warn: `If this was not you, contact us straight away at`,
    thanks: 'Thanks for having used Trimio.',
  },
  de: {
    subject: 'Dein Trimio Konto wurde gelöscht',
    heading: 'Dein Konto wurde gelöscht',
    body: `Dein Trimio Konto ist gelöscht, zusammen mit allen erfassten Abos, deinen Einstellungen,
     deinen Erinnerungen und deinem Benachrichtigungsverlauf. Es wurde nichts aufbewahrt, und das
     lässt sich nicht rückgängig machen.`,
    warn: `Falls du das nicht warst, melde dich sofort bei uns unter`,
    thanks: 'Danke, dass du Trimio genutzt hast.',
  },
};

async function sendAccountDeletedEmail(to, wantsGerman) {
  const c = wantsGerman ? DELETED_EMAIL.de : DELETED_EMAIL.en;
  await sendEmail(
    to,
    c.subject,
    `<div style="font-family:sans-serif;max-width:400px;margin:auto;padding:32px;background:#F3F5F6;border-radius:12px">
      <h2 style="color:#142B3A;margin-bottom:8px">${c.heading}</h2>
      <p style="color:#52616B;line-height:1.6">${c.body}</p>
      <p style="color:#52616B;line-height:1.6">${c.warn}
        <a href="mailto:${SUPPORT_EMAIL}" style="color:#1F7A62">${SUPPORT_EMAIL}</a>.</p>
      <p style="color:#8A949B;font-size:12px;margin-top:24px">${c.thanks}</p>
    </div>`
  );
}

/* THE REWARD USED TO BE COMPLETELY SILENT. Somebody earned 30 days of Premium
   and nothing anywhere said so: no email, no push, no screen they had not
   already chosen to open. The bonus simply appeared on the referral screen for
   whoever thought to look, which for the INVITER is a screen they have no
   reason to revisit after sharing their code.
   A referral programme nobody is told about cannot spread, so this is the one
   email in this file that exists for growth rather than for duty.
   IT NAMES THE REAL NUMBER, never a flat "30 days". Near the balance cap the
   true grant is smaller, and a mail that overstates it on the way to a screen
   showing the smaller figure is worse than no mail at all. */
const REFERRAL_EMAIL = {
  en: {
    subject: 'Your bonus Premium is active',
    heading: 'You earned bonus Premium',
    referrer: 'Somebody just joined Trimio with your referral code.',
    friend: 'Thanks for joining Trimio with a referral code.',
    /* PHRASED TO DODGE SUBJECT VERB AGREEMENT. "30 days of Premium has been
       added" is wrong and "1 day ... have been" is wrong the other way, so the
       count is moved into the object where neither applies. */
    granted: (days, date) => `We have added ${days === 1 ? '1 day' : `${days} days`} of Premium to your account. Your bonus access runs until <strong>${date}</strong>.`,
    billing: 'Bonus access does not change an existing paid subscription or its next charge. When bonus access ends, Premium continues only if you have another active subscription.',
    cta: 'Open Trimio',
  },
  de: {
    subject: 'Dein Bonus Premium ist aktiv',
    heading: 'Du hast Bonus Premium erhalten',
    referrer: 'Jemand ist Trimio gerade mit deinem Empfehlungscode beigetreten.',
    friend: 'Danke, dass du Trimio mit einem Empfehlungscode beigetreten bist.',
    /* Same reason as the English: "1 Tag ... wurden" is wrong and "30 Tage ...
       wurde" is wrong, so the count becomes the object of haben instead. */
    granted: (days, date) => `Wir haben dir ${days === 1 ? '1 Tag' : `${days} Tage`} Premium gutgeschrieben. Dein Bonuszugang läuft bis <strong>${date}</strong>.`,
    billing: 'Bonuszugang ändert weder ein bestehendes kostenpflichtiges Abo noch die nächste Abbuchung. Nach Ablauf des Bonus bleibt Premium nur mit einem weiteren aktiven Abo verfügbar.',
    cta: 'Trimio öffnen',
  },
};

/* The date a person reads, in the form their own country writes it. German is
   1. Oktober 2026 and English is 1 October 2026, and the timeZone is pinned to
   UTC because bonus_premium_until is stored as an instant at midnight UTC:
   formatting it in the server's zone is the parseApiDate bug wearing a
   different hat, and would name the previous day west of UTC. */
function formatBonusDate(value, lang) {
  return new Date(value).toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}

/* ── The two scheduled emails, in both languages ────────────────────────────
   Both were English only until 2026-10-01, the last English-only mail this
   backend sent. They go out from a cron with no request, so the language comes
   from users.language, which /auth/me now backfills on every app launch.

   The German reuses the app's own wording for the same event, so the email and
   the push notification say one thing: "wird ... verlängert" for a renewal,
   "pro Monat" for a rate, "Lebenslang" for the lifetime plan. Subject and verb
   agree in number in both languages, which the referral email got wrong once
   and only rendering it caught. */
const REMINDER_EMAIL = {
  en: {
    subject: (n) => `Trimio: ${n} subscription${n > 1 ? 's' : ''} renewing soon`,
    greeting: (name) => `Hi ${name || 'there'}!`,
    intro: 'Here are your upcoming subscription renewals in the next 3 days:',
    colService: 'Service',
    colPrice: 'Price',
    colDate: 'Renewal Date',
    button: 'Review in Trimio',
    manage: 'Tap the button above or open the app to manage your notification preferences.',
  },
  de: {
    subject: (n) => (n > 1 ? `Trimio: ${n} Abos werden bald verlängert` : 'Trimio: 1 Abo wird bald verlängert'),
    greeting: (name) => (name ? `Hallo ${name}!` : 'Hallo!'),
    intro: 'Diese Abos werden in den nächsten 3 Tagen verlängert:',
    colService: 'Abo',
    colPrice: 'Preis',
    colDate: 'Verlängert am',
    button: 'In Trimio ansehen',
    manage: 'Tippe auf den Button oben oder öffne die App, um deine Benachrichtigungen zu verwalten.',
  },
};

/* German needs the adjective DECLINED to agree with Premium, so it cannot reuse
   the app's "Monatlich", which is the bare form; a lifetime plan has no
   auto-renew to switch off, so it takes no adjective at all. English keeps the
   exact wording it had. */
const WIN_BACK_EMAIL = {
  en: {
    subject: (name) => `We're sorry to see you go, ${name || 'there'}`,
    heading: (plan) => `Your Trimio ${{ monthly: 'Monthly', annual: 'Annual', lifetime: 'Lifetime' }[plan] || 'Premium'} plan is set to end`,
    body: "You'll keep Premium access until your current period ends, but auto-renew is off. If that was a mistake, you can turn it back on anytime from your subscription settings.",
    button: 'Keep Premium',
    small: 'This is an automatic reminder. No action needed if you meant to cancel.',
  },
  de: {
    subject: (name) => (name ? `Schade, dass du gehst, ${name}` : 'Schade, dass du gehst'),
    heading: (plan) => {
      const adj = { monthly: 'monatliches', annual: 'jährliches' }[plan];
      return adj ? `Dein ${adj} Trimio Premium läuft bald aus` : 'Dein Trimio Premium läuft bald aus';
    },
    body: 'Du behältst Premium bis zum Ende deines aktuellen Zeitraums, aber die automatische Verlängerung ist ausgeschaltet. Falls das ein Versehen war, kannst du sie jederzeit in deinen Abo-Einstellungen wieder einschalten.',
    button: 'Premium behalten',
    small: 'Das ist eine automatische Erinnerung. Wenn du kündigen wolltest, musst du nichts tun.',
  },
};

const CYCLE_NOUN = {
  en: { monthly: 'month', yearly: 'year', weekly: 'week' },
  de: { monthly: 'Monat', yearly: 'Jahr', weekly: 'Woche' },
};

/* A billing date is stored as midnight UTC, so it is formatted IN UTC: in any
   other zone west of it, the same instant names the previous day, which is the
   parseApiDate bug this product has already paid for twice. */
function formatEmailDate(value, lang) {
  return new Date(value).toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}

/* The row's own ISO currency, written the way the reader's language writes
   money: "15,99 €" in German, "€15.99" in English. Intl throws a RangeError on a
   malformed code, and the currency column is written from the client, so a bad
   value falls back to the account symbol rather than costing the whole email. */
function formatEmailPrice(price, currency, fallbackSymbol, cycle, lang) {
  const amount = parseFloat(price);
  let money;
  try {
    if (!currency) throw new RangeError('no currency');
    money = new Intl.NumberFormat(lang === 'de' ? 'de-DE' : 'en-US', { style: 'currency', currency }).format(amount);
  } catch {
    const sym = fallbackSymbol || '$';
    money = lang === 'de' ? `${amount.toFixed(2).replace('.', ',')} ${sym}` : `${sym}${amount.toFixed(2)}`;
  }
  const noun = CYCLE_NOUN[lang === 'de' ? 'de' : 'en'][cycle] || cycle || '';
  if (!noun) return money;
  return lang === 'de' ? `${money} pro ${noun}` : `${money}/${noun}`;
}

/* ── In-app notification rows, in the language of whoever's request wrote them ──
   The notifications screen renders `title` and `message` exactly as stored, so
   these rows are the text. Until 2026-10-02 all four writers stored English,
   and two stored a hardcoded dollar sign: a euro subscriber in the German app
   read "Netflix increased by $2.00 ... per monthly".

   Every writer runs inside a request from the person the row is for (signup,
   Google sign in, add, edit), so Accept-Language is the language they are
   reading the app in RIGHT NOW. Writing the text in it fixes every installed
   build with a backend deploy alone, because no client change is needed to
   display a string. The one thing this does not do is re-translate a row when
   somebody later switches language; storing a key for the client to translate
   would, at the cost of a schema change and an app publish, for a history list
   whose old rows are rarely read. Money uses the ROW's own currency and the
   reader's number format, through the same formatter as the reminder email. */
const NOTIFICATION_TEXT = {
  en: {
    welcomeTitle: 'Welcome to Trimio!',
    welcomeBody: 'Start adding your subscriptions to track your spending.',
    addedTitle: 'Subscription Added',
    addedBody: (name, priceWithCycle) => `${name} (${priceWithCycle}) was added.`,
    increaseTitle: (name, diff) => `${name} increased by ${diff}`,
    increaseBody: (name, oldPrice, newPriceWithCycle) => `Your ${name} subscription went from ${oldPrice} to ${newPriceWithCycle}.`,
  },
  de: {
    welcomeTitle: 'Willkommen bei Trimio!',
    welcomeBody: 'Füge deine Abos hinzu, um deine Ausgaben im Blick zu behalten.',
    addedTitle: 'Abo hinzugefügt',
    addedBody: (name, priceWithCycle) => `${name} (${priceWithCycle}) wurde hinzugefügt.`,
    increaseTitle: (name, diff) => `${name} ist um ${diff} teurer geworden`,
    increaseBody: (name, oldPrice, newPriceWithCycle) => `Dein Abo ${name} kostet jetzt ${newPriceWithCycle} statt ${oldPrice}.`,
  },
};

/* ── The Alerts screen, in the reader's language and each row's own currency ──
   app/alerts.tsx renders `title` and `message` from alerts.list verbatim, the
   same way the notifications screen renders its rows, so this is the text.
   Until 2026-10-04 it was English for everybody and priced every row with the
   ACCOUNT's symbol: a euro user's 9.99 USD row read "€9.99 will be charged".
   The wording is the app's own push reminder (notifications.reminders in the
   locale files), so push, email and this screen say one thing. */
const ALERT_TEXT = {
  en: {
    when: (days) => (days <= 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`),
    renewalTitle: (name, when) => `${name} renews ${when}`,
    renewalBody: (name, money) => `${money} will be charged for ${name}.`,
    trialTitle: (name, when) => `${name} trial ends ${when}`,
    trialBody: (name) => `Your free trial for ${name} is about to end. Cancel now to avoid charges.`,
  },
  de: {
    when: (days) => (days <= 0 ? 'heute' : days === 1 ? 'morgen' : `in ${days} Tagen`),
    renewalTitle: (name, when) => `${name} wird ${when} verlängert`,
    renewalBody: (name, money) => `${money} wird für ${name} abgebucht.`,
    trialTitle: (name, when) => `Testphase von ${name} endet ${when}`,
    trialBody: (name) => `Deine Testphase für ${name} endet bald. Kündige jetzt, wenn nichts abgebucht werden soll.`,
  },
};

async function sendReferralRewardEmail({ email, language, grantedDays, expiresAt, role }) {
  const c = REFERRAL_EMAIL[language === 'de' ? 'de' : 'en'];
  const why = role === 'referrer' ? c.referrer : c.friend;
  await sendEmail(
    email,
    c.subject,
    `<div style="font-family:sans-serif;max-width:440px;margin:auto;padding:32px;background:#F3F5F6;border-radius:12px">
      <h2 style="color:#142B3A;margin-bottom:8px">${c.heading}</h2>
      <p style="color:#52616B;line-height:1.6">${why}</p>
      <p style="color:#142B3A;line-height:1.6;font-size:16px">${c.granted(grantedDays, formatBonusDate(expiresAt, language))}</p>
      <p style="color:#52616B;font-size:13px;line-height:1.6">${c.billing}</p>
      <p style="margin-top:24px">
        <a href="https://play.google.com/store/apps/details?id=com.trimio.app"
           style="color:#1F7A62;font-weight:600;text-decoration:none">${c.cta}</a>
      </p>
    </div>`
  );
}

/* WHICH LANGUAGE TO WRITE TO SOMEBODY IN, recorded at the moments we actually
   know. lib/api.ts sends a bare `de` or `en` on every request, so this is free
   information that was being thrown away.
   FIRE AND FORGET, AND EVERY FAILURE SWALLOWED, on purpose: recording a
   preference must never be able to fail a registration, a verification or a
   referral. The write no-ops when unchanged, so the common request does not
   dirty a row. */
function languageOf(req) {
  return /^\s*de\b/i.test(req.headers['accept-language'] || '') ? 'de' : 'en';
}

function recordLanguage(userId, req) {
  pool.query(
    'UPDATE users SET language = $1 WHERE id = $2 AND language IS DISTINCT FROM $1',
    [languageOf(req), userId]
  ).catch(() => {});
}

// crypto.randomInt, not Math.random: these codes gate email verification and
// password resets, and Math.random's PRNG state is recoverable from enough
// observed outputs, which is not a property you want on a reset code.
function generateCode() {
  return String(crypto.randomInt(100000, 1000000));
}

/* The public account identifier, and the app_user_id RevenueCat knows a
 * subscriber by.
 *
 * It is not a secret and nothing authorises on it: the webhook that can grant
 * premium is guarded by REVENUECAT_WEBHOOK_SECRET, and verify-premium reads
 * the open_id off the authenticated user's own row rather than from a request.
 * So this is a hardening of a bad default rather than a hole being closed. It
 * used to be Date.now() plus Math.random(), which is guessable in both halves.
 *
 * ONLY NEW ACCOUNTS ARE AFFECTED. Existing open_id values stay exactly as they
 * are, which matters because they are the key RevenueCat already has for every
 * current subscriber: regenerating one would detach a paying customer from
 * their entitlement. Nothing here rewrites a stored value. */
function generateOpenId() {
  return 'u_' + crypto.randomBytes(16).toString('hex');
}

/* NO CONTACT DATA GOES TO BREVO, removed 2026-10-24. Every signup, purchase
   and add or delete used to update the user's Brevo contact with PLAN and
   SUB_COUNT, for Brevo campaigns that were never sent. Brevo is the delivery
   pipe for the emails this server writes and nothing else: the transactional
   send below needs no contact record. __tests__/brevo-minimal-data.test.js
   guards that no contact endpoint comes back. */

// Maps a RevenueCat product_id to a plan tier (monthly, annual, lifetime).
function getPlanTierFromProductId(productId = '') {
  const id = productId.toLowerCase();
  if (id.includes('lifetime')) return 'lifetime';
  if (id.includes('annual') || id.includes('yearly')) return 'annual';
  if (id.includes('monthly')) return 'monthly';
  return 'premium';
}

/* NO RENEWAL DIGEST GOES TO BREVO, and there used to be one. Until 2026-10-01
   every add, edit, pause, cancel and delete pushed the user's upcoming
   subscription NAMES, prices and renewal dates into their Brevo contact
   (UPCOMING_RENEWALS, TOTAL_AMOUNT, NEXT_RENEWAL_DATE, CURRENCY_SYMBOL), for
   every user, free or paid, opted out or not, to feed a Brevo renewal
   automation. Four days after it was added, the win-back moved out of Brevo
   Automation into code because workflows are "gated behind a plan we don't
   have", so the automation it fed almost certainly never ran. The reminder
   email is sent from code, by reminders.sendEmailReminders.
   What a person pays for is personal data, and some of it is sensitive. Do
   not re-add a digest here: renewals belong to the code-side cron, which is
   localised, honours email_opt_out and is gated on Premium, and an automation
   in Brevo would be none of those. */

// Verification/reset codes are emailed in plaintext but only the hash is stored,
// so a database leak alone can't be used to take over accounts.
function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/* A row id from a request, or null. Handed to pg as is, a value that is not an
   integer ("abc", 1.5, an object) makes Postgres throw, which answered a 500
   and sent a Sentry event; refusing it here answers a 400 and reports nothing.
   Accepts the digit strings a query string carries. */
function requestId(value) {
  const n = typeof value === 'string' && /^\d{1,10}$/.test(value) ? Number(value) : value;
  return Number.isSafeInteger(n) && n > 0 && n <= 2147483647 ? n : null;
}

/* Compares a stored token hash against a code somebody supplied, in constant
 * time. The two callers are email verification and password reset.
 *
 * HONEST ABOUT THE SIZE OF THIS: it is consistency rather than a hole being
 * closed. What `!==` compared was two SHA-256 hashes, not the secret itself,
 * so leaking where they diverge tells an attacker which hash prefix they hit
 * and there is no way to walk backwards from that to a code. codeLimiter caps
 * the endpoint at 10 tries per 15 minutes on top. The reason to change it is
 * that applyUnsubscribe already does this properly and a reader comparing the
 * three should not have to work out why one of them is different.
 *
 * Coerces the supplied value because it arrives from req.body and does not
 * have to be a string. `{"code": {}}` used to reach crypto.update(), which
 * throws a TypeError and answers 500 where the honest reply is "invalid". */
/* Constant time compare for a raw shared secret, used by the two cron routes.
 *
 * SEPARATE FROM tokenMatches AND MORE DESERVING OF IT. tokenMatches compares
 * two SHA-256 hashes, so what an early exit leaks is a hash prefix and there is
 * no path back to the code. These routes compare the SECRET ITSELF, so an early
 * exit leaks the secret's own prefix. Network jitter swamps the difference in
 * practice and this was never the weak point, but the cheaper of the two
 * comparisons should not be the careful one.
 *
 * Refuses outright when the expected value is unset rather than treating absent
 * as a match, which is what `!process.env.CRON_SECRET ||` did before and is
 * preserved deliberately: with no secret configured the route must reject
 * everything, never accept everything. */
function secretMatches(supplied, expected) {
  if (typeof expected !== 'string' || expected.length === 0) return false;
  if (typeof supplied !== 'string' || supplied.length === 0) return false;
  const a = Buffer.from(supplied);
  const b = Buffer.from(expected);
  // Length alone is not secret here, and timingSafeEqual throws without this.
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function tokenMatches(storedHash, suppliedCode) {
  if (typeof storedHash !== 'string' || storedHash.length === 0) return false;
  if (suppliedCode == null) return false;
  const a = Buffer.from(storedHash);
  const b = Buffer.from(hashToken(String(suppliedCode)));
  // Both are sha256 hex so the lengths always agree, but timingSafeEqual
  // THROWS on a mismatch rather than returning false, so it is checked.
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

const ACCESS_TOKEN_EXPIRY = '1h';
const REFRESH_TOKEN_EXPIRY_MS = 90 * 24 * 60 * 60 * 1000;

// Accepts ID tokens minted for any of our Android/iOS/Web Google OAuth clients —
// Google issues a different audience per client ID, so all three must be allowed.
const GOOGLE_CLIENT_IDS = (process.env.GOOGLE_CLIENT_IDS || '').split(',').map(s => s.trim()).filter(Boolean);
const googleOAuthClient = new OAuth2Client();

async function verifyGoogleIdToken(idToken) {
  const ticket = await googleOAuthClient.verifyIdToken({ idToken, audience: GOOGLE_CLIENT_IDS });
  return ticket.getPayload();
}

// Short-lived JWT access token + opaque, rotating refresh token (stored hashed,
// like verification/reset codes) — lets the client stay signed in past 1h without
// re-entering credentials, while a stolen access token only has a 1h window.
/* ONE REFRESH TOKEN PER SESSION, not one per user (2026-11-24). The token used
   to live in users.refresh_token_hash, a single slot, so any login anywhere
   (the website's form, a second phone) overwrote it: the phone was refused on
   its next refresh, within the hour, and signed out, and a sign out discards
   whatever was waiting offline. Now every login gets its own row, a refresh
   rotates only its own row, and the rows that end every session (a new
   password, a reset, a Google takeover) delete them all. `db` is the pool or a
   checked out client, so the refresh rotation can run in one transaction. */
async function issueTokens(userId, db = pool) {
  const MAX_SESSIONS_PER_USER = 10;
  /* A token minted for an UNVERIFIED password account carries `unv`, so
     authMiddleware can check that the password which minted it still exists.
     Google sign in drops an unverified password when it claims the address
     (see /api/auth/google), and without this the stranger's access token kept
     reading the owner's data for the rest of its hour. Only these tokens cost
     a database read; every verified session stays a pure signature check. */
  const who = await db.query('SELECT is_verified, password_hash IS NOT NULL AS has_password FROM users WHERE id = $1', [userId]);
  const claims = { userId };
  if (who.rows[0] && !who.rows[0].is_verified && who.rows[0].has_password) claims.unv = true;
  // HS256 named on both sides rather than left to the library default, so the
  // signer and authMiddleware's verifier cannot drift apart on an upgrade.
  const accessToken = jwt.sign(claims, JWT_SECRET, { algorithm: 'HS256', expiresIn: ACCESS_TOKEN_EXPIRY });
  const refreshToken = crypto.randomBytes(40).toString('hex');
  const expires = new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS);
  await db.query(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)',
    [userId, hashToken(refreshToken), expires]
  );
  // Keep the table small: this user's expired sessions go, and only the newest
  // MAX_SESSIONS_PER_USER stay, so repeated logins cannot grow it without end.
  await db.query(
    `DELETE FROM refresh_tokens WHERE user_id = $1 AND (expires_at < NOW() OR id NOT IN (
       SELECT id FROM refresh_tokens WHERE user_id = $1 ORDER BY id DESC LIMIT $2))`,
    [userId, MAX_SESSIONS_PER_USER]
  );
  return { accessToken, refreshToken };
}

async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      open_id TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      name TEXT,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      is_paid BOOLEAN DEFAULT FALSE,
      paid_at TIMESTAMPTZ,
      is_verified BOOLEAN DEFAULT FALSE,
      verification_token TEXT,
      verification_expires TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_token TEXT`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_expires TIMESTAMPTZ`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token TEXT`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_expires TIMESTAMPTZ`);
  // Guesses against the live reset and verification codes, claimed atomically
  // before each comparison (see reset-password). A new code sets them to 0.
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_attempts INTEGER NOT NULL DEFAULT 0`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_attempts INTEGER NOT NULL DEFAULT 0`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS last_plan TEXT`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS win_back_sent_at TIMESTAMPTZ`);
  // When RevenueCat gave the answer is_paid was written from; an older answer never
  // overwrites a newer one (see syncPremiumFromRevenueCat).
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS premium_checked_at TIMESTAMPTZ`);
  // The end of the paid period it was written from; empty for a lifetime purchase.
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS premium_ends_at TIMESTAMPTZ`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_code TEXT UNIQUE`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS referred_by INTEGER REFERENCES users(id)`);
  /* referred_by was created with no ON DELETE action, so Postgres defaults to
     NO ACTION and REFUSES to delete any account that has successfully referred
     somebody: the referred user's row still points at them. Account deletion
     returned a 500 for exactly the users the referral programme rewards most,
     and it broke two obligations at once, Google Play's account deletion
     requirement and the GDPR right to erasure.

     SET NULL keeps the referred person's account intact and simply forgets who
     sent them, which is the right trade: their bonus month was already granted
     and claimed through referral_rewarded, so nothing is clawed back.

     Done by lookup rather than by guessing the constraint name, because a
     DROP CONSTRAINT IF EXISTS against the wrong name silently succeeds and
     then the ADD below creates a SECOND constraint with the old behaviour
     still attached. */
  await pool.query(`
    DO $$
    DECLARE fk text;
    BEGIN
      SELECT con.conname INTO fk
      FROM pg_constraint con
      JOIN pg_attribute att
        ON att.attrelid = con.conrelid AND att.attnum = ANY (con.conkey)
      WHERE con.conrelid = 'users'::regclass
        AND con.contype = 'f'
        AND att.attname = 'referred_by'
        AND con.confdeltype <> 'n';          -- 'n' is already ON DELETE SET NULL
      IF fk IS NOT NULL THEN
        EXECUTE format('ALTER TABLE users DROP CONSTRAINT %I', fk);
        ALTER TABLE users ADD CONSTRAINT users_referred_by_fkey
          FOREIGN KEY (referred_by) REFERENCES users(id) ON DELETE SET NULL;
      END IF;
    END $$;
  `);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS referral_rewarded BOOLEAN DEFAULT FALSE`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS bonus_premium_until TIMESTAMPTZ`);
  // Set on the accounts that got the reverse trial; see PREMIUM_TRIAL_DAYS.
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS trial_started_at TIMESTAMPTZ`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS email_opt_out BOOLEAN DEFAULT FALSE`);
  /* THE ONLY LANGUAGE SIGNAL THE BACKEND HAS is the Accept-Language header on
     a live request, which is useless for an email sent to somebody who is not
     the one making the request. A referral rewards TWO people and only one of
     them is holding the phone, so without this column the inviter is always
     written to in English, on the one email that tells them they earned
     something, in a product whose whole claim is German depth.
     NULL means not yet seen and reads as English, which is exactly the
     behaviour today, so nothing regresses for an account that never sets it. */
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS language TEXT`);
  /* subscriptions IS CREATED HERE, directly above the first statement that
     touches it, and it must stay above every ALTER, UPDATE and INDEX on it.

     It used to sit 43 lines further down, below three ALTERs and a backfill
     UPDATE added on 2026-09-18. Production never noticed, because its table
     already existed and CREATE TABLE IF NOT EXISTS was a no-op there. An EMPTY
     database did notice: the first ALTER threw `relation "subscriptions" does
     not exist` and the service never booted. That is a replacement database, a
     restore into a fresh instance, or any staging environment, which is to say
     the day things are already going wrong.

     Moving the CREATE rather than the ALTERs keeps every column in the order
     production already has. __tests__/initdb-order.test.js checks every table
     this function creates, not just this one. */
  await pool.query(`
    CREATE TABLE IF NOT EXISTS subscriptions (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      price NUMERIC NOT NULL,
      billing_cycle TEXT NOT NULL DEFAULT 'monthly',
      category TEXT DEFAULT 'other',
      next_billing_date TIMESTAMPTZ,
      trial_end_date TIMESTAMPTZ,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  await pool.query(`ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE`);
  /* Which billing date a reminder email has already gone out for.

     There was no send record at all, so the cron had no way to know it had
     already written. Running daily, a renewal three days out got an email on
     day 3, day 2 AND day 1: three messages for one renewal, from a screen that
     previews exactly one date per subscription.

     Keyed to the DATE rather than a timestamp, so it resets itself. When the
     cycle advances, next_billing_date no longer equals this and the next
     renewal sends normally, with nothing to clean up. */
  await pool.query(`ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS reminder_sent_for TIMESTAMPTZ`);
  /* The day of the month this subscription is really billed on.

     next_billing_date cannot carry it, because a month is not a fixed length.
     A subscription due on the 31st has to be written as 28 February, and once
     that clamped value is persisted it becomes the anchor for the NEXT
     advance, so the 31st turns into the 28th permanently after its first
     February. Within a single call the anchor survived; across two requests
     with a database write between them it did not, which is the shape every
     real advance takes.

     Backfilled from the day next_billing_date already says. That recovers
     nothing for a row that has already drifted, and it must not pretend
     otherwise: a stored 28 February cannot tell you whether the customer meant
     28, 29, 30 or 31, and guessing would move real billing dates on real
     subscriptions to settle a question the data cannot answer. Writing only
     the new column leaves every existing date exactly where it is, so the
     worst case is the behaviour we already had, and everything created or
     edited from now on carries the true day. */
  await pool.query(`ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS billing_anchor_day SMALLINT`);
  await pool.query(`
    UPDATE subscriptions
       SET billing_anchor_day = EXTRACT(DAY FROM (next_billing_date AT TIME ZONE 'UTC'))::smallint
     WHERE billing_anchor_day IS NULL
       AND next_billing_date IS NOT NULL
  `);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS refresh_token_hash TEXT`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS refresh_token_expires TIMESTAMPTZ`);
  /* One row per session (see issueTokens). The two users columns above stay:
     a token issued before this table existed still lives there, and
     /api/auth/refresh accepts it once and moves it here, so the deploy signs
     nobody out. */
  await pool.query(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash TEXT NOT NULL UNIQUE,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS refresh_tokens_user_id_idx ON refresh_tokens (user_id)`);
  /* SESSIONS END AT ONCE, NOT AN HOUR LATER (audit 2026-12-15). An access token
     is a signature check that lives an hour, so a password change or reset
     ended the refresh sessions but left every access token already handed out
     working until it expired. authMiddleware now refuses a token issued before
     sessions_revoked_at. And a rotated refresh token is remembered here, so the
     same token presented again later is recognised as stolen (see the refresh
     handler). Rows past the 90 day refresh lifetime are pruned on rotation. */
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS sessions_revoked_at TIMESTAMPTZ`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS spent_refresh_tokens (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      spent_at TIMESTAMPTZ NOT NULL
    )
  `);
  await pool.query(`CREATE INDEX IF NOT EXISTS spent_refresh_tokens_user_idx ON spent_refresh_tokens (user_id, spent_at)`);
  // Which token replaced it, so a lost answer can be told from a copied token.
  await pool.query(`ALTER TABLE spent_refresh_tokens ADD COLUMN IF NOT EXISTS successor_hash TEXT`);
  await pool.query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id TEXT UNIQUE`);
  // Google sign-in accounts have no password, so password_hash can no longer be NOT NULL.
  await pool.query(`ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL`);
  await pool.query(`ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS trial_end_date TIMESTAMPTZ`);
  /* THE CURRENCY A PRICE WAS ENTERED IN, which this table could not represent
     until 2026-09-22 and which cost real accuracy the moment anybody changed
     their currency once.
     `price` was a bare NUMERIC and the currency lived in ONE global
     `baseCurrencyCode` in the client's SecureStore, tied to the display
     currency by setCurrency. So the number stayed and its MEANING followed
     whatever was last picked. Measured against the real store: a 15.99 EUR
     Netflix shows as 15.99 USD after switching to dollars, where a true
     conversion is 17.38, and a row entered in dollars then read in euros is
     wrong in the other direction. Two currencies could not coexist at all,
     because one global base described every row.
     THE BACKFILL GUESSES ONCE, DELIBERATELY, AND SAYS SO. The server never saw
     the base currency, so for existing rows it cannot be recovered. The user's
     CURRENT settings currency is the best available answer and is exactly
     right for anyone who never changed it, which is everyone who has not
     switched. It is applied once, only where the column is NULL, so it can
     never overwrite a real value later.
     The alternative, leaving old rows NULL, is worse: a null currency has to
     be guessed at read time by every consumer instead of once here. */
  await pool.query(`ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS currency TEXT`);
  /* CANCELLED IS A THIRD STATE AND IT IS A TIMESTAMP, NOT A BOOLEAN.
     `is_active = FALSE` already means PAUSED, which is reversible and keeps the
     row in your list. Cancelled means gone: you stopped paying for it. A second
     boolean would give four combinations and two of them are nonsense, so any
     query wanting live rows reads `cancelled_at IS NULL AND is_active = TRUE`
     and cancelled wins over paused by construction.
     IT HAS TO BE A DATE RATHER THAN A FLAG because the whole point is counting
     the charges that would have happened SINCE. A boolean cannot answer that.
     No backfill: absent is the correct value for every existing row, which is
     what makes this migration free. */
  await pool.query(`ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ`);
  /* Every live-row query filters on it, so the partial index is the one that
     matters rather than an index over the whole column. */
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_subscriptions_user_cancelled
                    ON subscriptions(user_id) WHERE cancelled_at IS NULL`);
  /* THE ENTRY'S OWN NAME FOR ITSELF, sent by the app with every create, so a
     create sent twice is saved once. Added 2026-11-04 for subscriptions added
     with no connection: the phone keeps them and sends them when it can, and
     the dangerous case is a request the server COMMITTED whose answer never
     came back, which the phone can only retry. Unique per user, and partial,
     because every row written before this, and every create from a build that
     does not send one, has none. No backfill: absent is correct for all of them. */
  await pool.query(`ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS client_ref TEXT`);
  await pool.query(`CREATE UNIQUE INDEX IF NOT EXISTS idx_subscriptions_user_client_ref
                    ON subscriptions(user_id, client_ref) WHERE client_ref IS NOT NULL`);
  // The BACKFILL is deliberately further down, after user_settings is created.
  // It reads that table, and on a FRESH database this point is reached before
  // user_settings exists, so running it here throws `relation "user_settings"
  // does not exist` inside initDB and the service never finishes booting. It
  // would have worked on production, where the table already exists, and
  // broken every new environment: a landmine that only fires later.
  await pool.query(`
    CREATE TABLE IF NOT EXISTS price_history (
      id SERIAL PRIMARY KEY,
      subscription_id INTEGER NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      old_price NUMERIC NOT NULL,
      new_price NUMERIC NOT NULL,
      changed_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'info',
      is_read BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS notification_preferences (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      renewal_alerts BOOLEAN DEFAULT TRUE,
      spending_alerts BOOLEAN DEFAULT TRUE,
      weekly_summary BOOLEAN DEFAULT TRUE,
      push_enabled BOOLEAN DEFAULT TRUE,
      email_reminders BOOLEAN DEFAULT FALSE,
      renewal_alert_days INTEGER DEFAULT 3
    )
  `);
  await pool.query(`ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS email_reminders BOOLEAN DEFAULT FALSE`);
  await pool.query(`ALTER TABLE notification_preferences ADD COLUMN IF NOT EXISTS renewal_alert_days INTEGER DEFAULT 3`);
  // The column above was originally added with DEFAULT TRUE, which silently
  // opted every user into renewal emails at signup with no explicit
  // consent -- inconsistent with this app's own "we ask, we don't assume"
  // positioning. ADD COLUMN IF NOT EXISTS is a no-op once the column
  // already exists in production, so the default has to be corrected
  // explicitly for it to actually take effect there.
  await pool.query(`ALTER TABLE notification_preferences ALTER COLUMN email_reminders SET DEFAULT FALSE`);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_settings (
      user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      budget_goal NUMERIC,
      currency TEXT DEFAULT 'USD',
      currency_symbol TEXT DEFAULT '$'
    )
  `);
  await pool.query(`ALTER TABLE user_settings ADD COLUMN IF NOT EXISTS currency_symbol TEXT DEFAULT '$'`);
  await pool.query(`ALTER TABLE user_settings ADD COLUMN IF NOT EXISTS custom_categories TEXT DEFAULT '[]'`);

  /* Backfill for subscriptions.currency, placed here because it JOINS
     user_settings, which only exists as of the statement above. See the note
     beside the ALTER that adds the column. Both statements are idempotent and
     touch only NULL rows, so a redeploy cannot relabel a real value. */
  await pool.query(`
    UPDATE subscriptions s
       SET currency = COALESCE(us.currency, 'USD')
      FROM user_settings us
     WHERE us.user_id = s.user_id
       AND s.currency IS NULL
  `);
  // A user with no settings row has never opened the picker, so USD is both
  // the column default they would have had and the only honest guess.
  await pool.query(`UPDATE subscriptions SET currency = 'USD' WHERE currency IS NULL`);
  await pool.query(`ALTER TABLE user_settings ADD COLUMN IF NOT EXISTS alert_threshold NUMERIC DEFAULT 50`);

  // open_id is the stable identifier passed to RevenueCat as the appUserID, so
  // purchase webhooks can map RevenueCat's app_user_id back to a Trimio user.
  await pool.query(`COMMENT ON COLUMN users.open_id IS 'RevenueCat appUserID — used by the /api/webhooks/revenuecat handler to map purchases back to this user.'`);

  // Every CRUD/list query filters by user_id (and notifications also by is_read),
  // so without these indexes those become full table scans as the tables grow.
  // (users.email already has an index from its UNIQUE constraint.)
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id, is_read)`);
  /* A FOREIGN KEY DOES NOT CREATE AN INDEX on the referencing side in Postgres,
     which is the easiest performance hole in this schema to miss: the three
     indexes above were added by hand and price_history was left with none.
     subscription_id is the one that costs: subscriptions.list, the most loaded
     query in the app, runs a LEFT JOIN LATERAL over price_history ONCE PER
     SUBSCRIPTION ROW, so unindexed that is a sequential scan of the whole table
     per subscription per load. user_id matters for the same table's own reads
     and for account deletion, which cascades into price_history from BOTH
     columns and would otherwise scan it twice.
     Invisible today because the table is nearly empty, which is exactly why it
     is cheap to fix now rather than after it starts to hurt.
     notification_preferences.user_id and user_settings.user_id need nothing:
     both are PRIMARY KEY, which Postgres indexes. */
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_price_history_subscription_id ON price_history(subscription_id)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_price_history_user_id ON price_history(user_id)`);
}

/* When this account's sessions were last ended (a password change, a reset, a
   reused refresh token), in milliseconds, 0 for never. Cached 30 seconds per
   user, so revocation reaches every other device within half a minute while the
   database sees at most one of these reads per user per 30 seconds. Every
   session used to be a pure signature check; this is the price of ending them
   when the owner of the account says so. Times are written from this process's
   clock, the same one that stamps a token's iat, so a database clock running
   ahead cannot refuse the new session the same request just issued. */
const SESSIONS_REVOKED_TTL_MS = 30 * 1000;
const sessionsRevokedCache = new Map();
async function sessionsRevokedAt(userId) {
  const hit = sessionsRevokedCache.get(userId);
  if (hit && Date.now() - hit.at < SESSIONS_REVOKED_TTL_MS) return hit.ms;
  const r = await pool.query('SELECT sessions_revoked_at FROM users WHERE id = $1', [userId]);
  const at = r.rows[0] && r.rows[0].sessions_revoked_at;
  const ms = at ? new Date(at).getTime() : 0;
  if (sessionsRevokedCache.size >= 10000) sessionsRevokedCache.delete(sessionsRevokedCache.keys().next().value);
  sessionsRevokedCache.set(userId, { ms, at: Date.now() });
  return ms;
}

function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return res.status(401).json({ error: 'Unauthorized' });
  let decoded;
  try {
    /* Pinned to HS256, the only algorithm this server signs with. jsonwebtoken
       9 already refuses "none" and asymmetric algorithms for a string secret,
       so this closes nothing open today; it stops a future library default or
       a key type change from widening what a forged header can ask for. */
    decoded = jwt.verify(header.split(' ')[1], JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
  req.userId = decoded.userId;
  sessionsRevokedAt(decoded.userId).then(
    (revokedMs) => {
      // Whole seconds, like iat: the session issued in the same second as the
      // revocation (the device that changed the password) must stay valid.
      if (revokedMs && (decoded.iat || 0) < Math.floor(revokedMs / 1000)) {
        return res.status(401).json({ error: 'Invalid token' });
      }
      checkUnverified();
    },
    // The lookup failed: an ordinary session passes, since every route's own
    // queries fail on the same outage anyway; an unverified one is refused, as
    // below, because that path exists only to close an account takeover.
    () => (decoded.unv ? res.status(401).json({ error: 'Invalid token' }) : next())
  );
  function checkUnverified() {
    if (!decoded.unv) return next();
    /* Minted for an unverified password. If that password is gone, Google
       claimed the address and dropped it, so this session belonged to whoever
       registered the address without owning it: refuse it. A database failure
       refuses too, since this path only exists to close an account takeover. */
    pool.query('SELECT password_hash IS NOT NULL AS has_password FROM users WHERE id = $1', [decoded.userId])
      .then(
        (r) => (r.rows[0]?.has_password ? next() : res.status(401).json({ error: 'Invalid token' })),
        // Second argument, not .catch: an error thrown later by the route
        // itself must not be answered here as a second response.
        () => res.status(401).json({ error: 'Invalid token' })
      );
  }
}

function trpc(data) { return { result: { data } }; }

const REVENUECAT_SECRET_API_KEY = process.env.REVENUECAT_SECRET_API_KEY;
const REVENUECAT_PREMIUM_ENTITLEMENT = 'Trimio Premium';

/* Looks up the subscriber directly on RevenueCat's servers, so premium can
   never be granted by calling our own API with { isPremium: true }. There is no
   fallback to the client-reported value: with no key the caller refuses with
   503 rather than believing anyone. This comment used to say the client was
   trusted as a fallback, which described the hole that was removed.

   It THROWS on any non-ok response rather than returning false, and that is
   load bearing. Returning false would read a RevenueCat outage as "not a
   subscriber" and the caller would write is_paid = false, cancelling a paying
   customer because a third party had a bad afternoon. Throwing reaches the
   handler's catch, which answers 500 and writes nothing, so a transient failure
   leaves an existing entitlement exactly as it was. An answer without a
   subscriber or with an unreadable date throws too: it says nothing.

   WHAT COMES BACK, beyond yes or no:
   active   a lifetime purchase (no end date), or a period OR GRACE PERIOD that has
            not ended. RevenueCat reports the grace period in its own field, and
            reading expires_date alone called a paying customer expired while
            Google was still retrying their card.
   pending  the period ended under six hours ago and the renewal is still on. Google
            can take minutes to hours to report a renewal, and RevenueCat says to
            treat that as "renewal pending", not as the end.
   stopped  the renewal was switched off or the purchase refunded; undefined when
            the answer does not say.
   asOf     when RevenueCat answered, never later than now, so a wrong clock there
            cannot shut out every later answer. */
const RENEWAL_PENDING_MS = 6 * 60 * 60 * 1000;
async function fetchPremiumEntitlementFromRevenueCat(openId) {
  const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(openId)}`, {
    headers: { Authorization: `Bearer ${REVENUECAT_SECRET_API_KEY}` },
    signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`RevenueCat lookup failed with status ${res.status}`);
  const data = await res.json();
  if (!data?.subscriber) throw new Error('RevenueCat lookup answered without a subscriber');
  const now = Date.now();
  const asOf = new Date(Math.min(Number(data.request_date_ms) || now, now));
  const entitlement = data.subscriber.entitlements?.[REVENUECAT_PREMIUM_ENTITLEMENT];
  if (!entitlement) return { active: false, pending: false, asOf };
  const productId = entitlement.product_identifier;
  if (!entitlement.expires_date) return { active: true, pending: false, stopped: false, productId, asOf };

  const endsAt = Math.max(...[entitlement.expires_date, entitlement.grace_period_expires_date]
    .filter(Boolean).map((d) => new Date(d).getTime()));
  if (Number.isNaN(endsAt)) throw new Error('RevenueCat lookup answered with an unreadable end date');
  // Play's product ids come with and without their base plan (":yearly").
  const bare = (id) => String(id || '').split(':')[0];
  const subscription = Object.entries(data.subscriber.subscriptions || {})
    .find(([id]) => bare(id) === bare(productId))?.[1];
  const stopped = subscription ? !!(subscription.unsubscribe_detected_at || subscription.refunded_at) : undefined;
  const active = endsAt > now;
  return { active, pending: !active && stopped === false && now - endsAt < RENEWAL_PENDING_MS, stopped, productId, asOf, endsAt: new Date(endsAt) };
}

/* THE ONLY PLACE is_paid IS WRITTEN. It asks RevenueCat and stores the answer, so
   what an account ends up with depends on what RevenueCat says and never on which
   event arrived, how often, or in what order. The webhook, a transfer and the app
   after a purchase all come through here.

   A RENEWAL DELIVERED LATE USED TO GIVE PREMIUM BACK (found in review, fixed 2027-01-01):
   purchase events wrote is_paid = true without asking, so a renewal that RevenueCat
   retried after the EXPIRATION restored an ended subscription, and nothing later
   ever took it away.

   premium_checked_at ORDERS THE ANSWERS: two lookups can overlap, and the one that
   was asked first can be stored last. An answer older than the stored one changes
   nothing.

   cancelled_at FOLLOWS `stopped`, not the event's name: a CANCELLATION retried after
   the person switched the renewal back on used to mark them as leaving, and the win
   back email went to somebody who had not left. With no word from RevenueCat the
   event's own name decides, as before.

   The free days (trial, referral bonus) live in bonus_premium_until, which this
   never touches. */
async function syncPremiumFromRevenueCat(openId, eventType) {
  const rc = await fetchPremiumEntitlementFromRevenueCat(openId);
  // EXPIRATION is the store confirming the end, so there is nothing left to wait for.
  if (rc.pending && eventType !== 'EXPIRATION') return 'renewal pending, left as it was';
  const stopped = rc.stopped ?? eventType === 'CANCELLATION';
  const written = await pool.query(
    `UPDATE users SET is_paid = $1,
       paid_at = CASE WHEN $1 THEN COALESCE(paid_at, NOW()) ELSE paid_at END,
       cancelled_at = CASE WHEN $2 THEN COALESCE(cancelled_at, NOW()) ELSE NULL END,
       win_back_sent_at = CASE WHEN $2 THEN win_back_sent_at ELSE NULL END,
       last_plan = CASE WHEN $2 THEN COALESCE($3, last_plan) ELSE last_plan END,
       premium_checked_at = $4, premium_ends_at = $6
     WHERE open_id = $5 AND (premium_checked_at IS NULL OR premium_checked_at <= $4)
     RETURNING id`,
    [rc.active, stopped, rc.productId ? getPlanTierFromProductId(rc.productId) : null, rc.asOf, openId, rc.endsAt || null]
  );
  if (written.rowCount === 0) return 'a newer answer is already stored, left as it was';
  return rc.active ? 'premium active' : 'premium not active';
}

/* AN EXPIRATION THAT NEVER ARRIVED LEFT PREMIUM ON FOR GOOD. RevenueCat gives up on a
   delivery after about 80 minutes, so an outage here longer than that lost it, and
   nothing else ever looked. Every renewal moves premium_ends_at forward, so a paid
   period that ended hours ago with no word since is exactly that case, and the next
   app launch asks. Never for a purchase without an end, nor for an account with no
   date on file (one from before this, or Premium given by hand). */
function premiumOverdue(u) {
  return !!(REVENUECAT_SECRET_API_KEY && u.is_paid && u.premium_ends_at
    && Date.now() - new Date(u.premium_ends_at).getTime() > RENEWAL_PENDING_MS);
}

/* Syncs every account named by a webhook event. TRANSFER names several, and says who
   was involved but not who ends up entitled, in arrays whose order RevenueCat does
   not guarantee, so each is looked up instead of guessed.

   Ids we do not know are skipped WITHOUT asking. RevenueCat's own anonymous ids are
   the normal case, and the lookup CREATES a customer it does not know, which would
   bring back one we had erased with its account.

   It THROWS on a RevenueCat failure: the handler answers 500, RevenueCat retries the
   delivery, and nothing was written for that account. */
async function reconcileEntitlementsFromRevenueCat(openIds, eventType) {
  const known = await pool.query('SELECT open_id FROM users WHERE open_id = ANY($1::text[])', [openIds]);
  for (const row of known.rows) {
    console.log(`[revenuecat] ${eventType} for ${row.open_id}: ${await syncPremiumFromRevenueCat(row.open_id, eventType)}`);
  }
  return { checked: known.rows.length, skipped: openIds.length - known.rows.length };
}

/* What an error may say in the server's log: its stack and where it happened,
   never who it happened to. Printing the error object printed every field of a
   database error, and `detail` quotes the row: "Key (email)=(somebody@...) already
   exists", or for a failed insert the whole new account, password hash included.
   Brevo's refusals quote the address too. */
const EMAIL_IN_TEXT = /[\w.%+-]+@[\w-]+(\.[\w-]+)+/g;
function logSafe(err) {
  const text = String((err && (err.stack || err.message)) || err).replace(EMAIL_IN_TEXT, '[email]');
  const about = ['code', 'table', 'column', 'constraint'].filter((k) => err && err[k]).map((k) => `${k}=${err[k]}`);
  return about.length ? `${text}\n    ${about.join(' ')}` : text;
}

// Logs the error server-side but never leaks internals (DB schema, stack
// traces, etc.) to the client — callers should still send specific 400s for
// validation failures before reaching this.
function handleError(err, res) {
  console.error(logSafe(err));
  // Method and path only: never the query string or the body.
  const req = res && res.req;
  reportServerError(err, req ? `${req.method} ${req.path}` : undefined);
  res.status(500).json({ error: 'Internal server error' });
}

/* Billing dates are stored as midnight UTC, so all of this works in UTC
   components. The server runs in UTC, and mixing local getters in would make
   the result depend on where the container happens to be.

   `setMonth(getMonth() + 1)` OVERFLOWS, which is the bug this replaces. There
   is no 31 February, so 31 January plus one month is 3 March: February is
   skipped entirely and the day of month is permanently changed to the 3rd.
   Every later advance then compounds from the wrong day.

   Clamping to the last day of the target month is what people mean by monthly,
   and it is what the client's getMonthlyOccurrence already did, so this also
   ends a disagreement between what the calendar drew and what the server
   stored. */
function addMonthsUTC(date, months, anchorDay) {
  const firstOfTarget = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, 1));
  const y = firstOfTarget.getUTCFullYear();
  const m = firstOfTarget.getUTCMonth();
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(anchorDay, lastDay)));
}

/* Rolls a billing date forward until it is no longer before `notBefore`.

   `anchorDay` is carried through every step rather than read from the current
   value, so 31 January clamps to 28 February and then returns to 31 March
   instead of sticking at the 28th for the rest of the subscription's life.

   IT HAS TO BE PASSED IN, not derived here, and that is the whole point of the
   fourth parameter. Deriving it from `start` only preserves the day within ONE
   call. A real advance is one call per request with a database write in
   between, so the next request reads back the clamped 28 February and derives
   28 from it: January 31 -> February 28 -> March 28, permanently. Supplying it
   from the stored anchor is what carries the day across that boundary.

   Falling back to the day of `start` when no anchor is given keeps the old
   behaviour for rows that predate the column, which is the correct default: it
   is exactly what the date already says, so nothing moves. */
function advanceBillingDate(start, billingCycle, notBefore, storedAnchorDay) {
  let d = new Date(start);
  const parsedAnchor = Number(storedAnchorDay);
  const anchorDay = Number.isInteger(parsedAnchor) && parsedAnchor >= 1 && parsedAnchor <= 31
    ? parsedAnchor
    : d.getUTCDate();
  let iterations = 0;
  while (d < notBefore && iterations < 1000) {
    iterations++;
    if (billingCycle === 'weekly') d = new Date(d.getTime() + 7 * 86400000);
    else if (billingCycle === 'yearly') d = addMonthsUTC(d, 12, anchorDay);
    else d = addMonthsUTC(d, 1, anchorDay);
  }
  return { date: d, advanced: iterations > 0 };
}

/** Midnight UTC today. Comparing against this rather than the current instant
 *  is what keeps a payment due TODAY in today's alerts: a date stored at
 *  midnight is already "past" by one minute after midnight, so comparing with
 *  `now` advanced it on the morning of the billing day and the alert vanished
 *  before the day it was warning about had even started. */
function startOfUtcDay(d = new Date()) {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}

function nextBillingDate(billingCycle) {
  const today = startOfUtcDay();
  const anchorDay = today.getUTCDate();
  if (billingCycle === 'weekly') return new Date(today.getTime() + 7 * 86400000).toISOString();
  if (billingCycle === 'yearly') return addMonthsUTC(today, 12, anchorDay).toISOString();
  return addMonthsUTC(today, 1, anchorDay).toISOString();
}

/* The day a new row renews on. Somebody charged on the 31st who adds it in
   February sends 28 February, the day of the next charge, and would be kept on
   the 28th for good. So the app may send the chosen day beside the date, and it
   counts only where the date is its clamped form: a month's last day, earlier
   than the day chosen. Anything else is ignored rather than refused. */
function chosenAnchorDay(billingDate, chosen) {
  const d = new Date(billingDate);
  const day = d.getUTCDate();
  const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  return Number.isInteger(chosen) && chosen > day && chosen <= 31 && day === last ? chosen : day;
}

function toMonthly(price, billingCycle) {
  if (billingCycle === 'weekly') return price * 52 / 12;
  if (billingCycle === 'yearly') return price / 12;
  return price;
}

/* A BILLING DATE THE CALENDAR DOES NOT HAVE MUST BE REFUSED, and `isNaN` does
   not refuse it. JavaScript ROLLS OVER instead of failing: `new Date(
   "2026-02-31")` is a perfectly valid Date object holding 3 MARCH, so an
   isNaN-only guard accepted 31 February, 31 April and 29 February in a
   non-leap year and silently stored a different day from the one submitted.
   Both this file's create and update routes had exactly that guard.

   The components are checked against a date built with Date.UTC rather than
   against `parsed`, so the answer does not depend on the server's timezone or
   on whether the client sent a bare `YYYY-MM-DD` or a full ISO instant. If the
   input carries no leading calendar date at all, behaviour is unchanged and
   only the isNaN check applies, so nothing that used to be accepted starts
   being refused. */
/* The two fields create and update used to take on trust. create capped the
   name and update did not, so a rename could store any length; category had no
   cap anywhere; and an unreadable trialEndDate reached Postgres and came back
   as a 500 instead of a 400 naming the field. */
function validateSubscriptionFields(category, trialEndDate) {
  /* 100, not the 40 the app's input now allows: custom categories had no cap
     before, so a stored one may be longer, and refusing it here would stop
     somebody editing a subscription they already have. */
  if (category != null && (typeof category !== 'string' || category.trim().length > 100)) {
    return 'Category must be under 100 characters';
  }
  if (trialEndDate && parseCalendarDateStrict(trialEndDate) === null) {
    return 'Invalid trial end date';
  }
  return null;
}

function parseCalendarDateStrict(input) {
  // Only text: `new Date(true)` and `new Date(-1)` are dates in 1970 and 1969.
  if (typeof input !== 'string') return null;
  const parsed = new Date(input);
  if (isNaN(parsed.getTime())) return null;
  // JavaScript reads years PostgreSQL refuses, which answered 500 instead of 400.
  if (parsed.getUTCFullYear() < 1900 || parsed.getUTCFullYear() > 9999) return null;
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(String(input).trim());
  if (m) {
    const y = Number(m[1]), mo = Number(m[2]), d = Number(m[3]);
    const probe = new Date(Date.UTC(y, mo - 1, d));
    if (probe.getUTCFullYear() !== y || probe.getUTCMonth() + 1 !== mo || probe.getUTCDate() !== d) return null;
  }
  return parsed;
}

/* WHAT A CANCELLATION ACTUALLY SAVED YOU, and the reason it is a COUNT of real
   charges rather than a rate times a duration.
   The tempting version is `monthlyPrice * monthsSinceCancelling`. It is wrong in
   exactly the way the calendar's phantom dots were wrong: it invents charges
   that never happened. A YEARLY subscription cancelled three months ago has
   avoided NOTHING yet, because the charge was not due. Saying it saved you a
   quarter of the annual price is a number about money that nobody could find on
   a statement, which is the one thing this product cannot do.
   So this counts the billing dates that WOULD have fallen in the band
   [cancelled_at, today] and multiplies by the price that was being charged. It
   ticks up on real billing days and it is checkable against a statement.
   THE BAND IS CLAMPED AT BOTH ENDS AND BOTH ENDS MATTER. Without the lower
   bound, a row whose next_billing_date was already stale when it was cancelled
   (which a PAUSED row can be, since alerts.list never advances one) would count
   charges from before you cancelled, crediting you for money you did pay.
   Without the upper bound it would count into the future, which is a projection
   dressed as a fact.
   IT IS DELIBERATELY NOT CONVERTED. The amount comes back in the row's OWN
   currency, per the rule in lib/currency-store.ts: a row is shown in the
   currency it was charged in, and only a TOTAL across rows needs one unit. */
function chargesAvoidedSince(sub, now) {
  const cancelledAt = sub.cancelled_at ? startOfUtcDay(new Date(sub.cancelled_at)) : null;
  const anchor = sub.next_billing_date ? startOfUtcDay(new Date(sub.next_billing_date)) : null;
  if (!cancelledAt || !anchor || isNaN(cancelledAt.getTime()) || isNaN(anchor.getTime())) {
    return { charges: 0, amount: 0 };
  }
  const today = startOfUtcDay(now);
  if (cancelledAt > today) return { charges: 0, amount: 0 };

  /* JUMP TO THE FIRST CHARGE ON OR AFTER THE CANCELLATION IN ONE CALL, rather
     than walking there. advanceBillingDate's `notBefore` does exactly this and
     loops internally, so it lands on the right day whatever the gap, and it
     keeps the PHASE: starting the walk at cancelled_at instead would move which
     day of the month the charges fall on.
     It matters because a stale anchor is a real state, not a hypothetical: a
     PAUSED row is never advanced by alerts.list, so a row paused for two years
     and then cancelled has an anchor two years behind. Walking that gap a week
     at a time could spend the whole loop ceiling before reaching the band and
     report zero for a count that is not zero. */
  let d = anchor;
  if (d < cancelledAt) {
    const jumped = advanceBillingDate(d, sub.billing_cycle, cancelledAt, sub.billing_anchor_day);
    d = startOfUtcDay(jumped.date);
    if (d < cancelledAt) return { charges: 0, amount: 0 };
  }

  let charges = 0;
  /* The ceiling bounds the band alone now, so 600 is over eleven years of
     WEEKLY charges, the densest cycle this app offers. It is not guarding
     against an unrecognised billing_cycle: measured, advanceBillingDate treats
     an unknown cycle as monthly, exactly as toMonthly does, so it advances
     rather than stalling. The real guard against a stall is the break below,
     and this is a bound on how long one request can spend counting. */
  while (d <= today && charges < 600) {
    charges++;
    const { date: next, advanced } = advanceBillingDate(
      d, sub.billing_cycle, new Date(d.getTime() + 86400000), sub.billing_anchor_day
    );
    /* A cycle that refuses to move would otherwise loop on the same day for as
       long as the ceiling allows, counting one charge per iteration. */
    if (!advanced || next <= d) break;
    d = startOfUtcDay(next);
  }
  const price = Number(sub.price) || 0;
  return { charges, amount: roundToCents(charges * price) };
}

// The price column is NUMERIC with no scale, so it will happily keep a figure
// like 6.944 that every screen then renders as 6.94. Rounding on the way in
// keeps the stored amount and the shown amount the same number. Clients
// sanitise the field too, but they are not the only writer and older builds
// are still out there, so this is where it has to hold.
function roundToCents(amount) {
  return Math.round(amount * 100) / 100;
}

function hasBonusPremium(u) {
  return !!u.bonus_premium_until && new Date(u.bonus_premium_until) > new Date();
}

function formatUser(u) {
  return {
    id: u.id, openId: u.open_id, email: u.email, name: u.name, role: u.role,
    isPaid: u.is_paid || hasBonusPremium(u),
    /* isPaid answers "does this account have Premium right now", which free
       Premium (the trial, a referral bonus) also makes true. hasPaidPlan
       answers "is there a purchase behind it". The purchase screen needs the
       second: a trial user is Premium and still has nothing to manage in
       Google Play, and a purchase is confirmed only when THIS turns true. */
    hasPaidPlan: !!u.is_paid,
    paidAt: u.paid_at, isVerified: u.is_verified,
    hasPassword: !!u.password_hash,
    referralCode: u.referral_code,
    hasRedeemedReferral: u.referred_by != null,
    bonusPremiumUntil: u.bonus_premium_until,
  };
}

/* Referral codes avoid visually ambiguous characters (0/O, 1/I/L).
 *
 * crypto.randomInt for the same reason generateCode above gives, and it was
 * using Math.random while that comment sat two screens away saying why not to.
 * A referral code is worth a free month, and Math.random's PRNG state is
 * recoverable from enough observed outputs, so somebody who can mint codes of
 * their own could narrow what other codes look like. Brute force was never the
 * exposure here (31^6 is about 887 million against a 60 per minute ceiling),
 * predictability was.
 *
 * randomInt is also unbiased, which Math.floor(Math.random() * n) is not once
 * n does not divide the range evenly. That part is cosmetic at this size and
 * comes free. */
function generateReferralCode() {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[crypto.randomInt(0, chars.length)];
  return code;
}

async function assignReferralCode(userId) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateReferralCode();
    try {
      // IS NULL makes this safe to call from a read path. Two concurrent loads
      // of the Refer a Friend screen would otherwise both write, and the
      // response from the losing one would hand back a code that is no longer
      // in the table. Here the loser writes nothing and returns the code that
      // actually landed. It also means this can never overwrite a code
      // somebody has already shared.
      const claimed = await pool.query(
        'UPDATE users SET referral_code = $1 WHERE id = $2 AND referral_code IS NULL RETURNING referral_code',
        [code, userId]
      );
      if (claimed.rowCount > 0) return claimed.rows[0].referral_code;
      const existing = await pool.query('SELECT referral_code FROM users WHERE id = $1', [userId]);
      return existing.rows[0]?.referral_code ?? null;
    } catch (err) {
      if (err.code !== '23505') throw err; // unique_violation on referral_code — retry with a new code
    }
  }
  throw new Error('Failed to assign a unique referral code');
}

// Grants the referrer 1 free month of Premium, stacking onto any remaining bonus time.
// How much bonus Premium one account can hold at once. This caps the total
// standing balance rather than counting referrals for life, so it is a rolling
// limit: as the bonus is spent, room to earn more opens up again. Someone with
// a large audience cannot turn the referral programme into a decade of free
// Premium, and someone who refers a friend a year is never shut out.
// Set REFERRAL_MAX_BONUS_MONTHS in Railway to change it without a deploy.
const REFERRAL_MAX_BONUS_MONTHS = (() => {
  const raw = process.env.REFERRAL_MAX_BONUS_MONTHS;
  if (raw == null || raw === '') return 12;
  /* ALL DIGITS, for the same reason FREE_SUBSCRIPTION_LIMIT insists on them,
     and the failure here is worse than the one that rule was written for.
     parseInt is lenient: "3.5.1" is 3 and "1e3" is 1, so a typo silently
     shrinks the ceiling. A NEGATIVE value is the dangerous one, because
     parseInt("-5") is -5 and -5 is truthy, so the old `|| 12` never fired.
     make_interval(months => -5) is five months in the PAST, LEAST picks it,
     and bonus_premium_until is written backwards for BOTH participants. That
     is not a cap granting less, it is a typo in a Railway variable deleting
     bonus Premium from everyone the next reward touches. */
  const n = /^\d+$/.test(raw.trim()) ? parseInt(raw, 10) : NaN;
  /* AN UPPER BOUND, because all-digits is not enough on its own. A long enough
     run of digits parses to something like 1e21, which is finite and greater
     than 1 and sails through, and then make_interval(months => 1e21) is not
     even a function signature Postgres has. A merely large one is worse,
     because it IS a valid call and answers `ERROR: timestamp out of range`,
     so every reward fails rather than one. Measured against PostgreSQL 16:
     1000000000 months throws.
     1200 is a hundred years, which is far past any real setting and leaves
     make_interval comfortably inside int4. */
  if (!Number.isSafeInteger(n) || n < 1 || n > 1200) {
    console.warn(`WARNING: REFERRAL_MAX_BONUS_MONTHS is "${raw}", which is not a whole number between 1 and 1200. Using 12.`);
    return 12;
  }
  return n;
})();

/* HOW MANY SUBSCRIPTIONS A FREE ACCOUNT MAY TRACK. Tunable from Railway without
   a code change, because it is a growth lever rather than a constant: the
   closest rival on the same store also caps at five, and moving it is the kind
   of thing worth trying against real signup numbers.
   IT IS CLAMPED AT 1 RATHER THAN 0. Zero is a coherent business model, free
   users get nothing, and it is also indistinguishable from an outage from
   inside the app: every add refused, no explanation that fits. If that is ever
   wanted it should be an explicit paywall rather than a limit of zero.
   AN UNPARSEABLE VALUE WARNS AND FALLS BACK rather than refusing to boot. A
   typo in a growth knob must not take the service down, which is the opposite
   of the JWT_SECRET decision and deliberately so: that one guards access, this
   one guards a product tier.
   THE CLIENT IS TOLD THIS NUMBER, via settings.get, rather than hardcoding its
   own copy. It used to hold `const FREE_LIMIT = 5` and this file's own notes
   claimed it did not, which is exactly the drift that makes a configurable
   limit dangerous instead of useful. */
/* A CEILING ON EVERY ROW ONE ACCOUNT CAN HOLD, cancelled included, for every
   account. The free limit above counts only active rows and only applies to
   free accounts, so a Premium account (and since the reverse trial every new
   account, free of charge) or a free one cycling create and cancel could grow
   the database without end, about 86,000 rows a day at the API rate limit.
   It also bounds a runaway client, which the offline queue makes thinkable.
   500 is far above any real person (the funnel has never seen anyone near 50)
   and a constant on purpose: it guards the service, not a product tier. */
const MAX_SUBSCRIPTIONS_PER_ACCOUNT = 500;

const FREE_SUBSCRIPTION_LIMIT = (() => {
  const raw = process.env.FREE_SUBSCRIPTION_LIMIT;
  if (raw == null || raw === '') return 5;
  /* ALL DIGITS, rather than trusting parseInt, which is lenient in a way that
     matters here: parseInt("3.5.1") is 3 and parseInt("1e3") is 1, so a typo
     becomes a SMALLER limit silently and every free user loses slots they had.
     Found by a test written against this function rather than by reading it. */
  const n = /^\d+$/.test(raw.trim()) ? parseInt(raw, 10) : NaN;
  if (!Number.isFinite(n) || n < 1) {
    console.warn(`WARNING: FREE_SUBSCRIPTION_LIMIT is "${raw}", which is not a whole number >= 1. Using 5.`);
    return 5;
  }
  return n;
})();

/* THE REVERSE TRIAL, the owner's choice on 2026-11-07: every NEW account gets
   this many days of Premium, with no card, and drops back to the free tier
   unless it subscribes. It is written into bonus_premium_until, the field the
   referral reward already uses, so every Premium check on this server (they
   all read `is_paid OR bonus_premium_until > NOW()`) covers it without being
   touched, and a referral redeemed during the trial stacks after it, because
   rewardReferral extends from GREATEST(existing, NOW()).
   trial_started_at marks the accounts that got it, so the funnel can count
   the cohort whose conversion decides whether this stays.
   0 TURNS IT OFF, deliberately allowed here unlike the free limit: no trial is
   a coherent product, and switching it off must not need a deploy. A typo
   warns and falls back to 14, never to 0 and never to a bigger grant.
   Only accounts created after the deploy get it; nothing is backfilled. */
const PREMIUM_TRIAL_DAYS = (() => {
  const raw = process.env.PREMIUM_TRIAL_DAYS;
  if (raw == null || raw === '') return 14;
  const n = /^\d+$/.test(raw.trim()) ? parseInt(raw, 10) : NaN;
  if (!Number.isFinite(n) || n > 90) {
    console.warn(`WARNING: PREMIUM_TRIAL_DAYS is "${raw}", which is not a whole number from 0 to 90. Using 14.`);
    return 14;
  }
  return n;
})();
/* The two values a new account's row gets for the trial, as SQL, with the
   trial length bound as parameter $n. 0 days inserts two NULLs. */
const trialValuesSql = (n) =>
  `CASE WHEN $${n}::int > 0 THEN NOW() + make_interval(days => $${n}::int) END, ` +
  `CASE WHEN $${n}::int > 0 THEN NOW() END`;

// Both sides, which is what the app has always promised and never delivered.
// "Give a month, get a month" is the screen's own title, the description says
// "you both get 1 month of Premium free", and the share message a friend
// receives says "we both get 1 month". Only the referrer was ever credited,
// so the person being recruited, the new user, got nothing.
//
// The flag is claimed first and the WHERE clause is the lock: only the call
// that actually flips referral_rewarded goes on to grant anything, so a double
// tap or a retried request cannot hand out two free months. If the process
// dies between the two statements the reward is lost rather than doubled,
// which is the safer direction for this to fail in.
/* THE FREE CAP HELD AGAINST ONE REQUEST AT A TIME, NOT AGAINST SEVERAL. The
   count and the insert were separate statements, so parallel requests from one
   account all read four rows and all inserted: a free account could hold more
   than the limit by firing creates (or restores) at once. Both paths now run
   their count and their write inside one transaction holding a per account
   advisory lock, so a second request waits for the first to commit and then
   counts its row. The lock is per USER, so nobody else's request ever waits.
   `db` is the checked out client: a pool.query inside here would run on a
   different connection, outside the lock, and protect nothing. */
const SUBSCRIPTION_LIMIT_LOCK = 4242;
async function withSubscriptionLimitLock(userId, fn) {
  const client = await pool.connect();
  let broken;
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock($1::int, $2::int)', [SUBSCRIPTION_LIMIT_LOCK, userId]);
    const out = await fn(client);
    await client.query('COMMIT');
    return out;
  } catch (err) {
    /* A ROLLBACK that fails means the connection itself is gone. Handing it
       back to the pool would give the next request a dead connection, so it is
       released WITH the error, which tells pg to destroy it instead. */
    await client.query('ROLLBACK').catch((e) => { broken = e; });
    throw err;
  } finally {
    client.release(broken);
  }
}

async function rewardReferral(referrerId, referredId) {
  const client = await pool.connect();
  let broken;
  try {
    await client.query('BEGIN');

    const claimed = await client.query(
      'UPDATE users SET referral_rewarded = TRUE WHERE id = $1 AND referral_rewarded = FALSE RETURNING id',
      [referredId]
    );
    if (claimed.rowCount === 0) {
      await client.query('ROLLBACK');
      return [];
    }

    /* LOCKED IN A CONSISTENT ORDER, by id, so two referrals that happen to
       share a participant queue behind each other instead of deadlocking.
       Reading here also captures the expiry BEFORE the update, which is the
       only way to say how much time was really added. */
    const before = await client.query(
      `SELECT id, email, language, bonus_premium_until
         FROM users WHERE id = ANY($1::int[]) ORDER BY id FOR UPDATE`,
      [[referrerId, referredId]]
    );

    /* GREATEST ON THE OUTSIDE IS THE FIX, and it is not cosmetic. LEAST alone
       is a cap that can point BACKWARDS: when an existing expiry already sits
       beyond the ceiling, LEAST picks the ceiling and SHORTENS access somebody
       earned. The comment that used to stand here said "Someone already at the
       ceiling keeps what they have rather than losing any of it", which is the
       opposite of what the code did, and the fourth time in this repository a
       comment has described an intention rather than the behaviour.
       It bites hardest when the ceiling MOVES: lowering
       REFERRAL_MAX_BONUS_MONTHS in Railway would otherwise reach back on the
       next reward and cut every balance above the new value.
       GREATEST on the inside is unchanged and is what makes rewards STACK: a
       second referral extends an unexpired bonus rather than restarting it,
       and an expired one starts fresh from today. */
    const after = await client.query(
      `UPDATE users SET bonus_premium_until = GREATEST(
         COALESCE(bonus_premium_until, NOW()),
         LEAST(
           GREATEST(COALESCE(bonus_premium_until, NOW()), NOW()) + INTERVAL '30 days',
           NOW() + make_interval(months => $2)
         )
       )
       WHERE id = ANY($1::int[])
       RETURNING id, bonus_premium_until, NOW() AS server_now`,
      [[referrerId, referredId], REFERRAL_MAX_BONUS_MONTHS]
    );

    await client.query('COMMIT');

    /* NOW() is the TRANSACTION's clock rather than the JS process's, so the
       granted figure cannot drift with the gap between them. */
    const fresh = new Map(after.rows.map((r) => [r.id, r]));
    const results = [];
    for (const row of before.rows) {
      const next = fresh.get(row.id);
      if (!next) continue;
      const now = new Date(next.server_now).getTime();
      const had = row.bonus_premium_until ? new Date(row.bonus_premium_until).getTime() : 0;
      const base = Math.max(had, now);
      const until = new Date(next.bonus_premium_until).getTime();
      results.push({
        userId: row.id,
        email: row.email,
        language: row.language === 'de' ? 'de' : 'en',
        grantedDays: Math.max(0, Math.round((until - base) / 86400000)),
        expiresAt: new Date(until),
        role: row.id === referrerId ? 'referrer' : 'friend',
      });
    }

    /* SENT FROM IN HERE rather than from the two call sites, so a third caller
       cannot forget it, which is the same reason buildTips filters inside
       itself. After COMMIT, never awaited, every failure swallowed: the reward
       is already durable and a Brevo outage must not undo it or fail the
       request that earned it.
       ZERO DAYS SENDS NOTHING. At the balance cap the grant really is nothing,
       and "you earned 0 days of Premium" is a worse message than silence. */
    for (const r of results) {
      if (r.grantedDays > 0 && r.email) {
        sendReferralRewardEmail(r).catch((e) => console.error('Referral reward email failed:', logSafe(e)));
      }
    }
    return results;
  } catch (e) {
    // Destroyed rather than reused if even the ROLLBACK fails, as above.
    await client.query('ROLLBACK').catch((err) => { broken = err; });
    reportServerError(e, 'rewardReferral');
    /* SWALLOWED ON PURPOSE, and this is a real trade rather than laziness.
       Throwing would 500 the verification that triggered it, and the client
       would then retry into `if (user.is_verified) return ...`, which succeeds
       without ever reaching the reward again. So throwing loses the reward AND
       breaks the screen. Rolling back leaves referral_rewarded unclaimed, and
       the reconciliation in referrals.me picks it up the next time the referral
       screen is opened. */
    console.error('Referral reward failed, claim rolled back and left retryable:', e.message);
    return [];
  } finally {
    client.release(broken);
  }
}

/* The nine codes lib/currency-store.ts actually offers. An unknown code is a
   CLIENT bug rather than something a user can do, so it falls back to the
   user's settings currency instead of being stored and poisoning the row. */
const SUPPORTED_CURRENCIES = new Set(['USD', 'EUR', 'GBP', 'BRL', 'CAD', 'AUD', 'JPY', 'MXN', 'INR']);

async function resolveCurrency(userId, supplied) {
  if (typeof supplied === 'string' && SUPPORTED_CURRENCIES.has(supplied.toUpperCase())) {
    return supplied.toUpperCase();
  }
  const r = await pool.query('SELECT currency FROM user_settings WHERE user_id = $1', [userId]);
  const fromSettings = r.rows[0]?.currency;
  return SUPPORTED_CURRENCIES.has(String(fromSettings).toUpperCase())
    ? String(fromSettings).toUpperCase()
    : 'USD';
}

function formatSub(s) {
  return {
    id: s.id,
    user_id: s.user_id,
    name: s.name,
    price: parseFloat(s.price),
    billingCycle: s.billing_cycle,
    category: s.category,
    nextBillingDate: s.next_billing_date,
    trialEndDate: s.trial_end_date || null,
    /* The calendar projects future renewals from nextBillingDate, so it needs
       the same anchor the server advances with or the two disagree about which
       day a month-end subscription falls on. SMALLINT comes back as a number
       from node-postgres, but this endpoint is not the only writer and an
       absent column must read as absent rather than as NaN. */
    billingAnchorDay: Number.isInteger(Number(s.billing_anchor_day)) ? Number(s.billing_anchor_day) : null,
    /* The currency this price was ENTERED in, which is not necessarily the one
       the app is currently displaying. Absent only for a row written before
       the column existed and before initDB's backfill ran, so a reader must
       still handle null rather than assume. */
    currency: s.currency || null,
    created_at: s.created_at,
    isActive: s.is_active ?? true,
    /* Null for a live row, which is every row subscriptions.list returns. It is
       carried anyway so one shape serves both that endpoint and
       subscriptions.cancelled, rather than a second row type to keep in step. */
    cancelledAt: s.cancelled_at || null,
    /* Lets the app match a subscription it kept while offline to the row the
       server saved, so it is shown once. Null for every row it did not send. */
    clientRef: s.client_ref || null,
  };
}

function formatNotification(n) {
  return {
    id: n.id,
    title: n.title,
    message: n.message,
    type: n.type || 'info',
    read: n.is_read,
    createdAt: n.created_at,
  };
}

// ── Auth ──────────────────────────────────────────────────────────────────────

/* THE single server side password rule. Registration, password reset and the
 * authenticated password change all call this, and the point of the comment is
 * that they did not: /api/auth/profile hashed whatever newPassword it was
 * handed, so the one path that requires proving you know the current password
 * was also the one path with no rules at all. Somebody could satisfy the
 * strength rules at registration and immediately replace the password with "a".
 * Nothing errored, nothing logged, and the account was left weaker than the
 * signup form allows.
 *
 * ANY NEW CALLER GOES THROUGH HERE. A second copy of these rules is how the
 * three paths drifted in the first place.
 *
 * NOT called on login, deliberately, and this is the one place where adding the
 * check would be a bug: it would lock out every existing user whose password
 * predates a rule, and their password is correct. Validation belongs where a
 * password is CREATED. */
function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8) return 'Password must be at least 8 characters.';
  /* bcrypt hashes at most 72 BYTES and silently ignores the rest, so without
     this a 200 character passphrase is really its first 72 bytes and two
     different passphrases sharing that prefix both authenticate. Bytes, not
     characters: this is UTF-8, so an emoji is four bytes and an umlaut two, and
     `password.length` would let a 40 character German or emoji password through
     while bcrypt quietly truncated it. Rejecting is better than truncating
     silently, because the user believes they chose the longer one. */
  if (Buffer.byteLength(password, 'utf8') > 72) {
    return 'Password must be 72 bytes or fewer. Accented characters and emoji count as more than one byte each.';
  }
  if (!/[A-Z]/.test(password)) return 'Password must contain at least one uppercase letter.';
  if (!/[0-9]/.test(password)) return 'Password must contain at least one number.';
  return null;
}

/* SIGNUP AND CODE EMAIL LIMITS, 2026-11-12, from a security checklist the
   owner sent. None of these was a way into anybody's account; each was a way
   to use this server against somebody else, or against its own mail.
   1. register took ANY value as an email. Not a string and it threw, a 500 and
      a Sentry event per request; any string at all became an account and was
      sent a verification email through Brevo. Bounces from made up addresses
      are what get a sending account throttled, and Brevo carries every code
      and reset email this product sends.
   2. One address could be sent code emails without limit. emailLimiter is per
      IP, so forgot-password for a stranger's address, or resend-verification on
      an account registered under it, could fill one inbox from rotated
      addresses. takeCodeEmail caps it per ADDRESS, one budget shared by the
      verification, resend and reset emails, so an inbox gets at most five
      Trimio code emails an hour however they are asked for.
   Only NEW accounts get the format check. Login and reset take the type and
   length guard alone, so an account registered before this existed can still
   sign in and reset its password. */
const EMAIL_MAX_LENGTH = 254;

function cleanEmail(value) {
  if (typeof value !== 'string') return null;
  const email = value.trim().toLowerCase();
  return email && email.length <= EMAIL_MAX_LENGTH ? email : null;
}

// Deliberately loose: one @, a local part, and a domain with a dot in it.
function isPlausibleEmail(email) {
  return /^[^\s@]{1,64}@[^\s@.]+(\.[^\s@.]+)+$/.test(email);
}

/* Records a code email and answers whether it may go. Called only for an
   address that HAS an account, so filling the map to push somebody's entry out
   would take ten thousand real accounts. In memory like loginFailures: a
   restart forgets the counts, which only ever allows a few more emails. */
const CODE_EMAILS_PER_HOUR = 5;
const CODE_EMAIL_WINDOW_MS = 60 * 60 * 1000;
const CODE_EMAIL_MAP_LIMIT = 10000;
const codeEmailsSent = new Map();

/* A CEILING ON VERIFICATION EMAILS FOR THE WHOLE SERVICE, added 2026-11-24.
   takeCodeEmail caps each address and the limiters cap each IP, but nothing
   capped the total: somebody with enough IP addresses could sign up thousands
   of made up addresses, and every one sends a code email that bounces. That
   spends the Brevo quota and, worse, a high bounce rate can get the Brevo
   account suspended, which stops every Trimio email, reminders included. Only
   emails to UNVERIFIED addresses count (signup and resend); a reset goes to an
   account that exists and is already capped per address. Real signups run at a
   handful a day, so 150 in 24 hours is far above normal and far below what
   hurts. Reaching it is reported once per window. In memory like the others: a
   restart resets it, which only ever allows a few more. */
const VERIFICATION_EMAILS_PER_DAY = 150;
const VERIFICATION_EMAIL_WINDOW_MS = 24 * 60 * 60 * 1000;
let verificationEmailWindow = { first: 0, count: 0, reported: false };
function takeVerificationEmailBudget(now = Date.now()) {
  if (now - verificationEmailWindow.first >= VERIFICATION_EMAIL_WINDOW_MS) {
    verificationEmailWindow = { first: now, count: 0, reported: false };
  }
  const w = verificationEmailWindow;
  if (w.count >= VERIFICATION_EMAILS_PER_DAY) {
    if (!w.reported) {
      w.reported = true;
      console.error(`Verification email ceiling reached: ${VERIFICATION_EMAILS_PER_DAY} in 24 hours, holding the rest`);
      reportServerError(new Error('Verification email ceiling reached'), 'takeVerificationEmailBudget');
    }
    return false;
  }
  w.count += 1;
  return true;
}

function takeCodeEmail(email, now = Date.now()) {
  const entry = codeEmailsSent.get(email);
  if (entry && now - entry.first < CODE_EMAIL_WINDOW_MS) {
    if (entry.count >= CODE_EMAILS_PER_HOUR) return false;
    entry.count += 1;
    return true;
  }
  if (codeEmailsSent.size >= CODE_EMAIL_MAP_LIMIT) {
    for (const [key, value] of codeEmailsSent) {
      if (now - value.first >= CODE_EMAIL_WINDOW_MS) codeEmailsSent.delete(key);
    }
    if (codeEmailsSent.size >= CODE_EMAIL_MAP_LIMIT) codeEmailsSent.delete(codeEmailsSent.keys().next().value);
  }
  codeEmailsSent.set(email, { count: 1, first: now });
  return true;
}

app.post('/api/auth/register', async (req, res) => {
  try {
    const { password, name } = req.body;
    if (req.body.email == null || req.body.email === '' || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    const email = cleanEmail(req.body.email);
    if (!email || !isPlausibleEmail(email)) return res.status(400).json({ error: 'Please enter a valid email address' });
    const pwError = validatePassword(password);
    if (pwError) return res.status(400).json({ error: pwError });
    if (name != null && (typeof name !== 'string' || name.trim().length > 80)) {
      return res.status(400).json({ error: 'Name must be under 80 characters' });
    }

    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) return res.status(400).json({ error: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 10);
    const openId = generateOpenId();

    const result = await pool.query(
      `INSERT INTO users (open_id, email, name, password_hash, bonus_premium_until, trial_started_at)
       VALUES ($1, $2, $3, $4, ${trialValuesSql(5)}) RETURNING *`,
      [openId, email, name || null, passwordHash, PREMIUM_TRIAL_DAYS]
    );
    const user = result.rows[0];
    user.referral_code = await assignReferralCode(user.id);

    await pool.query(
      'INSERT INTO notifications (user_id, title, message, type) VALUES ($1, $2, $3, $4)',
      [user.id, NOTIFICATION_TEXT[languageOf(req)].welcomeTitle, NOTIFICATION_TEXT[languageOf(req)].welcomeBody, 'info']
    );
    await pool.query('INSERT INTO notification_preferences (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [user.id]);
    await pool.query('INSERT INTO user_settings (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [user.id]);

    const code = generateCode();
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await pool.query('UPDATE users SET verification_token = $1, verification_expires = $2, verification_attempts = 0 WHERE id = $3', [hashToken(code), expires, user.id]);
    recordLanguage(user.id, req);
    if (takeCodeEmail(email) && takeVerificationEmailBudget()) {
      await sendVerificationEmail(email, code, languageOf(req)).catch(e => console.error('Email send failed:', logSafe(e)));
    }

    const { accessToken, refreshToken } = await issueTokens(user.id);
    res.json({ token: accessToken, refreshToken, user: formatUser(user) });
  } catch (err) {
    // Two sign ups for one address at the same moment: the check above passed for
    // both and the UNIQUE column refused the second, which is this same answer.
    if (err.code === '23505' && err.constraint === 'users_email_key') {
      return res.status(400).json({ error: 'Email already registered' });
    }
    handleError(err, res);
  }
});

/* FAILED LOGINS COUNT AGAINST THE ACCOUNT, NOT ONLY AGAINST THE ADDRESS.
   loginLimiter is per IP, so somebody guessing one person's password from many
   addresses was bounded by nothing. After LOGIN_MAX_FAILURES wrong passwords for
   one email inside LOGIN_LOCK_MS, that email is refused for the rest of the
   window, with the same 429 text the IP limiter uses.
   Counted by the typed email whether or not an account exists, so the refusal
   reveals nothing about which addresses are registered.
   The trade, accepted on purpose: a stranger can lock a real person out for 15
   minutes by typing wrong passwords. Google sign in and the password reset both
   still work, and a successful reset clears the count.
   Held in memory, like resetAttempts: a restart forgets the counts, which only
   ever gives a guesser a few more tries. Pruned so random addresses cannot grow
   it without bound. */
const LOGIN_MAX_FAILURES = 10;
const LOGIN_LOCK_MS = 15 * 60 * 1000;
const LOGIN_MAP_LIMIT = 10000;
const loginFailures = new Map();

function loginLocked(email, now = Date.now()) {
  const entry = loginFailures.get(email);
  if (!entry) return false;
  if (now - entry.first >= LOGIN_LOCK_MS) {
    loginFailures.delete(email);
    return false;
  }
  return entry.count >= LOGIN_MAX_FAILURES;
}

function noteLoginFailure(email, now = Date.now()) {
  const entry = loginFailures.get(email);
  if (entry && now - entry.first < LOGIN_LOCK_MS) {
    entry.count += 1;
    return;
  }
  if (loginFailures.size >= LOGIN_MAP_LIMIT) {
    for (const [key, value] of loginFailures) {
      if (now - value.first >= LOGIN_LOCK_MS) loginFailures.delete(key);
    }
    // Still full of live entries: drop the oldest rather than grow.
    if (loginFailures.size >= LOGIN_MAP_LIMIT) loginFailures.delete(loginFailures.keys().next().value);
  }
  loginFailures.set(email, { count: 1, first: now });
}

app.post('/api/auth/login', async (req, res) => {
  try {
    const { password } = req.body;
    const email = cleanEmail(req.body.email);
    if (!email || typeof password !== 'string' || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    if (loginLocked(email)) return res.status(429).json({ error: 'Too many attempts. Please try again in 15 minutes.' });
    /* RESERVED BEFORE THE FIRST AWAIT, and counted as a failure until it proves
       otherwise. Noted after bcrypt, a burst of parallel guesses all passed the
       check above before any of them had counted: 60 concurrent wrong
       passwords were all compared against a lock of 10 (measured 2026-11-17).
       Check and note now run in one synchronous step, so the eleventh request
       in a burst is refused whatever the timing. A success clears it below. */
    noteLoginFailure(email);

    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    if (!user || !user.password_hash || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    loginFailures.delete(email);

    const { accessToken, refreshToken } = await issueTokens(user.id);
    res.json({ token: accessToken, refreshToken, user: formatUser(user) });
  } catch (err) {
    handleError(err, res);
  }
});

app.post('/api/auth/google', async (req, res) => {
  try {
    if (GOOGLE_CLIENT_IDS.length === 0) return res.status(503).json({ error: 'Google sign-in is not configured' });
    const { idToken } = req.body;
    if (!idToken) return res.status(400).json({ error: 'idToken required' });

    let payload;
    try {
      payload = await verifyGoogleIdToken(idToken);
    } catch {
      return res.status(401).json({ error: 'Invalid Google token' });
    }
    if (!payload?.email_verified) return res.status(401).json({ error: 'Google account email is not verified' });
    const email = payload.email.trim().toLowerCase();
    const googleId = payload.sub;

    let result = await pool.query('SELECT * FROM users WHERE google_id = $1', [googleId]);
    let user = result.rows[0];

    if (!user) {
      // Link to an existing email/password account rather than creating a duplicate.
      result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
      user = result.rows[0];
      if (user) {
        /* AN UNVERIFIED PASSWORD ON THIS ADDRESS WAS SET BY SOMEBODY WHO NEVER
           PROVED THEY OWN IT. Registration does not require verification, so
           anyone can create an account under another person's email and choose
           its password. When the real owner later signs in with Google, this
           links Google onto that account, and the stranger's password used to
           keep working: they could read every subscription the owner then
           tracked. Google has just proved ownership, so a password that never
           did is dropped, along with any session it opened. A VERIFIED password
           proved ownership through the code email, so it stays. */
        if (!user.is_verified && user.password_hash) {
          await pool.query(
            'UPDATE users SET google_id = $1, is_verified = TRUE, password_hash = NULL, refresh_token_hash = NULL, refresh_token_expires = NULL WHERE id = $2',
            [googleId, user.id]
          );
          await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1', [user.id]);
          user.password_hash = null;
        } else {
          await pool.query('UPDATE users SET google_id = $1, is_verified = TRUE WHERE id = $2', [googleId, user.id]);
        }
        user.google_id = googleId;
        user.is_verified = true;
      }
    }

    if (!user) {
      const openId = generateOpenId();
      const insertResult = await pool.query(
        `INSERT INTO users (open_id, email, name, password_hash, google_id, is_verified, bonus_premium_until, trial_started_at)
         VALUES ($1, $2, $3, NULL, $4, TRUE, ${trialValuesSql(5)}) RETURNING *`,
        [openId, email, payload.name || null, googleId, PREMIUM_TRIAL_DAYS]
      );
      user = insertResult.rows[0];
      user.referral_code = await assignReferralCode(user.id);

      await pool.query(
        'INSERT INTO notifications (user_id, title, message, type) VALUES ($1, $2, $3, $4)',
        [user.id, NOTIFICATION_TEXT[languageOf(req)].welcomeTitle, NOTIFICATION_TEXT[languageOf(req)].welcomeBody, 'info']
      );
      await pool.query('INSERT INTO notification_preferences (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [user.id]);
      await pool.query('INSERT INTO user_settings (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [user.id]);
    }

    /* Outside the `if (!user)` block on purpose, so it covers a returning
       Google user too. This is the only account path that never reaches
       /register and never needs verify-email, so it was the one path where
       users.language stayed NULL, which reads as English on the referral
       reward email. recordLanguage no-ops when the value has not changed. */
    recordLanguage(user.id, req);

    const { accessToken, refreshToken } = await issueTokens(user.id);
    res.json({ token: accessToken, refreshToken, user: formatUser(user) });
  } catch (err) {
    handleError(err, res);
  }
});

app.post('/api/auth/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;
    // A string, or hashToken throws: an unauthenticated 500 and a Sentry event.
    if (typeof refreshToken !== 'string' || !refreshToken) return res.status(400).json({ error: 'Refresh token required' });

    const hash = hashToken(refreshToken);
    /* The presented token is consumed and its replacement written in ONE
       transaction: if writing the new one fails, the old one is still there
       and the app, which reads a 5xx as "try again later", is not signed out
       by a token the server already threw away. */
    const client = await pool.connect();
    let issued = null;
    let broken;
    try {
      await client.query('BEGIN');
      const used = await client.query(
        'DELETE FROM refresh_tokens WHERE token_hash = $1 RETURNING user_id, expires_at',
        [hash]
      );
      let row = used.rows[0];
      if (!row) {
        // A token from before refresh_tokens existed: accepted once, then moved.
        const legacy = await client.query(
          `UPDATE users u SET refresh_token_hash = NULL, refresh_token_expires = NULL
             FROM (SELECT id, refresh_token_expires FROM users WHERE refresh_token_hash = $1) old
            WHERE u.id = old.id
        RETURNING u.id AS user_id, old.refresh_token_expires AS expires_at`,
          [hash]
        );
        row = legacy.rows[0];
      }
      if (row && row.expires_at && new Date(row.expires_at) >= new Date()) {
        issued = await issueTokens(row.user_id, client);
        /* Remembered once rotated, so the same token presented again is
           recognised. Written from this process's clock, like the comparison. */
        await client.query(
          'INSERT INTO spent_refresh_tokens (token_hash, user_id, spent_at, successor_hash) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING',
          [hash, row.user_id, new Date(), hashToken(issued.refreshToken)]
        );
        await client.query(
          "DELETE FROM spent_refresh_tokens WHERE user_id = $1 AND spent_at < NOW() - INTERVAL '90 days'",
          [row.user_id]
        );
      } else if (!row) {
        /* A TOKEN ALREADY ROTATED, PRESENTED AGAIN. Two honest or hostile
           stories fit, and the replacement tells them apart (2026-12-27).
           THE ANSWER WAS LOST: the phone's request got through and the reply
           did not (a tunnel, a deploy, the app killed), so it still holds the
           old token and nobody has ever used the new one. That used to be a
           401, which signs the person out and drops additions waiting offline,
           and after 60 seconds it ended every session of the account. Now the
           unused replacement is withdrawn and a fresh one issued in its place.
           THE TOKEN WAS COPIED: the replacement has been used, so two holders
           exist, and every session ends (audit 2026-12-15). A thief who presents
           the copy while the replacement is still unused gets a session until
           the owner's phone presents the withdrawn replacement, which ends them
           all at once, with no grace: a withdrawn token in use is two holders.
           FOR UPDATE, so two retries of one token queue up instead of the
           second reading the first as a theft. */
        const REUSE_GRACE_MS = 60 * 1000;
        const WITHDRAWN = 'withdrawn';
        const spent = await client.query('SELECT user_id, spent_at, successor_hash FROM spent_refresh_tokens WHERE token_hash = $1 FOR UPDATE', [hash]);
        const was = spent.rows[0];
        const unused = was && was.successor_hash
          ? await client.query('DELETE FROM refresh_tokens WHERE token_hash = $1 AND user_id = $2 RETURNING expires_at', [was.successor_hash, was.user_id])
          : { rows: [] };
        if (unused.rows[0] && new Date(unused.rows[0].expires_at) >= new Date()) {
          issued = await issueTokens(was.user_id, client);
          await client.query(
            'INSERT INTO spent_refresh_tokens (token_hash, user_id, spent_at, successor_hash) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING',
            [was.successor_hash, was.user_id, new Date(), WITHDRAWN]
          );
          await client.query(
            'UPDATE spent_refresh_tokens SET successor_hash = $1 WHERE token_hash = $2',
            [hashToken(issued.refreshToken), hash]
          );
        } else if (was && (was.successor_hash === WITHDRAWN || Date.now() - new Date(was.spent_at).getTime() > REUSE_GRACE_MS)) {
          await client.query('DELETE FROM refresh_tokens WHERE user_id = $1', [was.user_id]);
          await client.query(
            'UPDATE users SET sessions_revoked_at = $1, refresh_token_hash = NULL, refresh_token_expires = NULL WHERE id = $2',
            [new Date(), was.user_id]
          );
        }
      }
      await client.query('COMMIT');
    } catch (e) {
      // A connection that cannot even roll back is thrown away, not reused.
      await client.query('ROLLBACK').catch((err) => { broken = err; });
      throw e;
    } finally {
      client.release(broken);
    }
    if (!issued) return res.status(401).json({ error: 'Invalid or expired refresh token' });
    res.json({ token: issued.accessToken, refreshToken: issued.refreshToken });
  } catch (err) {
    handleError(err, res);
  }
});

app.post('/api/auth/logout', authMiddleware, async (req, res) => {
  try {
    /* This device's session only, when the app says which one it is. An app
       from before per session tokens sends no body, and gets what logout always
       meant for it: every session of the account ends. */
    const { refreshToken } = req.body || {};
    if (typeof refreshToken === 'string' && refreshToken) {
      await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1 AND token_hash = $2', [req.userId, hashToken(refreshToken)]);
    } else {
      await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1', [req.userId]);
    }
    await pool.query('UPDATE users SET refresh_token_hash = NULL, refresh_token_expires = NULL WHERE id = $1', [req.userId]);
    res.json({ success: true });
  } catch (err) {
    handleError(err, res);
  }
});

app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.userId]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });
    /* The renewal reminder and win-back emails are sent by a cron, with no
       request and so no Accept-Language, which leaves users.language as the
       only signal. Every account created before 2026-09-30 has it NULL, and
       NULL reads as English, so without this the German emails would reach
       almost nobody who exists today. The app calls /auth/me on every launch
       with a session, which makes this the one place that backfills everybody
       on their next open. recordLanguage only writes when the value changed. */
    recordLanguage(req.userId, req);
    const user = result.rows[0];
    /* Not awaited: a slow RevenueCat must not hold the launch, and an outage changes
       nothing and is asked again at the next one. */
    if (premiumOverdue(user)) {
      syncPremiumFromRevenueCat(user.open_id).then(
        (outcome) => console.log(`[revenuecat] paid period over with no event for ${user.open_id}: ${outcome}`),
        (e) => console.error(`[revenuecat] overdue check failed for ${user.open_id}:`, e.message)
      );
    }
    res.json(formatUser(user));
  } catch (err) {
    handleError(err, res);
  }
});

app.patch('/api/auth/profile', authMiddleware, async (req, res) => {
  try {
    const { name, currentPassword, newPassword } = req.body;
    // The same cap registration applies; this path had none.
    if (name != null && (typeof name !== 'string' || name.trim().length > 80)) {
      return res.status(400).json({ error: 'Name must be under 80 characters' });
    }
    let session = null;
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.userId]);
    const user = result.rows[0];
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (newPassword) {
      if (typeof currentPassword !== 'string' || !currentPassword) return res.status(400).json({ error: 'Current password required' });
      /* THE SAME GUESS LIMIT AS LOGIN, on the same counter. This is the same
         secret, and it had no limit at all: somebody holding a stolen access
         token, good for an hour, could try current passwords as fast as bcrypt
         allowed, and the first right one let them set a new password and, via
         the session rotation below, lock the owner out. Sharing loginFailures
         means guesses here and at /login add up to one budget per account. */
      const failureKey = user.email || `id:${user.id}`;
      if (loginLocked(failureKey)) return res.status(429).json({ error: 'Too many attempts. Please try again in 15 minutes.' });
      // Reserved before the await, as at /login, so a burst cannot all pass.
      noteLoginFailure(failureKey);
      const valid = user.password_hash && (await bcrypt.compare(currentPassword, user.password_hash));
      if (!valid) {
        return res.status(400).json({ error: 'Current password is incorrect' });
      }
      /* The same rule registration and reset use. This call is the fix: the
         strength check was missing here and nowhere else, which made the
         authenticated path the weakest of the three. Checked AFTER the current
         password, so a wrong current password cannot be told apart from a weak
         new one by the error it returns. */
      const pwError = validatePassword(newPassword);
      if (pwError) return res.status(400).json({ error: pwError });
      const hash = await bcrypt.hash(newPassword, 10);
      await pool.query('UPDATE users SET password_hash = $1, sessions_revoked_at = $3 WHERE id = $2', [hash, req.userId, new Date()]);
      /* A NEW PASSWORD ENDS EVERY OTHER SESSION. Changing it is what somebody
         does when they think the account is in someone else's hands, and the
         old refresh token used to survive it for its full 90 days. Every
         session of the account is deleted, so whoever held one is refused on
         their next refresh, and this device gets a new pair. */
      await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1', [req.userId]);
      await pool.query('UPDATE users SET refresh_token_hash = NULL, refresh_token_expires = NULL WHERE id = $1', [req.userId]);
      session = await issueTokens(req.userId);
      loginFailures.delete(failureKey);
    }

    if (name !== undefined) {
      await pool.query('UPDATE users SET name = $1 WHERE id = $2', [name || null, req.userId]);
    }

    const updated = await pool.query('SELECT * FROM users WHERE id = $1', [req.userId]);
    // `session` only after a password change, so a name save still answers a
    // plain user that the screen can store as is.
    res.json(session ? { ...formatUser(updated.rows[0]), session: { token: session.accessToken, refreshToken: session.refreshToken } } : formatUser(updated.rows[0]));
  } catch (err) {
    handleError(err, res);
  }
});

const VERIFY_MAX_ATTEMPTS = 5;

app.post('/api/auth/verify-email', authMiddleware, async (req, res) => {
  try {
    const { code } = req.body;
    if (!code) return res.status(400).json({ error: 'Code required' });
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.userId]);
    const user = result.rows[0];
    if (!user) return res.status(404).json({ error: 'User not found' });
    recordLanguage(req.userId, req);
    /* AN EARLY RETURN THAT SKIPS THE REWARD IS HOW ONE GETS LOST FOREVER.
       The address is already verified here, so the handler used to answer
       success and stop. If the reward had failed on the first call, every
       retry took this branch and the claim was never revisited. Reconciling
       first makes the retry mean something. */
    if (user.is_verified) {
      if (user.referred_by && !user.referral_rewarded) {
        await rewardReferral(user.referred_by, req.userId);
        const again = await pool.query('SELECT * FROM users WHERE id = $1', [req.userId]);
        return res.json({ success: true, user: formatUser(again.rows[0] || user) });
      }
      return res.json({ success: true, user: formatUser(user) });
    }
    // Burned after too many wrong guesses (below), or never issued.
    if (!user.verification_token) return res.status(400).json({ error: 'Code expired. Request a new one.' });
    /* A GUESS COUNTS AGAINST THE CODE BEFORE IT IS COMPARED, the same rule and
       the same mechanism as reset-password, which says why it lives in the
       database: an in-memory count bumped after the lookup let a burst of
       parallel guesses through (100 concurrent wrong codes were all compared,
       measured 2026-11-17). codeLimiter is per IP, and verifying an address you
       do not own is what lets a squatted password survive the owner's later
       Google sign in (see /api/auth/google). After VERIFY_MAX_ATTEMPTS guesses
       the code is burned and a new one has to be requested, which goes to the
       real inbox. */
    const claimed = await pool.query(
      'UPDATE users SET verification_attempts = verification_attempts + 1 WHERE id = $1 AND verification_token IS NOT NULL AND is_verified IS NOT TRUE RETURNING verification_token, verification_expires, verification_attempts',
      [req.userId]
    );
    const claim = claimed.rows[0];
    if (!claim) return res.status(400).json({ error: 'Code expired. Request a new one.' });
    const burn = () => pool.query(
      'UPDATE users SET verification_token = NULL, verification_expires = NULL WHERE id = $1 AND verification_token = $2',
      [req.userId, claim.verification_token]
    );
    if (claim.verification_attempts > VERIFY_MAX_ATTEMPTS) {
      await burn();
      return res.status(400).json({ error: 'Code expired. Request a new one.' });
    }
    if (!tokenMatches(claim.verification_token, code)) {
      if (claim.verification_attempts >= VERIFY_MAX_ATTEMPTS) await burn();
      return res.status(400).json({ error: 'Invalid code' });
    }
    if (new Date(claim.verification_expires) < new Date()) return res.status(400).json({ error: 'Code expired. Request a new one.' });
    const done = await pool.query(
      'UPDATE users SET is_verified = TRUE, verification_token = NULL, verification_expires = NULL, verification_attempts = 0 WHERE id = $1 AND verification_token = $2 RETURNING id',
      [req.userId, claim.verification_token]
    );
    if (done.rows.length === 0) return res.status(400).json({ error: 'Code expired. Request a new one.' });

    // The usual path: someone redeems a code before verifying, so the reward
    // waits here until the address is real.
    if (user.referred_by) await rewardReferral(user.referred_by, req.userId);

    const updated = await pool.query('SELECT * FROM users WHERE id = $1', [req.userId]);
    res.json({ success: true, user: formatUser(updated.rows[0]) });
  } catch (err) {
    handleError(err, res);
  }
});

app.get('/api/trpc/referrals.me', authMiddleware, async (req, res) => {
  try {
    // at_bonus_cap is computed in SQL so it uses the same calendar month
    // arithmetic the cap itself does, rather than a 30 day approximation of
    // it in JS that would disagree near the boundary.
    const result = await pool.query(
      `SELECT referral_code, referred_by, bonus_premium_until, is_verified, referral_rewarded,
              bonus_premium_until >= NOW() + make_interval(months => $2) - INTERVAL '1 day' AS at_bonus_cap
       FROM users WHERE id = $1`,
      [req.userId, REFERRAL_MAX_BONUS_MONTHS]
    );
    let user = result.rows[0];
    if (!user) return res.status(404).json({ error: 'User not found' });
    recordLanguage(req.userId, req);

    /* THE SELF HEALING POINT, and the reason rewardReferral is allowed to
       swallow its own failure. A reward that rolled back leaves the claim
       unspent with nothing scheduled to retry it, and this is the screen
       somebody opens precisely because they are wondering where their bonus
       is. Reconciling here costs one query on a screen that is already
       querying, and needs no cron, no job and no scheduled anything. */
    if (user.referred_by && user.is_verified && !user.referral_rewarded) {
      await rewardReferral(user.referred_by, req.userId);
      const healed = await pool.query(
        `SELECT referral_code, referred_by, bonus_premium_until,
                bonus_premium_until >= NOW() + make_interval(months => $2) - INTERVAL '1 day' AS at_bonus_cap
         FROM users WHERE id = $1`,
        [req.userId, REFERRAL_MAX_BONUS_MONTHS]
      );
      if (healed.rows[0]) user = { ...user, ...healed.rows[0] };
    }
    // Codes are handed out at registration, and nothing ever backfilled the
    // accounts that existed before the referral feature shipped. Those users
    // open this screen, see a dash where their code should be, and the share
    // button stays disabled, so they can never refer anyone. Assigning on
    // first read fixes every one of them the moment they look.
    const referralCode = user.referral_code || await assignReferralCode(req.userId);
    res.json(trpc({
      referralCode,
      hasRedeemedReferral: user.referred_by != null,
      bonusPremiumUntil: user.bonus_premium_until,
      bonusCapMonths: REFERRAL_MAX_BONUS_MONTHS,
      atBonusCap: user.at_bonus_cap === true,
    }));
  } catch (err) {
    handleError(err, res);
  }
});

app.post('/api/trpc/referrals.redeem', authMiddleware, async (req, res) => {
  try {
    const code = typeof req.body.code === 'string' ? req.body.code.trim().toUpperCase() : '';
    if (!code) return res.status(400).json({ error: 'Referral code required' });

    const meResult = await pool.query('SELECT * FROM users WHERE id = $1', [req.userId]);
    const me = meResult.rows[0];
    if (!me) return res.status(404).json({ error: 'User not found' });
    if (me.referred_by) return res.status(400).json({ error: 'You already redeemed a referral code' });

    const referrerResult = await pool.query('SELECT id FROM users WHERE referral_code = $1', [code]);
    const referrer = referrerResult.rows[0];
    if (!referrer) return res.status(404).json({ error: 'Invalid referral code' });
    if (referrer.id === me.id) return res.status(400).json({ error: "You can't redeem your own referral code" });

    await pool.query('UPDATE users SET referred_by = $1 WHERE id = $2', [referrer.id, me.id]);
    recordLanguage(me.id, req);

    // Already verified, so there is nothing left to wait for.
    if (me.is_verified) await rewardReferral(referrer.id, me.id);

    res.json(trpc({ success: true }));
  } catch (err) {
    handleError(err, res);
  }
});

app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const email = cleanEmail(req.body.email);
    if (!email) return res.status(400).json({ error: 'Email required' });
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    if (!user) return res.json({ success: true });
    // Past the cap: the same answer, and the code already sent stays valid.
    if (!takeCodeEmail(email)) return res.json({ success: true });

    const code = generateCode();
    const expires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    // A fresh code starts its guess count again (see reset-password).
    await pool.query('UPDATE users SET reset_token = $1, reset_expires = $2, reset_attempts = 0 WHERE id = $3', [hashToken(code), expires, user.id]);
    recordLanguage(user.id, req);
    await sendPasswordResetEmail(email, code, languageOf(req));
    res.json({ success: true });
  } catch (err) {
    handleError(err, res);
  }
});

const RESET_MAX_ATTEMPTS = 5;

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const email = cleanEmail(req.body.email);
    const { code, newPassword } = req.body;
    if (!email || !code || !newPassword) return res.status(400).json({ error: 'Email, code and new password required' });
    const pwError = validatePassword(newPassword);
    if (pwError) return res.status(400).json({ error: pwError });
    /* EVERY GUESS CLAIMS ITS NUMBER BEFORE IT IS COMPARED, in the database, in
       one statement. A six digit code is the whole of what stands between a
       stranger and somebody's account, so only RESET_MAX_ATTEMPTS guesses per
       code are ever compared, and the last wrong one burns it (a new code has
       to be requested, which emails the real owner).
       THIS USED TO BE A COUNT IN MEMORY, BUMPED AFTER THE LOOKUP, and that let
       a burst through: every request already waiting on the pool compared its
       guess before any of them had counted, and the count restarted after each
       burn. Measured 2026-11-17 on the real server and PostgreSQL 16: 100
       parallel guesses with the right one at position 60 reset the password in
       3 of 4 trials, after at least 65 wrong guesses against one live code.
       An UPDATE takes the row lock, so concurrent requests get 1, 2, 3 ... in
       turn and the sixth sees 6 whatever the timing; it also survives a
       restart, which the in-memory count did not. */
    const claimed = await pool.query(
      'UPDATE users SET reset_attempts = reset_attempts + 1 WHERE email = $1 AND reset_token IS NOT NULL RETURNING id, reset_token, reset_expires, reset_attempts',
      [email]
    );
    const user = claimed.rows[0];
    if (!user) return res.status(400).json({ error: 'Invalid or expired code' });
    // Burns THIS code only: a newer one the owner just asked for is left alone.
    const burn = () => pool.query(
      'UPDATE users SET reset_token = NULL, reset_expires = NULL WHERE id = $1 AND reset_token = $2',
      [user.id, user.reset_token]
    );
    if (user.reset_attempts > RESET_MAX_ATTEMPTS) {
      await burn();
      return res.status(400).json({ error: 'Invalid or expired code' });
    }
    if (!tokenMatches(user.reset_token, code)) {
      if (user.reset_attempts >= RESET_MAX_ATTEMPTS) await burn();
      return res.status(400).json({ error: 'Invalid or expired code' });
    }
    if (new Date(user.reset_expires) < new Date()) return res.status(400).json({ error: 'Code expired. Please request a new one.' });
    const hash = await bcrypt.hash(newPassword, 10);
    // Only if the code it was checked against is still the live one: a burn
    // or a newer code in between means this guess no longer counts.
    const done = await pool.query(
      'UPDATE users SET password_hash = $1, reset_token = NULL, reset_expires = NULL, reset_attempts = 0, refresh_token_hash = NULL, refresh_token_expires = NULL, sessions_revoked_at = $4 WHERE id = $2 AND reset_token = $3 RETURNING id',
      [hash, user.id, user.reset_token, new Date()]
    );
    if (done.rows.length === 0) return res.status(400).json({ error: 'Invalid or expired code' });
    // A reset ends every session, as it did when there was only one.
    await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1', [user.id]);
    loginFailures.delete(email);
    res.json({ success: true });
  } catch (err) {
    handleError(err, res);
  }
});

app.post('/api/auth/resend-verification', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.userId]);
    const user = result.rows[0];
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user.is_verified) return res.json({ success: true, alreadyVerified: true });
    if (!takeCodeEmail(user.email)) {
      return res.status(429).json({ error: 'Too many requests. Please try again in an hour.' });
    }
    if (!takeVerificationEmailBudget()) {
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }
    const code = generateCode();
    const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    // A fresh code starts its guess count again (see verify-email).
    await pool.query('UPDATE users SET verification_token = $1, verification_expires = $2, verification_attempts = 0 WHERE id = $3', [hashToken(code), expires, user.id]);
    recordLanguage(user.id, req);
    await sendVerificationEmail(user.email, code, languageOf(req)).catch(e => console.error('Email send failed:', logSafe(e)));
    res.json({ success: true });
  } catch (err) {
    handleError(err, res);
  }
});

/* ── PostHog erasure ────────────────────────────────────────────────────────
   Deleting the Postgres row leaves the PostHog person profile behind, keyed to
   the numeric user id that identifyUser() sends from lib/auth-store.ts. The
   events themselves are deliberately thin (funnel milestones, never a
   subscription name or price), so once the account row is gone that id maps to
   nobody and the residue is pseudonymous rather than personal. Defensible, but
   an app whose whole positioning is "we never see your data" should not be
   arguing the fine point, so the profile goes too.

   THIS MUST NEVER BLOCK THE DELETE. The right to erasure cannot depend on a
   third party being reachable, so every failure path here logs and returns.
   The account is already gone by the time this runs.

   Needs POSTHOG_PERSONAL_API_KEY (a personal key, not the project key the app
   embeds: that one can only write) and POSTHOG_PROJECT_ID. Unset, this is a
   no-op and the behaviour is exactly what it was before. */
const POSTHOG_API_HOST = process.env.POSTHOG_API_HOST || 'https://eu.posthog.com';

async function deletePostHogPerson(userId) {
  const key = process.env.POSTHOG_PERSONAL_API_KEY;
  const project = process.env.POSTHOG_PROJECT_ID;
  if (!key || !project) return;
  const auth = { Authorization: `Bearer ${key}` };
  try {
    const found = await fetch(
      `${POSTHOG_API_HOST}/api/projects/${project}/persons/?distinct_id=${encodeURIComponent(userId)}`,
      { headers: auth, signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS) }
    );
    if (!found.ok) throw new Error(`lookup ${found.status}`);
    const { results = [] } = await found.json();
    if (!results.length) return;                       // never identified, nothing to erase
    for (const person of results) {
      // delete_events=true, or the profile goes and its events stay behind
      // attached to the distinct id, which is the half that matters.
      const del = await fetch(
        `${POSTHOG_API_HOST}/api/projects/${project}/persons/${person.id}/?delete_events=true`,
        { method: 'DELETE', headers: auth, signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS) }
      );
      if (!del.ok) throw new Error(`delete ${del.status}`);
    }
    console.log(`PostHog person erased for user ${userId}`);
  } catch (e) {
    // Loud in the log, invisible to the caller: their account IS deleted.
    console.error(`PostHog erasure failed for user ${userId}, profile may remain:`, e.message);
    // No user id in the report: the account is already gone, the log has it.
    reportServerError(new Error(`PostHog erasure failed: ${e.message}`), 'deletePostHogPerson');
  }
}

/* RevenueCat holds the account's random app user id and its Google Play purchase
   history. The privacy policy promises personal information is deleted when the
   account is, so the customer is deleted there too, by the same rule as PostHog:
   after the row is gone, never awaited into the response, every failure swallowed
   and logged. Deleting it does NOT cancel a Google Play subscription (Google bills,
   not RevenueCat); the app and /delete-account say so before the user confirms.
   A later Restore Purchases re-imports a live Play purchase, so nothing paid is
   lost. */
async function deleteRevenueCatSubscriber(openId) {
  if (!REVENUECAT_SECRET_API_KEY || !openId) return;
  try {
    const res = await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(openId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${REVENUECAT_SECRET_API_KEY}` },
      signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
    });
    // 404: RevenueCat never saw this id (never opened the purchase screen). Nothing to erase.
    if (!res.ok && res.status !== 404) throw new Error(`delete ${res.status}`);
    console.log('RevenueCat customer erased for a deleted account');
  } catch (e) {
    console.error('RevenueCat erasure failed for a deleted account, the customer may remain:', e.message);
    reportServerError(new Error(`RevenueCat erasure failed: ${e.message}`), 'deleteRevenueCatSubscriber');
  }
}

app.delete('/api/auth/account', authMiddleware, async (req, res) => {
  try {
    const { password, idToken } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.userId]);
    const user = result.rows[0];
    if (!user) return res.status(404).json({ error: 'User not found' });

    if (user.password_hash) {
      if (!password) return res.status(400).json({ error: 'Password required' });
      /* THE SAME GUESS LIMIT AS LOGIN, on the same counter, reserved before
         the await. This check had none: somebody holding a stolen access token
         could try passwords here from rotating addresses, and the first right
         guess deleted the account for good (measured 2026-11-17: 25 more
         wrong guesses after login was already locked, then the 26th deleted
         it). */
      const failureKey = user.email || `id:${user.id}`;
      if (loginLocked(failureKey)) return res.status(429).json({ error: 'Too many attempts. Please try again in 15 minutes.' });
      noteLoginFailure(failureKey);
      if (!(await bcrypt.compare(password, user.password_hash))) {
        return res.status(401).json({ error: 'Incorrect password' });
      }
      loginFailures.delete(failureKey);
    } else {
      // Google-only accounts have no password — confirm deletion with a
      // fresh Google sign-in instead, matched against the account's stored
      // google_id so one Google user can't delete another's account.
      if (!idToken) return res.status(400).json({ error: 'GOOGLE_ID_TOKEN_REQUIRED' });
      let payload;
      try {
        payload = await verifyGoogleIdToken(idToken);
      } catch {
        return res.status(401).json({ error: 'Invalid Google token' });
      }
      if (payload.sub !== user.google_id) {
        return res.status(401).json({ error: 'Google account does not match' });
      }
    }

    /* Belt as well as braces. The migration above fixes the constraint, but a
       deploy where it has not run yet would still fail this delete with a
       foreign key violation, and the failure mode is a person being told they
       cannot delete their account. Clearing the pointers first works on either
       schema and costs one statement. */
    /* Read off the row BEFORE it is deleted. `user` came from the SELECT above
       and stays in memory afterwards, but naming it here is the point: once the
       DELETE has run there is nowhere left to look this address up, so anything
       the confirmation needs has to be taken while the row still exists. */
    const deletedEmail = user.email;
    const deletedOpenId = user.open_id;
    const wantsGerman = /^\s*de\b/i.test(req.headers['accept-language'] || '');

    await pool.query('UPDATE users SET referred_by = NULL WHERE referred_by = $1', [req.userId]);
    await pool.query('DELETE FROM users WHERE id = $1', [req.userId]);
    // After the row is gone, and deliberately not awaited into the response:
    // a slow or down PostHog must not make a successful deletion look failed.
    deletePostHogPerson(req.userId);
    deleteRevenueCatSubscriber(deletedOpenId);
    /* Same rule, same reason. sendEmail retries three times with a backoff, so
       awaiting this could hold the response for seconds and then fail it over a
       courtesy message, on a request that has already succeeded irreversibly. */
    if (deletedEmail) {
      sendAccountDeletedEmail(deletedEmail, wantsGerman)
        .catch(e => console.error(`Account deleted email failed for user ${req.userId}:`, logSafe(e)));
    }
    res.json({ success: true });
  } catch (err) {
    handleError(err, res);
  }
});

// Called by the app after a successful RevenueCat purchase to sync premium status
app.post('/api/auth/verify-premium', authMiddleware, async (req, res) => {
  try {
    const userResult = await pool.query('SELECT open_id FROM users WHERE id = $1', [req.userId]);
    const user = userResult.rows[0];
    if (!user) return res.status(404).json({ error: 'User not found' });

    /* NEVER trust req.body.isPremium. This used to fall back to it whenever
       REVENUECAT_SECRET_API_KEY was unset, which meant any authenticated user
       could POST {"isPremium": true} and hand themselves the paid tier with one
       request. A startup warning is not an access control.

       Entitlement is a claim about money, so an unverifiable claim is refused
       rather than believed: 503, and nothing is written. The client already
       treats a failed sync as "not yet confirmed" and retries through
       retryPendingPremiumSync, and the RevenueCat webhook is the other path in,
       so a real purchase still lands once the key is configured (both need it). */
    if (!REVENUECAT_SECRET_API_KEY) {
      console.error('verify-premium called with no REVENUECAT_SECRET_API_KEY: refusing to change entitlement');
      return res.status(503).json({ error: 'PREMIUM_VERIFICATION_UNAVAILABLE' });
    }
    await syncPremiumFromRevenueCat(user.open_id);
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.userId]);
    res.json({ success: true, user: formatUser(result.rows[0]) });
  } catch (err) {
    handleError(err, res);
  }
});

// RevenueCat server webhook — acts as the source of truth for premium status if the
// app-side sync (above) never reaches us (app killed mid-purchase, network drop, etc).
// Configure in RevenueCat > Project Settings > Integrations > Webhooks with URL
// https://<your-domain>/api/webhooks/revenuecat and header "Authorization: Bearer <REVENUECAT_WEBHOOK_SECRET>".
app.post('/api/webhooks/revenuecat', async (req, res) => {
  try {
    if (!process.env.REVENUECAT_WEBHOOK_SECRET) {
      return res.status(503).json({ error: 'Webhook not configured' });
    }
    const provided = Buffer.from(req.headers['authorization'] || '');
    const expected = Buffer.from(`Bearer ${process.env.REVENUECAT_WEBHOOK_SECRET}`);
    if (provided.length !== expected.length || !require('crypto').timingSafeEqual(provided, expected)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const event = req.body && req.body.event;
    if (!event) {
      return res.status(400).json({ error: 'Missing event' });
    }

    // Sandbox/test purchases have a compressed billing cycle (RevenueCat/Play
    // simulate a "month" in minutes), so they expire almost immediately. This
    // backend only serves the live app, so sandbox events must never touch
    // real premium status regardless of how NODE_ENV happens to be set.
    // Checked FIRST, before any identity guard, because a sandbox TRANSFER has
    // no app_user_id either and must be ignored rather than answered 400.
    if (event.environment === 'SANDBOX') {
      return res.json({ success: true });
    }

    /* THE EVENT IS A PROMPT TO ASK, never the answer. Each of these makes the server
       read the entitlement from RevenueCat and store what it says, so a duplicate, a
       late delivery or a pair out of order all end in the same place:
       - a RENEWAL after the EXPIRATION gives nothing back;
       - an EXPIRATION after a new purchase takes nothing away;
       - a CANCELLATION is an unsubscribe (access runs to the end of the paid period)
         or a refund (access ends now), and the lookup tells them apart without
         reading cancel_reason, which can gain values.
       No list of event ids already seen, on purpose: asking twice is harmless, and a
       ledger would make the dashboard's own Retry button do nothing.
       SUBSCRIPTION_PAUSED AND BILLING_ISSUE ARE ABSENT ON PURPOSE. A pause starts at
       the end of the paid period and a billing issue opens a grace period; the
       EXPIRATION that follows either one is what ends access. */
    const PREMIUM_EVENTS = ['INITIAL_PURCHASE', 'RENEWAL', 'PRODUCT_CHANGE', 'UNCANCELLATION',
      'NON_RENEWING_PURCHASE', 'SUBSCRIPTION_EXTENDED', 'CANCELLATION', 'EXPIRATION'];

    /* TRANSFER IS SHAPED UNLIKE EVERY OTHER EVENT: no app_user_id, no entitlement_ids
       and no product_id, only transferred_from and transferred_to. */
    let accounts;
    if (event.type === 'TRANSFER') {
      accounts = [event.transferred_from, event.transferred_to].filter(Array.isArray).flat()
        .filter((id) => typeof id === 'string' && id.length > 0);
      if (accounts.length === 0) {
        console.warn('[revenuecat] TRANSFER carried no transferred_from/transferred_to: nothing to reconcile');
        return res.json({ success: true });
      }
    } else {
      if (!event.app_user_id || typeof event.app_user_id !== 'string') {
        return res.status(400).json({ error: 'Missing event.app_user_id' });
      }
      // Another entitlement (a tip, say) must not touch Premium.
      const affectsPremium = Array.isArray(event.entitlement_ids) && event.entitlement_ids.includes(REVENUECAT_PREMIUM_ENTITLEMENT);
      if (!affectsPremium || !PREMIUM_EVENTS.includes(event.type)) {
        // Named in the log, so an event type that SHOULD have acted is visible.
        console.log(`[revenuecat] ${event.type} ignored (affectsPremium=${affectsPremium})`);
        return res.json({ success: true });
      }
      accounts = [event.app_user_id];
    }

    /* Refusing rather than guessing, and 503 rather than 200 so the failure shows up
       red in RevenueCat's own delivery list and is retried. */
    if (!REVENUECAT_SECRET_API_KEY) {
      console.error(`[revenuecat] ${event.type} received with no REVENUECAT_SECRET_API_KEY: cannot verify, refusing to guess`);
      return res.status(503).json({ error: 'PREMIUM_VERIFICATION_UNAVAILABLE' });
    }
    const { checked, skipped } = await reconcileEntitlementsFromRevenueCat(accounts, event.type);
    if (checked === 0) {
      /* Loud, because the worst case is somebody who paid and got nothing, and the 200
         tells RevenueCat it went fine. A deleted account whose subscription Google
         still bills lands here too. */
      console.error(`[revenuecat] ${event.type} matched NO user (${skipped} id(s) skipped): premium was NOT changed`);
    } else if (skipped) {
      console.log(`[revenuecat] ${event.type}: ${skipped} unknown id(s) skipped`);
    }
    res.json({ success: true });
  } catch (err) {
    handleError(err, res);
  }
});

// ── Subscriptions ─────────────────────────────────────────────────────────────

app.get('/api/trpc/subscriptions.list', authMiddleware, async (req, res) => {
  try {
    /* CANCELLED ROWS ARE NOT IN THIS PAYLOAD, DELIBERATELY. This one query feeds
       the dashboard total, the Stats donut, the weekly chart, the calendar dots
       and the timeline. Returning cancelled rows would mean adding a new
       exclusion to every one of those, and missing a single one silently
       inflates somebody's monthly spend, which is the class of defect this
       codebase keeps recording. Keeping them out means no existing aggregate can
       be wrong. subscriptions.cancelled serves them instead. */
    const result = await pool.query(
      `SELECT s.*,
         ph.new_price  AS ph_new_price,
         ph.old_price  AS ph_old_price,
         ph.changed_at AS ph_changed_at
       FROM subscriptions s
       LEFT JOIN LATERAL (
         SELECT new_price, old_price, changed_at
         FROM price_history
         WHERE subscription_id = s.id
           AND new_price > old_price
           AND changed_at >= NOW() - INTERVAL '30 days'
         ORDER BY changed_at DESC
         LIMIT 1
       ) ph ON TRUE
       WHERE s.user_id = $1 AND s.cancelled_at IS NULL
       ORDER BY s.created_at DESC`,
      [req.userId]
    );
    /* A PASSED BILLING DATE IS MOVED TO THE NEXT ONE HERE TOO, the same rule
       and the same function alerts.list and the reminder email job already
       use. Without it this list handed back the stale date: the dashboard
       fires alerts.list in parallel and never refetches, so a Netflix renewed
       on 5 November and not opened since read "Due today, 5 Nov" at the top of
       Upcoming on the 17th, and the list said "Next: Nov 5" (found 2026-11-17).
       Fixed here rather than in the app so every installed build gets it.
       Today's date is never moved (advanceBillingDate stops at today), paused
       rows are left alone exactly as alerts.list leaves them, and the write is
       conditional on the stored value so a concurrent edit wins. */
    const today = startOfUtcDay(new Date());
    for (const r of result.rows) {
      if (r.is_active === false || !r.next_billing_date) continue;
      const stored = new Date(r.next_billing_date);
      if (isNaN(stored.getTime()) || stored >= today) continue;
      const { date, advanced } = advanceBillingDate(stored, r.billing_cycle, today, r.billing_anchor_day);
      if (!advanced || date < today) continue;
      await pool.query(
        'UPDATE subscriptions SET next_billing_date = $1 WHERE id = $2 AND user_id = $3 AND next_billing_date = $4',
        [date.toISOString(), r.id, req.userId, r.next_billing_date]
      );
      r.next_billing_date = date;
    }
    res.json(trpc(result.rows.map(r => ({
      ...formatSub(r),
      priceIncrease: r.ph_changed_at ? {
        from: parseFloat(r.ph_old_price),
        to: parseFloat(r.ph_new_price),
        changedAt: r.ph_changed_at,
      } : null,
    }))));
  } catch (err) {
    handleError(err, res);
  }
});

app.post('/api/trpc/subscriptions.create', authMiddleware, async (req, res) => {
  try {
    const { name, billingCycle = 'monthly', category = 'other', trialEndDate, force, nextBillingDate: nextBillingDateInput } = req.body;
    const price = roundToCents(parseFloat(req.body.price));
    if (!name || req.body.price == null) return res.status(400).json({ error: 'Name and price required' });
    if (typeof name !== 'string' || name.trim().length > 120) return res.status(400).json({ error: 'Name must be under 120 characters' });
    if (isNaN(price) || price <= 0 || price > 99999) return res.status(400).json({ error: 'Price must be a positive number under 99,999' });
    if (!['weekly', 'monthly', 'yearly'].includes(billingCycle)) return res.status(400).json({ error: 'Invalid billing cycle' });
    const fieldError = validateSubscriptionFields(category, trialEndDate);
    if (fieldError) return res.status(400).json({ error: fieldError });
    /* Anything that is not a well formed ref is treated as absent rather than
       refused: an entry the phone has kept for days must not be thrown back
       over a field that only exists to make retrying safe. */
    const clientRef = typeof req.body.clientRef === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(req.body.clientRef)
      ? req.body.clientRef
      : null;

    let billingDate = nextBillingDate(billingCycle);
    if (nextBillingDateInput) {
      const parsed = parseCalendarDateStrict(nextBillingDateInput);
      if (parsed === null) return res.status(400).json({ error: 'Invalid next billing date' });
      billingDate = parsed.toISOString();
    } else if (trialEndDate) {
      /* A trial is first charged when it ends, so with no date given that is
         the first billing date. The default above is one cycle from TODAY,
         which put a monthly trial ending 25 October at 18 November, so the
         dashboard and the reminders named a charge 24 days late. A trial that
         has already ended is walked forward to its next real charge. A date
         the user typed always wins over this. */
      const trialEnd = parseCalendarDateStrict(trialEndDate);
      const today = startOfUtcDay();
      billingDate = (trialEnd >= today
        ? trialEnd
        : advanceBillingDate(trialEnd, billingCycle, today, trialEnd.getUTCDate()).date
      ).toISOString();
    }

    const userResult = await pool.query('SELECT is_paid, email, bonus_premium_until FROM users WHERE id = $1', [req.userId]);
    const isPaid = userResult.rows[0]?.is_paid || hasBonusPremium(userResult.rows[0] || {});
    /* Resolved before the lock: it reads settings, not the rows being counted. */
    const anchorDay = chosenAnchorDay(billingDate, nextBillingDateInput && req.body.billingDay);
    const currency = await resolveCurrency(req.userId, req.body.currency);
    const outcome = await withSubscriptionLimitLock(req.userId, async (db) => {
    /* A RETRY OF A CREATE ALREADY SAVED gets the row it made, and this comes
       BEFORE the limit and the same-name checks on purpose: the first attempt
       may be the very row that filled the last free slot, or the row the
       same-name check would now find, and either would refuse the retry of an
       entry that is in fact saved. Inside the lock, so two copies sent at once
       cannot both get past it; the unique index is the backstop. */
    if (clientRef) {
      const prior = await db.query('SELECT * FROM subscriptions WHERE user_id = $1 AND client_ref = $2', [req.userId, clientRef]);
      if (prior.rows.length > 0) return { row: prior.rows[0], replay: true };
    }
    const allRows = await db.query('SELECT COUNT(*) AS c FROM subscriptions WHERE user_id = $1', [req.userId]);
    if (parseInt(allRows.rows[0].c, 10) >= MAX_SUBSCRIPTIONS_PER_ACCOUNT) {
      /* 409 AND A SENTENCE, NOT 403 AND A CODE. The app's offline queue reads
         a 403 other than FREE_LIMIT_REACHED as a session problem and parks
         the entry, retrying every 30 seconds and holding back every entry
         behind it; both add paths also show `error` verbatim. Any other 4xx
         is kept as a refusal the person decides on, so installed builds get
         this right with no update. The code rides beside it for new clients. */
      return { status: 409, body: { error: 'This account holds the most subscriptions one account can have.', code: 'ACCOUNT_LIMIT_REACHED', limit: MAX_SUBSCRIPTIONS_PER_ACCOUNT } };
    }
    if (!isPaid) {
      /* CANCELLED ROWS DO NOT COUNT AGAINST THE FREE TIER, and this is the line
         that decides whether the feature is usable at all. A bare COUNT(*) means
         a free user who cancels five subscriptions can never add a sixth: the app
         would punish them for doing the exact thing it exists to make them do,
         and the history it keeps would be the thing blocking them. Cancelling
         has to give the slot back. */
      const countResult = await db.query(
        'SELECT COUNT(*) as c FROM subscriptions WHERE user_id = $1 AND cancelled_at IS NULL',
        [req.userId]
      );
      if (parseInt(countResult.rows[0].c) >= FREE_SUBSCRIPTION_LIMIT) {
        return { status: 403, body: { error: 'FREE_LIMIT_REACHED', limit: FREE_SUBSCRIPTION_LIMIT } };
      }
    }

    if (!force) {
      const dupResult = await db.query(
        'SELECT id, name FROM subscriptions WHERE user_id = $1 AND cancelled_at IS NULL AND LOWER(TRIM(name)) = LOWER(TRIM($2))',
        [req.userId, name]
      );
      if (dupResult.rows.length > 0) {
        return { status: 409, body: { error: 'DUPLICATE_SUBSCRIPTION', existingName: dupResult.rows[0].name } };
      }
    }

    /* anchorDay is recorded at creation, when the intended day is known for
       certain: the day the person picked, or today's for a generated date.
       Reading it back off next_billing_date later cannot tell a chosen 28th
       from a clamped 31st. currency likewise: afterwards the number is just a
       number, and the client's base currency follows whatever was last picked. */
    const inserted = await db.query(
      'INSERT INTO subscriptions (user_id, name, price, billing_cycle, category, next_billing_date, trial_end_date, billing_anchor_day, currency, client_ref) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *',
      [req.userId, name, price, billingCycle, category, billingDate, trialEndDate || null, anchorDay, currency, clientRef]
    );
    return { row: inserted.rows[0] };
    });
    if (outcome.status) return res.status(outcome.status).json(outcome.body);
    // Already saved and already announced the first time: just the row.
    if (outcome.replay) return res.json(trpc(formatSub(outcome.row)));
    const result = { rows: [outcome.row] };
    /* The row's own currency, in the reader's number format and language, so a
       euro row reads "Netflix (15,99 € pro Monat) wurde hinzugefügt." See
       NOTIFICATION_TEXT for why the text is written here rather than keyed. */
    {
      const lang = languageOf(req);
      const c = NOTIFICATION_TEXT[lang];
      await pool.query(
        'INSERT INTO notifications (user_id, title, message, type) VALUES ($1, $2, $3, $4)',
        [req.userId, c.addedTitle, c.addedBody(name, formatEmailPrice(price, currency, currency, billingCycle, lang)), 'info']
      );
    }
    res.json(trpc(formatSub(result.rows[0])));
  } catch (err) {
    handleError(err, res);
  }
});

app.post('/api/trpc/subscriptions.update', authMiddleware, async (req, res) => {
  try {
    const { name, billingCycle, category, trialEndDate, nextBillingDate: nextBillingDateInput } = req.body;
    const id = requestId(req.body.id);
    const price = roundToCents(parseFloat(req.body.price));
    if (!id) return res.status(400).json({ error: 'Subscription id required' });
    if (!name || req.body.price == null) return res.status(400).json({ error: 'Name and price required' });
    if (typeof name !== 'string' || name.trim().length > 120) return res.status(400).json({ error: 'Name must be under 120 characters' });
    if (isNaN(price) || price <= 0 || price > 99999) return res.status(400).json({ error: 'Price must be a positive number under 99,999' });
    if (!['weekly', 'monthly', 'yearly'].includes(billingCycle)) return res.status(400).json({ error: 'Invalid billing cycle' });
    const fieldError = validateSubscriptionFields(category, trialEndDate);
    if (fieldError) return res.status(400).json({ error: fieldError });

    const check = await pool.query(
      'SELECT * FROM subscriptions WHERE id = $1 AND user_id = $2',
      [id, req.userId]
    );
    if (check.rows.length === 0) return res.status(404).json({ error: 'Subscription not found' });

    const existing = check.rows[0];
    /* THE CURRENCY MOVES ONLY WHEN THE PRICE DOES, which is the same rule as
       billing_anchor_day above and it is here for the same reason. The edit
       form seeds every field from the stored row and posts all of them back,
       so renaming Netflix resubmits the unchanged price. If the currency
       followed the app's CURRENT display currency on every save, then editing
       a name while the app happened to be in dollars would relabel a euro
       price as dollars: a silent corruption caused by touching an unrelated
       field, which is exactly the bug the anchor day already had once.
       A CHANGED price is a number the person just typed, so it is in whatever
       they are entering in now, and the supplied currency is correct for it.
       DELIBERATELY ABOVE THE DATE LOGIC. __tests__/billing-advance.test.js
       slices this handler from `let newBillingDate` to the UPDATE and evals
       that slice to drive the real anchor-day rule. An `await` inside that
       window breaks its eval, so resolving the currency here keeps their
       extraction region pure date arithmetic. Resolve inputs, then compute. */
    const priceChanged = roundToCents(parseFloat(existing.price)) !== price;
    const currency = priceChanged
      ? await resolveCurrency(req.userId, req.body.currency)
      : (existing.currency || await resolveCurrency(req.userId, req.body.currency));

    let newBillingDate = billingCycle !== existing.billing_cycle
      ? nextBillingDate(billingCycle)
      : existing.next_billing_date;
    /* The anchor only moves when the DATE actually CHANGES: a different date
       the user picked, or a regenerated one after a cycle change. Editing a
       name or a price must not touch it, and it must never be re-derived from
       the stored date, since that value may already be a clamped 28th.

       "SUPPLIED" IS NOT THE SAME AS "CHANGED", and reading it that way undid
       this whole feature for anybody who edits a subscription. The edit form
       seeds its date field from the stored row and posts every field back, so
       renaming Netflix resubmitted the clamped 28 February, which was read as
       a deliberate choice of the 28th and overwrote the anchor of 31. One
       rename and a month-end subscription was back to drifting.

       Comparing the calendar DAY rather than trusting the presence of the key
       also makes this correct for clients already installed, which cannot be
       changed and will go on resubmitting unchanged dates for as long as
       somebody skips an update. */
    let newAnchorDay = existing.billing_anchor_day ?? null;
    const cycleChanged = billingCycle !== existing.billing_cycle;
    if (cycleChanged) {
      newAnchorDay = new Date(newBillingDate).getUTCDate();
    }
    if (nextBillingDateInput) {
      const parsed = parseCalendarDateStrict(nextBillingDateInput);
      if (parsed === null) return res.status(400).json({ error: 'Invalid next billing date' });
      const submittedDay = parsed.toISOString().slice(0, 10);
      const storedDay = existing.next_billing_date
        ? new Date(existing.next_billing_date).toISOString().slice(0, 10)
        : null;
      newBillingDate = parsed.toISOString();
      if (cycleChanged || submittedDay !== storedDay) newAnchorDay = parsed.getUTCDate();
    }
    // Legacy rows arrive with no anchor at all. Seeding it from the date says
    // only what the date already says, so nothing moves.
    if (newAnchorDay == null && newBillingDate) {
      const seed = new Date(newBillingDate);
      if (!isNaN(seed.getTime())) newAnchorDay = seed.getUTCDate();
    }

    const result = await pool.query(
      'UPDATE subscriptions SET name = $1, price = $2, billing_cycle = $3, category = $4, next_billing_date = $5, trial_end_date = $6, billing_anchor_day = $7, currency = $8 WHERE id = $9 AND user_id = $10 RETURNING *',
      [name, price, billingCycle, category, newBillingDate, trialEndDate || null, newAnchorDay, currency, id, req.userId]
    );

    // Rows written before prices were rounded can hold sub-cent figures, so an
    // exact compare would treat 6.944 -> 6.94 as a change and send a push
    // reading "increased by $0.00, went from $6.94 to $6.94". Anything under a
    // cent is not a price change to a person, so it is not one here either.
    const oldPrice = roundToCents(parseFloat(existing.price));
    if (Math.abs(price - oldPrice) >= 0.01) {
      await pool.query(
        'INSERT INTO price_history (subscription_id, user_id, old_price, new_price) VALUES ($1, $2, $3, $4)',
        [id, req.userId, oldPrice, price]
      );
      /* An increase is only an increase in ONE currency. The currency moves
         with the price, so 15.99 EUR edited to 19.99 USD used to be announced
         as "increased by $4.00", a difference between two units. That edit is
         still recorded in price_history above; it just is not called a rise. */
      const oldCurrency = existing.currency || currency;
      if (price > oldPrice && oldCurrency === currency) {
        const lang = languageOf(req);
        const c = NOTIFICATION_TEXT[lang];
        const money = (n, cycle) => formatEmailPrice(n, currency, currency, cycle, lang);
        await pool.query(
          `INSERT INTO notifications (user_id, title, message, type)
           VALUES ($1, $2, $3, 'price_increase')`,
          [req.userId, c.increaseTitle(name, money(roundToCents(price - oldPrice), null)),
           c.increaseBody(name, money(oldPrice, null), money(price, billingCycle))]
        );
      }
    }

    res.json(trpc(formatSub(result.rows[0])));
  } catch (err) {
    handleError(err, res);
  }
});

app.get('/api/trpc/subscriptions.priceHistory', authMiddleware, async (req, res) => {
  try {
    const subscriptionId = requestId(req.query.subscriptionId);
    if (!subscriptionId) return res.status(400).json({ error: 'subscriptionId required' });
    const result = await pool.query(
      `SELECT old_price, new_price, changed_at FROM price_history
       WHERE subscription_id = $1 AND user_id = $2
       ORDER BY changed_at DESC LIMIT 20`,
      [subscriptionId, req.userId]
    );
    res.json(trpc(result.rows.map(r => ({
      oldPrice: parseFloat(r.old_price),
      newPrice: parseFloat(r.new_price),
      changedAt: r.changed_at,
    }))));
  } catch (err) {
    handleError(err, res);
  }
});

app.post('/api/trpc/subscriptions.setActive', authMiddleware, async (req, res) => {
  try {
    const { isActive } = req.body;
    const id = requestId(req.body.id);
    if (!id || typeof isActive !== 'boolean') return res.status(400).json({ error: 'id and isActive required' });

    const result = await pool.query(
      'UPDATE subscriptions SET is_active = $1 WHERE id = $2 AND user_id = $3 RETURNING *',
      [isActive, id, req.userId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Subscription not found' });

    res.json(trpc(formatSub(result.rows[0])));
  } catch (err) {
    handleError(err, res);
  }
});

/* CANCELLING IS NOT PAUSING AND IT IS NOT DELETING, which is the whole reason
   this endpoint exists beside the other two.
   PAUSE (`setActive`) says "I am still subscribed, stop counting it for now".
   DELETE throws the row away, and with it any record that you ever paid for the
   thing, so the app can never tell you what stopping was worth.
   CANCEL says "I stopped paying". The row stays as history, leaves every total,
   gives its free-tier slot back, and starts accumulating the charges it is no
   longer costing you. Before this, cancelling something was indistinguishable
   from never having tracked it. */
app.post('/api/trpc/subscriptions.setCancelled', authMiddleware, async (req, res) => {
  try {
    const { cancelled } = req.body;
    const id = requestId(req.body.id);
    if (!id || typeof cancelled !== 'boolean') {
      return res.status(400).json({ error: 'id and cancelled required' });
    }

    const existing = await pool.query(
      'SELECT id, cancelled_at FROM subscriptions WHERE id = $1 AND user_id = $2',
      [id, req.userId]
    );
    if (existing.rows.length === 0) return res.status(404).json({ error: 'Subscription not found' });

    /* IDEMPOTENT ON PURPOSE, and it is the cancel direction that matters. A
       second cancel must not overwrite cancelled_at with a later timestamp: that
       date is what the saved figure is measured from, so re-tapping the button,
       or a retried request on a flaky connection, would silently reset somebody's
       total to zero. */
    const alreadyCancelled = existing.rows[0].cancelled_at != null;
    if (cancelled === alreadyCancelled) {
      // Scoped like every other read here, even though the lookup above already
      // proved ownership: the guarantee should not depend on statement order.
      const unchanged = await pool.query(
        'SELECT * FROM subscriptions WHERE id = $1 AND user_id = $2',
        [id, req.userId]
      );
      return res.json(trpc(formatSub(unchanged.rows[0])));
    }

    /* RESTORING IS A NEW LIVE SUBSCRIPTION AND THE FREE CAP APPLIES, or the cap
       has a hole in it: cancel five, restore five, and a free account holds ten
       live rows having never been refused. The check mirrors subscriptions.create
       rather than reimplementing the limit, and it reads the SAME code the client
       already understands, so an old build shows the upgrade prompt it has always
       shown for this. */
    let restored = null;
    if (!cancelled) {
      const userResult = await pool.query(
        'SELECT is_paid, bonus_premium_until FROM users WHERE id = $1', [req.userId]
      );
      const isPaid = userResult.rows[0]?.is_paid || hasBonusPremium(userResult.rows[0] || {});
      // Count and restore under the same lock as create, so parallel restores
      // cannot each see room for one more.
      restored = await withSubscriptionLimitLock(req.userId, async (db) => {
        if (!isPaid) {
          const countResult = await db.query(
            'SELECT COUNT(*) as c FROM subscriptions WHERE user_id = $1 AND cancelled_at IS NULL',
            [req.userId]
          );
          if (parseInt(countResult.rows[0].c) >= FREE_SUBSCRIPTION_LIMIT) return null;
        }
        return db.query(
          'UPDATE subscriptions SET cancelled_at = NULL WHERE id = $1 AND user_id = $2 RETURNING *',
          [id, req.userId]
        );
      });
      if (!restored) return res.status(403).json({ error: 'FREE_LIMIT_REACHED', limit: FREE_SUBSCRIPTION_LIMIT });
    }

    /* NOW() rather than a client-supplied date. The saved figure is a claim about
       money and a phone's clock is not authoritative, so letting the client name
       the cancellation date would let a wrong clock, or a crafted request, invent
       months of savings. is_active is deliberately left alone, so restoring a row
       that was paused before it was cancelled comes back paused. */
    /* TWO LITERAL STATEMENTS RATHER THAN ONE WITH THE VALUE INTERPOLATED IN.
       `cancelled` is validated as a boolean above, so interpolating it could not
       actually inject anything, and it is still not worth doing: this file has
       zero interpolated SQL, that property is what makes an audit of it cheap,
       and an exception that is safe today is the one a later edit widens. */
    const result = cancelled
      ? await pool.query(
          'UPDATE subscriptions SET cancelled_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING *',
          [id, req.userId]
        )
      : restored;

    res.json(trpc(formatSub(result.rows[0])));
  } catch (err) {
    handleError(err, res);
  }
});

/* WHAT CANCELLING HAS BEEN WORTH. Separate from subscriptions.list on purpose,
   see the comment there: keeping cancelled rows out of that payload is what
   stops every existing aggregate needing a new exclusion.
   THE AMOUNTS ARE PER ROW AND IN THE ROW'S OWN CURRENCY, matching the rule in
   lib/currency-store.ts. `totals` groups by currency rather than summing across
   them, because adding 15.99 EUR to 9.99 USD needs a rate this endpoint has no
   business choosing: the client already owns conversion and knows what the user
   is displaying. One group per currency is the honest shape, and for the normal
   case of a user with one currency it is one entry. */
app.get('/api/trpc/subscriptions.cancelled', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM subscriptions
       WHERE user_id = $1 AND cancelled_at IS NOT NULL
       ORDER BY cancelled_at DESC`,
      [req.userId]
    );
    const now = new Date();
    const rows = result.rows.map((r) => {
      const { charges, amount } = chargesAvoidedSince(r, now);
      return { ...formatSub(r), chargesAvoided: charges, amountAvoided: amount };
    });
    // No prototype: a key is a currency code, and resolveCurrency already
    // whitelists those, so this only guards a future path that does not.
    const totals = Object.create(null);
    for (const r of rows) {
      const code = r.currency || null;
      const key = code || 'UNKNOWN';
      totals[key] = totals[key] || { currency: code, amount: 0, charges: 0, subscriptions: 0 };
      totals[key].amount = roundToCents(totals[key].amount + r.amountAvoided);
      totals[key].charges += r.chargesAvoided;
      totals[key].subscriptions += 1;
    }
    res.json(trpc({ subscriptions: rows, totals: Object.values(totals) }));
  } catch (err) {
    handleError(err, res);
  }
});

app.post('/api/trpc/subscriptions.delete', authMiddleware, async (req, res) => {
  try {
    const id = requestId(req.body.id);
    if (!id) return res.status(400).json({ error: 'Subscription id required' });
    const check = await pool.query(
      'SELECT id FROM subscriptions WHERE id = $1 AND user_id = $2',
      [id, req.userId]
    );
    if (check.rows.length === 0) return res.status(404).json({ error: 'Subscription not found' });
    await pool.query('DELETE FROM subscriptions WHERE id = $1 AND user_id = $2', [id, req.userId]);
    res.json(trpc({ success: true }));
  } catch (err) {
    handleError(err, res);
  }
});

app.get('/api/trpc/subscriptions.exportCsv', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM subscriptions WHERE user_id = $1 AND cancelled_at IS NULL ORDER BY name ASC',
      [req.userId]
    );
    const subs = result.rows;
    const header = 'Name,Price,Billing Cycle,Category,Next Billing Date,Trial End Date\n';
    const csvCell = (value) => {
      let str = String(value ?? '');
      // Formula injection: the four OWASP lead characters plus tab and CR.
      if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`;
      return `"${str.replace(/"/g, '""')}"`;
    };
    const rows = subs.map(s => [
      csvCell(s.name),
      parseFloat(s.price).toFixed(2),
      csvCell(s.billing_cycle),
      csvCell(s.category),
      s.next_billing_date ? new Date(s.next_billing_date).toLocaleDateString() : '',
      s.trial_end_date ? new Date(s.trial_end_date).toLocaleDateString() : '',
    ].join(',')).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.send(header + rows);
  } catch (err) {
    handleError(err, res);
  }
});

// ── Checked catalogue prices ──────────────────────────────────────────────────

/* The public prices the app's price rise card compares tracked rows against
   (lib/price-watch.ts). Served from here so a provider's price change reaches
   phones with a backend deploy rather than an app update: edit
   catalogue-prices.json after checking the provider, push, done. The app lays
   these over its bundled catalogue and ignores anything malformed, so a bad
   row here costs a missing card, never a wrong one.
   Behind authMiddleware like every /api route: the figures are public, but
   only a signed in app asks for them, and the shared API limiter applies. */
const CATALOGUE_PRICES = (() => {
  try {
    const rows = require('./catalogue-prices.json').prices;
    return Array.isArray(rows) ? rows : [];
  } catch (err) {
    console.error('catalogue-prices.json could not be read; serving no prices:', err.message);
    return [];
  }
})();

app.get('/api/trpc/catalogue.prices', authMiddleware, (req, res) => {
  res.set('Cache-Control', 'private, max-age=3600');
  res.json(trpc({ prices: CATALOGUE_PRICES }));
});

// ── User Settings ─────────────────────────────────────────────────────────────

app.get('/api/trpc/settings.get', authMiddleware, async (req, res) => {
  try {
    await pool.query('INSERT INTO user_settings (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [req.userId]);
    const result = await pool.query('SELECT * FROM user_settings WHERE user_id = $1', [req.userId]);
    const s = result.rows[0];
    res.json(trpc({
      budgetGoal: s.budget_goal ? parseFloat(s.budget_goal) : null,
      currency: s.currency || 'USD',
      currencySymbol: s.currency_symbol || '$',
      customCategories: s.custom_categories ? JSON.parse(s.custom_categories) : [],
      alertThreshold: s.alert_threshold != null ? parseFloat(s.alert_threshold) : 50,
      /* DEPLOYMENT CONFIG RATHER THAN A USER SETTING, and it rides this response
         because the screen that draws the limit meter already makes this exact
         request, so telling the client costs nothing rather than a round trip.
         settings.update never writes it and there is a test saying so: it is
         read only, and a client that tried to send it would be ignored. */
      freeSubscriptionLimit: FREE_SUBSCRIPTION_LIMIT,
    }));
  } catch (err) {
    handleError(err, res);
  }
});

app.post('/api/trpc/settings.update', authMiddleware, async (req, res) => {
  try {
    const { budgetGoal, currency, currencySymbol, customCategories, alertThreshold } = req.body;
    if (budgetGoal != null && (typeof budgetGoal !== 'number' || !Number.isFinite(budgetGoal) || budgetGoal <= 0)) {
      return res.status(400).json({ error: 'budgetGoal must be a positive number or null' });
    }
    if (alertThreshold !== undefined && alertThreshold !== null && (typeof alertThreshold !== 'number' || !Number.isFinite(alertThreshold) || alertThreshold <= 0)) {
      return res.status(400).json({ error: 'alertThreshold must be a positive number' });
    }
    /* The app only ever sends one of its nine currencies, a short symbol and a
       short list of category names, so anything else came from a crafted
       request. Refused rather than stored: the symbol is printed into emails
       and push text, and these columns had no bound beyond the body limit. */
    if (currency != null && (typeof currency !== 'string' || !SUPPORTED_CURRENCIES.has(currency.toUpperCase()))) {
      return res.status(400).json({ error: 'currency must be a supported code' });
    }
    if (currencySymbol != null && (typeof currencySymbol !== 'string' || currencySymbol.length > 5)) {
      return res.status(400).json({ error: 'currencySymbol must be a short string' });
    }
    if (customCategories != null && (!Array.isArray(customCategories) || customCategories.length > 50
        || customCategories.some((c) => typeof c !== 'string' || c.length > 100))) {
      return res.status(400).json({ error: 'customCategories must be up to 50 short strings' });
    }
    /* budget_goal used to be an unconditional SET, sitting next to two columns
       that already used COALESCE. That made this endpoint a full replace for one
       field and a partial update for the others, and the asymmetry cost people
       their budget goal.

       Anything that saved a DIFFERENT setting had to resend budgetGoal to avoid
       nulling it, so the client passed `settings?.budgetGoal ?? null`, which is
       null whenever the settings query has not resolved. Changing your currency
       on a slow connection therefore wiped your budget, with no error anywhere:
       the write succeeded, it just wrote null.

       Presence of the KEY is now the signal, which is the only way to tell "do
       not touch this" from "clear it". An omitted budgetGoal preserves the
       stored value; an explicit null still clears it, which the clear button
       depends on. Same treatment for currency, so a partial update can never
       reset somebody to USD either. */
    const setsBudget = Object.prototype.hasOwnProperty.call(req.body, 'budgetGoal');
    await pool.query('INSERT INTO user_settings (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [req.userId]);
    await pool.query(
      `UPDATE user_settings SET
         budget_goal = CASE WHEN $1::boolean THEN $2::numeric ELSE budget_goal END,
         currency = COALESCE($3, currency),
         currency_symbol = COALESCE($4, currency_symbol),
         custom_categories = COALESCE($5, custom_categories),
         alert_threshold = COALESCE($6, alert_threshold)
       WHERE user_id = $7`,
      [
        setsBudget, setsBudget ? (budgetGoal ?? null) : null,
        currency ? currency.toUpperCase() : null, currencySymbol || null,
        customCategories !== undefined ? JSON.stringify(customCategories) : null,
        alertThreshold !== undefined ? alertThreshold : null,
        req.userId,
      ]
    );
    res.json(trpc({ success: true }));
  } catch (err) {
    handleError(err, res);
  }
});

// ── Analytics ─────────────────────────────────────────────────────────────────

app.get('/api/trpc/analytics.summary', authMiddleware, async (req, res) => {
  try {
    const subsResult = await pool.query('SELECT * FROM subscriptions WHERE user_id = $1 AND cancelled_at IS NULL', [req.userId]);
    const allSubs = subsResult.rows;
    const subs = allSubs.filter(s => s.is_active);
    const monthlyTotal = subs.reduce((sum, s) => sum + toMonthly(parseFloat(s.price), s.billing_cycle), 0);

    const alertResult = await pool.query(
      'SELECT COUNT(*) as c FROM notifications WHERE user_id = $1 AND is_read = FALSE',
      [req.userId]
    );
    const alertCount = parseInt(alertResult.rows[0].c);

    const byCategory = {};
    for (const s of subs) {
      const monthly = toMonthly(parseFloat(s.price), s.billing_cycle);
      byCategory[s.category] = (byCategory[s.category] || 0) + monthly;
    }
    const categoryBreakdown = Object.entries(byCategory).map(([category, amount]) => ({ category, amount }));

    /* `monthlyTotal` ABOVE ADDS RAW NUMBERS ACROSS CURRENCIES, so a 10 EUR row
       and a 10 USD row make 20 of nothing, and the dashboard then renders that
       20 as though it were already in the user's base currency. This is the
       first screen after onboarding, and Load examples used to seed USD rows
       for every user, so the default first run demonstrated it.
       NO EXCHANGE RATE IS INTRODUCED HERE, deliberately: rates belong to the
       client, which already fetches and validates them in lib/currency-store,
       and adding a backend rate dependency would make every summary depend on
       a third party being reachable. The server reports WHAT WAS SPENT IN
       WHICH CURRENCY and the client, which knows the display currency and the
       rates, does the one conversion.
       The existing fields are left exactly as they were. An installed build
       that has never heard of these keys keeps its current behaviour rather
       than having the meaning of a number it already reads changed underneath
       it. A row with no currency is keyed "" and the client reads that as the
       user's base, which is what it already assumes for such a row. */
    const monthlyByCurrency = {};
    const categoryByCurrency = {};
    for (const s of subs) {
      const monthly = toMonthly(parseFloat(s.price), s.billing_cycle);
      if (!Number.isFinite(monthly)) continue;
      const code = s.currency ? String(s.currency).toUpperCase() : '';
      monthlyByCurrency[code] = (monthlyByCurrency[code] || 0) + monthly;
      categoryByCurrency[s.category] = categoryByCurrency[s.category] || {};
      categoryByCurrency[s.category][code] = (categoryByCurrency[s.category][code] || 0) + monthly;
    }

    res.json(trpc({
      activeSubscriptions: subs.length,
      totalSubscriptions: allSubs.length,
      monthlyTotal,
      yearlyTotal: monthlyTotal * 12,
      alertCount,
      categoryBreakdown,
      monthlyByCurrency,
      categoryByCurrency,
    }));
  } catch (err) {
    handleError(err, res);
  }
});

// ── Alerts ────────────────────────────────────────────────────────────────────

app.get('/api/trpc/alerts.list', authMiddleware, async (req, res) => {
  try {
    const [subResult, settingsResult, prefsResult] = await Promise.all([
      pool.query('SELECT * FROM subscriptions WHERE user_id = $1 AND is_active = TRUE AND cancelled_at IS NULL', [req.userId]),
      pool.query('SELECT currency, currency_symbol FROM user_settings WHERE user_id = $1', [req.userId]),
      pool.query('SELECT renewal_alert_days FROM notification_preferences WHERE user_id = $1', [req.userId]),
    ]);
    const subs = subResult.rows;
    const sym = settingsResult.rows[0]?.currency_symbol || '$';
    const lang = languageOf(req);
    const T = ALERT_TEXT[lang];
    const renewalAlertDays = prefsResult.rows[0]?.renewal_alert_days ?? 3;
    const now = new Date();
    const alerts = [];

    for (const sub of subs) {
      // Auto-advance stale billing dates so renewal alerts stay accurate.
      // Guard against null/invalid dates to prevent infinite loops.
      let billingDate = sub.next_billing_date ? new Date(sub.next_billing_date) : null;
      if (billingDate && !isNaN(billingDate.getTime())) {
        /* Advance to TODAY, not to this instant. Comparing a midnight-UTC date
           against `now` made a payment due today count as past from one minute
           after midnight, so simply READING alerts rolled it into next month
           and wrote that to the database. The alert for the day it was warning
           about disappeared on that very day, which is the one day it existed
           to cover. A read endpoint should not be able to move somebody's
           billing date at all, and this is the narrower half of that: it can
           still advance genuinely stale dates, but never today's. */
        const today = startOfUtcDay(now);
        /* The stored anchor, not the day of the date being advanced. Without
           it a subscription billed on the 31st loses that day the first time
           it passes a February, because the clamped 28th is what gets written
           and what the next request reads back as its starting point. */
        const { date: advanced, advanced: didAdvance } = advanceBillingDate(
          billingDate, sub.billing_cycle, today, sub.billing_anchor_day
        );
        billingDate = advanced;
        if (didAdvance && billingDate >= today) {
          await pool.query('UPDATE subscriptions SET next_billing_date = $1 WHERE id = $2', [billingDate.toISOString(), sub.id]);
        }
      } else {
        // Missing billing date — set it now and skip alert for this cycle
        billingDate = new Date(nextBillingDate(sub.billing_cycle));
        await pool.query(
          'UPDATE subscriptions SET next_billing_date = $1, billing_anchor_day = $2 WHERE id = $3',
          [billingDate.toISOString(), billingDate.getUTCDate(), sub.id]
        );
      }

      const days = Math.ceil((billingDate - now) / 86400000);
      if (days <= renewalAlertDays && days >= -1) {
        alerts.push({
          id: `renewal-${sub.id}`,
          type: 'renewal_alert',
          title: T.renewalTitle(sub.name, T.when(days)),
          message: T.renewalBody(sub.name, formatEmailPrice(sub.price, sub.currency, sym, null, lang)),
          subscriptionId: sub.id,
          subscriptionName: sub.name,
          severity: days <= 1 ? 'high' : days <= 3 ? 'medium' : 'low',
        });
      }
      if (sub.trial_end_date) {
        const trialDays = Math.ceil((new Date(sub.trial_end_date) - now) / 86400000);
        if (trialDays >= 0 && trialDays <= 3) {
          alerts.push({
            id: `trial-${sub.id}`,
            type: 'trial_alert',
            title: T.trialTitle(sub.name, T.when(trialDays)),
            message: T.trialBody(sub.name),
            subscriptionId: sub.id,
            subscriptionName: sub.name,
            severity: trialDays === 0 ? 'high' : 'medium',
          });
        }
      }
    }

    /* NO SPENDING ALERT, removed 2026-11-08. It fired whenever a one currency
       monthly total passed a fixed 200, in whatever currency that was: a
       number the user never chose, which tracking insurance and utilities (as
       the empty state invites) passes with ordinary use, and 200 yen passes
       with one subscription. It carried no subscription id, so the dashboard
       counted it in its red alerts row, permanently, with nothing to dismiss
       and, since the redesign, no switch either (the old one was never read
       here). A count that never goes to zero trains people to stop reading
       it, and that row exists for renewals. The dashboard already shows the
       total, and the budget goal is a threshold the user sets themselves.
       notification_preferences.spending_alerts stays, unread: installed
       builds still send and display it. */
    res.json(trpc(alerts));
  } catch (err) {
    handleError(err, res);
  }
});

// ── Notifications ─────────────────────────────────────────────────────────────

app.get('/api/trpc/notifications.getHistory', authMiddleware, async (req, res) => {
  try {
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 50, 1), 100);
    const result = await pool.query(
      'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2',
      [req.userId, limit]
    );
    res.json(trpc(result.rows.map(formatNotification)));
  } catch (err) {
    handleError(err, res);
  }
});

app.get('/api/trpc/notifications.getUnreadCount', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT COUNT(*) as c FROM notifications WHERE user_id = $1 AND is_read = FALSE',
      [req.userId]
    );
    res.json(trpc({ unreadCount: parseInt(result.rows[0].c) }));
  } catch (err) {
    handleError(err, res);
  }
});

app.post('/api/trpc/notifications.markAsRead', authMiddleware, async (req, res) => {
  try {
    const raw = req.body.id || req.body.notificationId;
    const id = raw ? requestId(raw) : null;
    if (raw && !id) return res.status(400).json({ error: 'Notification id required' });
    if (id) {
      await pool.query('UPDATE notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2', [id, req.userId]);
    } else {
      await pool.query('UPDATE notifications SET is_read = TRUE WHERE user_id = $1', [req.userId]);
    }
    res.json(trpc({ success: true }));
  } catch (err) {
    handleError(err, res);
  }
});

// ── Notification Preferences ──────────────────────────────────────────────────

app.get('/api/trpc/notifications.getPreferences', authMiddleware, async (req, res) => {
  try {
    await pool.query('INSERT INTO notification_preferences (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [req.userId]);
    const result = await pool.query(
      'SELECT np.*, u.email_opt_out FROM notification_preferences np JOIN users u ON u.id = np.user_id WHERE np.user_id = $1',
      [req.userId]
    );
    const p = result.rows[0];
    // A NULL left by the old full-overwrite update reads as the column default,
    // so the app never receives a value that is neither on nor off.
    res.json(trpc({
      renewalAlerts: p.renewal_alerts ?? true,
      spendingAlerts: p.spending_alerts ?? true,
      weeklySummary: p.weekly_summary ?? true,
      pushEnabled: p.push_enabled ?? true,
      /* OFF ONCE THEY HAVE UNSUBSCRIBED. The email link sets only
         users.email_opt_out, so this used to report the switch as still on,
         and the app posts every field on any change: turning push alerts off
         sent emailReminders: true, which updatePreferences rightly reads as
         consent and so cleared the unsubscribe. Somebody who had unsubscribed
         was re-subscribed by touching an unrelated switch (found 2026-11-17).
         Reporting what actually happens closes it for every installed build. */
      emailReminders: (p.email_reminders ?? false) && p.email_opt_out !== true,
      renewalAlertDays: p.renewal_alert_days ?? 3,
    }));
  } catch (err) {
    handleError(err, res);
  }
});

app.post('/api/trpc/notifications.updatePreferences', authMiddleware, async (req, res) => {
  try {
    const { renewalAlerts, spendingAlerts, weeklySummary, pushEnabled, emailReminders, renewalAlertDays } = req.body;
    /* A PARTIAL UPDATE, the same rule settings.update follows: a field that is
       absent or not a boolean is left as it is. It used to be written straight
       through, so a missing key stored NULL (which the app reads as neither on
       nor off), a missing emailReminders switched email reminders OFF, and a
       missing or unexpected renewalAlertDays reset somebody's seven day choice
       to three. The app sends every field today; this is what keeps an older
       or newer client from quietly rewriting the ones it did not mean to. */
    const bool = (v) => (typeof v === 'boolean' ? v : null);
    const allowedRenewalAlertDays = [1, 3, 7];
    const safeRenewalAlertDays = allowedRenewalAlertDays.includes(renewalAlertDays) ? renewalAlertDays : null;
    await pool.query('INSERT INTO notification_preferences (user_id) VALUES ($1) ON CONFLICT DO NOTHING', [req.userId]);
    await pool.query(
      `UPDATE notification_preferences SET
         renewal_alerts = COALESCE($1, renewal_alerts),
         spending_alerts = COALESCE($2, spending_alerts),
         weekly_summary = COALESCE($3, weekly_summary),
         push_enabled = COALESCE($4, push_enabled),
         email_reminders = COALESCE($5, email_reminders),
         renewal_alert_days = COALESCE($6, renewal_alert_days)
       WHERE user_id = $7`,
      [bool(renewalAlerts), bool(spendingAlerts), bool(weeklySummary), bool(pushEnabled), bool(emailReminders), safeRenewalAlertDays, req.userId]
    );
    /* TURNING EMAIL REMINDERS BACK ON HAS TO UNDO THE UNSUBSCRIBE. The footer
       link sets users.email_opt_out, both mail queries filter on it, and the
       unsubscribe page tells people they can switch reminders back on in the
       app. Nothing cleared the flag, so that switch did nothing: a Premium user
       who had once unsubscribed paid for email reminders that never came. An
       explicit true from the person is the consent the flag was waiting for. */
    if (emailReminders === true) {
      await pool.query('UPDATE users SET email_opt_out = FALSE WHERE id = $1', [req.userId]);
    }
    res.json(trpc({ success: true }));
  } catch (err) {
    handleError(err, res);
  }
});

// Sends email renewal reminders for all users who have email_reminders = true.
// Call this daily via a cron job or Railway scheduled task.
app.post('/api/trpc/reminders.sendEmailReminders', async (req, res) => {
  // Simple shared secret to prevent unauthorised triggering
  const secret = req.headers['x-cron-secret'];
  if (!secretMatches(secret, process.env.CRON_SECRET)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    // currency_symbol comes along for the ride rather than being fetched per
    // user inside the loop. LEFT JOIN because a user who never opened settings
    // has no row there.
    const usersResult = await pool.query(`
      SELECT u.id, u.email, u.name, u.language, us.currency_symbol
      FROM users u
      JOIN notification_preferences np ON np.user_id = u.id
      LEFT JOIN user_settings us ON us.user_id = u.id
      WHERE np.email_reminders = TRUE AND u.is_verified = TRUE
        AND u.email_opt_out IS NOT TRUE
        AND (u.is_paid = TRUE OR u.bonus_premium_until > NOW())
    `);

    let sent = 0;
    const now = new Date();
    const in3Days = new Date(now.getTime() + 3 * 86400000);

    for (const user of usersResult.rows) {
      /* STALE DATES ARE WALKED FORWARD HERE, not only in alerts.list. That was
         the one place a passed billing date ever advanced, and it only runs
         when the app is opened, so a Premium user who stopped opening it got
         one reminder email and then none: the stored date sat in the past and
         never matched the window again. The advance is the same one
         alerts.list does (to today, from the stored anchor), and it is
         written back so the two paths agree. */
      const candidates = await pool.query(
        `SELECT * FROM subscriptions
         WHERE user_id = $1
           AND is_active = TRUE
           AND cancelled_at IS NULL
           AND next_billing_date <= $2`,
        [user.id, in3Days.toISOString()]
      );
      const today = startOfUtcDay(now);
      const due = [];
      for (const s of candidates.rows) {
        const stored = new Date(s.next_billing_date);
        const { date: current, advanced } = advanceBillingDate(stored, s.billing_cycle, today, s.billing_anchor_day);
        if (advanced) {
          await pool.query('UPDATE subscriptions SET next_billing_date = $1 WHERE id = $2', [current.toISOString(), s.id]);
          s.next_billing_date = current;
        }
        // skip anything already reminded for THIS billing date
        const remindedFor = s.reminder_sent_for ? new Date(s.reminder_sent_for).getTime() : null;
        if (current >= now && current <= in3Days && remindedFor !== current.getTime()) due.push(s);
      }
      const subsResult = { rows: due };
      if (subsResult.rows.length === 0) continue;

      const lang = user.language === 'de' ? 'de' : 'en';
      const c = REMINDER_EMAIL[lang];

      /* Subscription names are user-supplied, so they are escaped before going
         anywhere near email HTML. The price is shown in the ROW's own currency,
         never the account's symbol: a row shows its own currency and is never
         converted, which is the rule everywhere else in this product. This
         template used to print the account symbol, so a euro Netflix row read
         "$15.99" for anybody whose setting said dollars. */
      const rows = subsResult.rows.map(s =>
        `<tr>
          <td style="padding:8px;border-bottom:1px solid #E2E6E9">${escapeHtml(s.name || '')}</td>
          <td style="padding:8px;border-bottom:1px solid #E2E6E9">${escapeHtml(formatEmailPrice(s.price, s.currency, user.currency_symbol, s.billing_cycle, lang))}</td>
          <td style="padding:8px;border-bottom:1px solid #E2E6E9">${escapeHtml(formatEmailDate(s.next_billing_date, lang))}</td>
        </tr>`
      ).join('');

      const delivered = await sendEmail(
        user.email,
        c.subject(subsResult.rows.length),
        `<div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;background:#F3F5F6;border-radius:12px">
          <h2 style="color:#142B3A;margin-bottom:4px">${escapeHtml(c.greeting(user.name))}</h2>
          <p style="color:#52616B;margin-bottom:20px">${c.intro}</p>
          <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;background:#FFFFFF;border-radius:8px;overflow:hidden;border:1px solid #E2E6E9">
            <thead>
              <tr style="background:#E7EBEE">
                <th style="padding:10px;text-align:left;font-size:12px;color:#52616B">${c.colService}</th>
                <th style="padding:10px;text-align:left;font-size:12px;color:#52616B">${c.colPrice}</th>
                <th style="padding:10px;text-align:left;font-size:12px;color:#52616B">${c.colDate}</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <div style="text-align:center;margin-top:24px">
            <a href="trimio://subscriptions?from=renewal_reminder" style="display:inline-block;background:#142B3A;color:#fff;font-weight:600;font-size:14px;text-decoration:none;padding:12px 28px;border-radius:8px">${c.button}</a>
          </div>
          <p style="color:#52616B;font-size:12px;margin-top:20px">${c.manage}</p>
          ${emailFooter(unsubscribeUrlFor(user.id), lang, 'reminders')}
        </div>`,
        { unsubscribeUrl: unsubscribeUrlFor(user.id) }
      ).then(() => true).catch(e => { console.error(`Email failed for user ${user.id}:`, logSafe(e)); return false; });

      /* Mark ONLY after the send actually succeeded, so a Brevo outage means a
         retry on the next run rather than a renewal that silently never gets
         its reminder. The old code incremented `sent` inside a catch-and-
         continue, so the number it reported was attempts rather than
         deliveries. */
      if (delivered) {
        await pool.query(
          'UPDATE subscriptions SET reminder_sent_for = next_billing_date WHERE id = ANY($1::int[])',
          [subsResult.rows.map(r => r.id)]
        );
        sent++;
      }
    }

    res.json({ success: true, emailsSent: sent });
  } catch (err) {
    handleError(err, res);
  }
});

// Sends a win-back email ~1 day after a user cancels (turns off auto-renew),
// while they still have access until their period expires. Built directly on
// our own transactional email sending rather than Brevo Automation, since
// workflow configuration there is gated behind a plan we don't have.
// Call this daily via the same cron job/scheduler as sendEmailReminders.
app.post('/api/trpc/reminders.sendWinBackEmails', async (req, res) => {
  const secret = req.headers['x-cron-secret'];
  if (!secretMatches(secret, process.env.CRON_SECRET)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const usersResult = await pool.query(`
      SELECT id, email, name, last_plan, language
      FROM users
      WHERE is_paid = TRUE
        AND is_verified = TRUE
        AND cancelled_at IS NOT NULL
        AND cancelled_at <= NOW() - INTERVAL '4 days'
        AND win_back_sent_at IS NULL
        AND email_opt_out IS NOT TRUE
    `);

    let sent = 0;
    for (const user of usersResult.rows) {
      const lang = user.language === 'de' ? 'de' : 'en';
      const c = WIN_BACK_EMAIL[lang];
      const delivered = await sendEmail(
        user.email,
        c.subject(user.name),
        `<div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;background:#F3F5F6;border-radius:12px">
          <h2 style="color:#142B3A;margin-bottom:8px">${escapeHtml(c.heading(user.last_plan))}</h2>
          <p style="color:#52616B">${c.body}</p>
          <div style="text-align:center;margin-top:24px">
            <a href="trimio://upgrade" style="display:inline-block;background:#142B3A;color:#fff;font-weight:600;font-size:14px;text-decoration:none;padding:12px 28px;border-radius:8px">${c.button}</a>
          </div>
          <p style="color:#52616B;font-size:12px;margin-top:20px">${c.small}</p>
          ${emailFooter(unsubscribeUrlFor(user.id), lang, 'premium')}
        </div>`,
        { unsubscribeUrl: unsubscribeUrlFor(user.id) }
      ).then(() => true).catch(e => { console.error(`Win-back email failed for user ${user.id}:`, logSafe(e)); return false; });

      /* Mark ONLY after the send succeeded, the same rule the renewal reminder
         above already follows and for the same reason. This used to mark the
         row sent whatever happened, so a Brevo outage on the one day somebody
         became eligible meant they were never written to at all, and the
         reported count was attempts rather than deliveries. */
      if (delivered) {
        await pool.query('UPDATE users SET win_back_sent_at = NOW() WHERE id = $1', [user.id]);
        sent++;
      }
    }

    res.json({ success: true, emailsSent: sent });
  } catch (err) {
    handleError(err, res);
  }
});

/* ── Signup funnel, for the owner ───────────────────────────────────────────
   Answers "of the people who installed, how far did they get" in one request,
   because the honest answer was otherwise a psql session in the Railway console
   on the day the first ad ran, and Brevo had just read zero for a reason that
   had nothing to do with the funnel (Google sign in sends no email at all).

   COHORTS, NOT TOTALS. Each window counts the users CREATED inside it and then
   asks how far those same users got, so every number is a fraction of the
   signups line above it. A total of everybody who ever added a subscription
   would mix this week's ad traffic with July's test accounts.

   ROLLING WINDOWS rather than calendar days, deliberately: "today" depends on
   whose midnight, and the owner reads this from Vienna against a server in
   UTC. last24h means the same thing everywhere. ?since=<ISO date> adds one
   window from an exact moment, such as when an ad went live.

   AGGREGATE COUNTS ONLY. No email, no name, no id leaves this route, so even a
   leaked CRON_SECRET exposes a handful of integers.

   atFreeLimit MIRRORS THE GATE in subscriptions.create exactly: active rows,
   cancelled_at IS NULL, compared against FREE_SUBSCRIPTION_LIMIT. It is the
   only population that has ever been shown the price, so it is the one that
   says whether the price is the blocker. A count that drifted from the gate
   would answer a different question with the same name.

   GOOGLE'S TEST ROBOTS ARE NOT SIGNUPS. Play's pre-launch report runs robot
   devices on every uploaded build, and Google's help says the crawler signs in
   by itself when an app offers Sign in with Google; those accounts are on
   @cloudtestlabaccounts.com. Counted, they inflate signups and drag
   addedSubscription down, which is the number the activation work is judged
   by. So every count below leaves them out and excludedTestLab says how many
   were left out. The owner's own demo account for those robots, on
   testmail.app (`@inbox.testmail.app`, 2026-12-15), is left out the same way: it is a test login,
   not a customer. The email is read for that one domain test and never leaves
   the query. */
async function funnelCounts(sinceValue) {
  const { rows } = await pool.query(
    `WITH everyone AS (
       SELECT u.google_id, u.is_verified, u.is_paid, u.bonus_premium_until,
              u.trial_started_at, u.referred_by, u.referral_rewarded, u.language,
              (LOWER(u.email) LIKE '%@cloudtestlabaccounts.com' OR LOWER(u.email) LIKE '%@inbox.testmail.app') AS test_lab,
              COALESCE(s.total, 0)  AS subs_total,
              COALESCE(s.active, 0) AS subs_active
         FROM users u
         LEFT JOIN (
           SELECT user_id,
                  COUNT(*) AS total,
                  COUNT(*) FILTER (WHERE cancelled_at IS NULL) AS active
             FROM subscriptions
            GROUP BY user_id
         ) s ON s.user_id = u.id
        WHERE u.created_at >= $1::timestamptz
     ),
     cohort AS (SELECT * FROM everyone WHERE test_lab IS NOT TRUE)
     SELECT
       (SELECT COUNT(*) FROM everyone WHERE test_lab IS TRUE)::int           AS test_lab,
       COUNT(*)::int                                                           AS signups,
       COUNT(*) FILTER (WHERE google_id IS NOT NULL)::int                      AS via_google,
       COUNT(*) FILTER (WHERE google_id IS NULL)::int                          AS via_email,
       COUNT(*) FILTER (WHERE google_id IS NULL AND is_verified IS TRUE)::int  AS email_verified,
       COUNT(*) FILTER (WHERE subs_total >= 1)::int                            AS added_subscription,
       COUNT(*) FILTER (WHERE subs_active >= $2)::int                          AS at_free_limit,
       COUNT(*) FILTER (WHERE is_paid IS TRUE)::int                            AS paid,
       COUNT(*) FILTER (WHERE is_paid IS NOT TRUE
                          AND bonus_premium_until > NOW())::int                AS bonus_premium,
       COUNT(*) FILTER (WHERE trial_started_at IS NOT NULL)::int               AS trial_started,
       COUNT(*) FILTER (WHERE trial_started_at IS NOT NULL AND is_paid IS NOT TRUE
                          AND bonus_premium_until > NOW())::int                AS trial_active,
       COUNT(*) FILTER (WHERE trial_started_at IS NOT NULL
                          AND is_paid IS TRUE)::int                            AS trial_paid,
       COUNT(*) FILTER (WHERE referred_by IS NOT NULL)::int                    AS referred,
       COUNT(*) FILTER (WHERE referral_rewarded IS TRUE)::int                  AS referral_rewarded,
       COUNT(*) FILTER (WHERE language = 'de')::int                            AS lang_de,
       COUNT(*) FILTER (WHERE language = 'en')::int                            AS lang_en,
       COUNT(*) FILTER (WHERE language IS NULL)::int                           AS lang_unknown
     FROM cohort`,
    [sinceValue, FREE_SUBSCRIPTION_LIMIT]
  );
  const r = rows[0];
  return {
    signups: r.signups,
    viaGoogle: r.via_google,
    viaEmail: r.via_email,
    emailVerified: r.email_verified,
    addedSubscription: r.added_subscription,
    atFreeLimit: r.at_free_limit,
    paid: r.paid,
    bonusPremium: r.bonus_premium,
    /* The reverse trial's cohort. trial.paid against trial.started is the
       success bar: at least 1 in 15 within 30 days of signing up. bonusPremium
       above now includes everybody still inside their trial. */
    trial: { started: r.trial_started, active: r.trial_active, paid: r.trial_paid },
    referred: r.referred,
    referralRewarded: r.referral_rewarded,
    language: { de: r.lang_de, en: r.lang_en, unknown: r.lang_unknown },
    excludedTestLab: r.test_lab,
  };
}

async function adminFunnel(req, res) {
  // Same secret and same constant-time check as the two cron routes above, so
  // an unset CRON_SECRET rejects everybody rather than admitting everybody.
  if (!secretMatches(req.headers['x-cron-secret'], process.env.CRON_SECRET)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  let since = null;
  if (req.query.since != null) {
    const ms = Date.parse(String(req.query.since));
    if (!Number.isFinite(ms)) {
      return res.status(400).json({ error: 'since must be an ISO date, for example 2026-10-01T08:00:00Z' });
    }
    since = new Date(ms);
  }
  try {
    const now = Date.now();
    const windows = {
      last24h: await funnelCounts(new Date(now - 24 * 60 * 60 * 1000)),
      last7d: await funnelCounts(new Date(now - 7 * 24 * 60 * 60 * 1000)),
      allTime: await funnelCounts('-infinity'),
    };
    if (since) windows.since = { from: since.toISOString(), ...(await funnelCounts(since)) };
    res.set('Cache-Control', 'no-store');
    res.json({ generatedAt: new Date(now).toISOString(), freeLimit: FREE_SUBSCRIPTION_LIMIT, windows });
  } catch (err) {
    handleError(err, res);
  }
}

app.get('/api/admin/funnel', adminFunnel);

/* ── Which address does req.ip hold behind Railway? ──────────────────────────
   Every rate limit keys on req.ip, and `trust proxy` 1 makes that the LAST
   X-Forwarded-For entry. That is the client only if Railway's edge appends the
   address it saw, with no second hop behind it. Railway documents neither, and
   its staff have answered both ways, so this asks the deployed server instead.
   The caller sends the documentation address 203.0.113.7 (TEST-NET-3, routed
   nowhere) in X-Forwarded-For and X-Real-IP. The answer is booleans and counts
   only, never an address, behind the funnel's secret:
     reqIpIsMarker true   the spoof became req.ip
     realIpIsMarker true  the spoof became X-Real-IP: the limits are bypassable
     realIpIndexInXff 0   X-Real-IP is the first address Railway recorded, the client
     keyFollowsRealIp     the limiters key on X-Real-IP, as rateLimitKey intends
   First reading, 2026-12-07: two public XFF entries, req.ip the last and NOT
   X-Real-IP, neither the spoof. That is why rateLimitKey reads X-Real-IP.
   Kept after the reading on purpose: Railway can change its edge again. */
const PROXY_PROBE_MARKER = '203.0.113.7';

function isPrivateAddress(ip) {
  const a = String(ip || '').trim().toLowerCase().replace(/^::ffff:/, '');
  const v4 = a.match(/^(\d+)\.(\d+)\.\d+\.\d+$/);
  if (v4) {
    const [p, q] = [Number(v4[1]), Number(v4[2])];
    return p === 10 || p === 127 || (p === 172 && q >= 16 && q <= 31)
      || (p === 192 && q === 168) || (p === 100 && q >= 64 && q <= 127)
      || (p === 169 && q === 254);
  }
  return a === '::1' || /^f[cd][0-9a-f]{0,2}:/.test(a) || /^fe[89ab][0-9a-f]?:/.test(a);
}

function proxyProbe(req, res) {
  if (!secretMatches(req.headers['x-cron-secret'], process.env.CRON_SECRET)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const bare = (v) => String(v || '').trim().toLowerCase().replace(/^::ffff:/, '');
  const xff = String(req.headers['x-forwarded-for'] || '').split(',').map(bare).filter(Boolean);
  const real = bare(req.headers['x-real-ip']);
  const ip = bare(req.ip);
  res.json({
    xffEntries: xff.length,
    markerIndexInXff: xff.indexOf(PROXY_PROBE_MARKER),
    xffPrivate: xff.map(isPrivateAddress),
    realIpPresent: real !== '',
    realIpIsMarker: real === PROXY_PROBE_MARKER,
    realIpPrivate: real ? isPrivateAddress(real) : null,
    reqIpIsMarker: ip === PROXY_PROBE_MARKER,
    reqIpPrivate: isPrivateAddress(ip),
    reqIpIsLastXff: xff.length > 0 && ip === xff[xff.length - 1],
    reqIpEqualsRealIp: real !== '' && ip === real,
    realIpIndexInXff: real === '' ? -1 : xff.indexOf(real),
    keyFollowsRealIp: real !== '' && rateLimitKey(req) === rateLimitKey({ ip: real }),
  });
}
app.get('/api/admin/proxy-probe', proxyProbe);

// ── App version check ──────────────────────────────────────────────────────
// Lets the app nudge users still on an old native build to update from the
// Play Store — set MIN_ANDROID_VERSION_CODE in Railway to require an update;
// leave it unset (defaults to 0) to never prompt.

app.get('/api/trpc/appVersion.check', (_, res) => {
  res.json({
    minVersionCode: parseInt(process.env.MIN_ANDROID_VERSION_CODE, 10) || 0,
    updateUrl: 'https://play.google.com/store/apps/details?id=com.trimio.app',
  });
});

// ── Health ────────────────────────────────────────────────────────────────────

// The uptime ping on cron-job.org reads this, so a 200 has to mean the service
// can do its job. Nothing here works without the database, and a process that
// is up while Postgres is not would otherwise answer "ok" through the outage.
// The timeout keeps a hung connection from hanging the ping as well.
const HEALTH_DB_TIMEOUT_MS = 5000;
/* ONE PROBE AT A TIME, ITS ANSWER REUSED FOR A FEW SECONDS (audit 2026-12-15).
   /health is public and deliberately unthrottled, because the uptime ping and
   Railway's check must never be answered 429. It used to run a query per
   request, so a flood of it could hold every connection in the pool (pg's
   default is 10) and starve real users' requests. Now any number of requests
   share one in flight probe and reuse its answer for HEALTH_CACHE_MS, so the
   database sees at most one health query every few seconds. */
const HEALTH_CACHE_MS = 5000;
let healthLast = null;
let healthInFlight = null;
function probeDatabase() {
  if (healthLast && Date.now() - healthLast.at < HEALTH_CACHE_MS) return Promise.resolve(healthLast.ok);
  if (healthInFlight) return healthInFlight;
  let timer;
  healthInFlight = Promise.race([
    pool.query('SELECT 1'),
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('timeout')), HEALTH_DB_TIMEOUT_MS); }),
  ]).then(() => true, () => false).then((ok) => {
    clearTimeout(timer);
    healthLast = { at: Date.now(), ok };
    healthInFlight = null;
    return ok;
  });
  return healthInFlight;
}
app.get('/health', async (_, res) => {
  if (await probeDatabase()) return res.json({ status: 'ok' });
  res.status(503).json({ status: 'error', database: 'unreachable' });
});

/* The last stop for a request that never reached its handler: broken JSON, a body
   over the 100 KB limit, a path that does not decode. Express's own page answers
   HTML, and with the stack in it whenever NODE_ENV is not "production", so this
   does not rest on that one variable. Must stay after every route. */
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || err.statusCode;
  if (status >= 400 && status < 500) return res.status(status).json({ error: 'Invalid request' });
  return handleError(err, res);
});

// Railway's private network can come up a moment after the container does, so
// the first lookup of postgres.railway.internal answers ENOTFOUND and a single
// attempt took the whole service down (2026-10-24). Only errors that mean "the
// database is not reachable YET" are retried; anything else, a failing
// migration included, still exits at once. 57P03 is PostgreSQL saying it is still
// starting up, and a timeout carries no code at all (2026-12-27): connecting, or
// a migration still waiting behind the old instance, which the retry finds done.
const DB_BOOT_RETRYABLE = new Set(['ENOTFOUND', 'EAI_AGAIN', 'ECONNREFUSED', 'ETIMEDOUT', 'ECONNRESET', '57P03']);
const isDbNotReachableYet = (err) => !!err
  && (DB_BOOT_RETRYABLE.has(err.code) || (!err.code && /(connect|query read).*timeout|timeout.*connect/i.test(err.message)));
const DB_BOOT_ATTEMPTS = 10;

async function initDBWithRetry() {
  for (let attempt = 1; ; attempt++) {
    try {
      return await initDB();
    } catch (err) {
      if (!isDbNotReachableYet(err) || attempt >= DB_BOOT_ATTEMPTS) throw err;
      const waitMs = Math.min(attempt * 1000, 5000);
      console.warn(`DB not reachable yet (${err.code || err.message}), attempt ${attempt}/${DB_BOOT_ATTEMPTS}, retrying in ${waitMs} ms`);
      await new Promise(resolve => setTimeout(resolve, waitMs));
    }
  }
}

initDBWithRetry()
  .then(() => app.listen(PORT, () => console.log(`Trimio backend running on port ${PORT}`)))
  .catch(err => { console.error('DB init failed:', logSafe(err)); process.exit(1); });
