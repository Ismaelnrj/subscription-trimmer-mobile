// Store screenshots of the real app (react-native-web) against the local real backend.
// Usage: node shoot.js <work dir> <lang> <shot day, 2027-01-08> [web port]
// Reads <work dir>/token-<lang> (demo-accounts.js), writes raw-<lang>-light/ and
// raw-<lang>-dark/. The app's clock is moved to 19:42 on the shot day, so the
// calendar shows a month with its renewals ahead and the greeting fits the
// status bar's clock. Nothing else about the app is changed.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [work, lang, shotDay, port = '8106'] = process.argv.slice(2);
const APP = `http://127.0.0.1:${port}`;
const API = 'http://127.0.0.1:3000';
const DE = lang === 'de';
const [token, refresh] = fs.readFileSync(path.join(work, `token-${lang}`), 'utf8').trim().split(' ');
const cur = DE ? { code: 'EUR', symbol: '€', name: 'Euro' } : { code: 'USD', symbol: '$', name: 'US Dollar' };
const next = new Date(Date.parse(shotDay + 'T12:00:00Z') + 7 * 86400000).toLocaleDateString(DE ? 'de-DE' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const RECEIPT = DE
  ? `Disney+\nWillkommen bei Disney+.\nDisney+ Standard: 10,99 € pro Monat\nNächste Zahlung: ${next}`
  : `YouTube\nThanks for joining YouTube Premium.\nYouTube Premium: $15.99 per month\nNext payment: ${next}`;
const SCREENS = {
  dashboard: { route: '/', wait: 'Netflix Standard' },
  calendar: { route: '/calendar', act: async (p) => {
    // The grid tab: the label also names the bottom tab, so take the one nearer the top.
    const tabs = p.getByText(DE ? 'Kalender' : 'Calendar', { exact: true });
    let best = null, bestY = 1e9;
    for (let i = 0; i < await tabs.count(); i++) { const bb = await tabs.nth(i).boundingBox(); if (bb && bb.y > 90 && bb.y < bestY) { bestY = bb.y; best = tabs.nth(i); } }
    await best.click();
  } },
  stats: { route: '/analytics' },
  cancel: { route: '/cancel-guide?name=' + encodeURIComponent('Netflix Standard') },
  // By the button, as a person does: opened from a cold link the form can meet an
  // account whose Premium has not loaded yet, which no phone does.
  paste: { route: '/subscriptions', wait: 'Netflix Standard', act: async (p) => {
    await p.getByText(require('../../locales/' + lang + '.json').subscriptions.pasteEmail, { exact: true }).first().click();
    const ta = p.locator('textarea').first();
    await ta.waitFor();
    await ta.fill(RECEIPT);
    await p.waitForTimeout(1200);
    await ta.evaluate((el) => { let n = el.parentElement; while (n && !(n.scrollHeight > n.clientHeight + 20 && getComputedStyle(n).overflowY !== 'visible')) n = n.parentElement; if (n) { const top = el.getBoundingClientRect().top - n.getBoundingClientRect().top + n.scrollTop; n.scrollTop = top - 150; } });
  } },
};
(async () => {
  const b = await chromium.launch();
  let ip = 0;
  const shoot = async (name, theme) => {
    const { route, wait, act } = SCREENS[name];
    // One address per page: the server allows 60 requests a minute for each.
    const from = `10.${DE ? 8 : 9}.${Date.now() % 250}.${++ip}`;
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, locale: DE ? 'de-DE' : 'en-US', timezoneId: DE ? 'Europe/Berlin' : 'America/New_York', colorScheme: theme, reducedMotion: 'reduce' });
    await ctx.addInitScript(([t, r, lang, theme, cur, shotDay]) => {
      const Real = Date, [y, m, d] = shotDay.split('-').map(Number);
      const off = new Real(y, m - 1, d, 19, 42).getTime() - Real.now();
      window.Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + off); } static now() { return Real.now() + off; } };
      const s = (k, v) => localStorage.setItem('ss_' + k, v);
      s('auth_token', t); s('refresh_token', r); s('onboarding_done', 'true');
      s('app_language', lang); s('theme_mode', theme); s('first_goal_dismissed', 'true');
      s('review_renewal_state_v2', JSON.stringify({ lastShown: Date.now(), count: 3 }));
      s('selected_currency', JSON.stringify(cur)); s('base_currency_code', cur.code);
    }, [token, refresh, lang, theme, cur, shotDay]);
    await ctx.route(/subscription-trimmer-mobile-production\.up\.railway\.app|localhost:3000/, async (route) => {
      const q = route.request(), u = new URL(q.url());
      const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
      if (q.method() === 'OPTIONS') return route.fulfill({ status: 204, headers: cors });
      const hd = await q.allHeaders();
      const r = await fetch(API + u.pathname + u.search, { method: q.method(), headers: { 'content-type': 'application/json', 'x-real-ip': from, authorization: hd.authorization || '', 'accept-language': lang }, body: q.postData() || undefined });
      await route.fulfill({ status: r.status, headers: { ...cors, 'content-type': 'application/json' }, body: Buffer.from(await r.arrayBuffer()) }).catch(() => {});
    });
    await ctx.route(/posthog|sentry|frankfurter|revenuecat/, (r) => r.abort());
    const p = await ctx.newPage();
    p.setDefaultTimeout(20000);
    p.on('pageerror', (e) => console.log(lang, name, 'PAGE ERROR', e.message.slice(0, 160)));
    await p.goto(APP + route, { waitUntil: 'load' });
    if (wait) await p.getByText(wait).first().waitFor();
    await p.waitForTimeout(3500);
    if (act) await act(p);
    await p.waitForTimeout(1500);
    const dir = path.join(work, `raw-${lang}-${theme}`);
    fs.mkdirSync(dir, { recursive: true });
    await p.screenshot({ path: path.join(dir, name + '.png') });
    console.log(lang, theme, name, 'ok');
    await ctx.close();
  };
  await Promise.all([...Object.keys(SCREENS).map((n) => shoot(n, 'light')), shoot('dashboard', 'dark')]);
  await b.close();
})().catch((e) => { console.error('FAILED', e.message.slice(0, 300)); process.exit(1); });
