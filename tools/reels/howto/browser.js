// The real app in Chromium for the how-to videos: signed in as a demo account, the Railway host sent
// to the local backend, analytics and payments cut off, a touch dot on every tap.
const fs = require('fs');
module.exports = (lang, tokenFile) => {
  const [token, refresh] = fs.readFileSync(tokenFile, 'utf8').trim().split(' ');
  return async function page(b, w, h, route = '/subscriptions') {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 3, locale: lang === 'de' ? 'de-DE' : 'en-US', colorScheme: 'light' });
  await ctx.addInitScript(([t, r, lang]) => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      const s = (k, v) => localStorage.setItem('ss_' + k, v);
      s('auth_token', t); s('refresh_token', r); s('onboarding_done', 'true');
      s('app_language', lang); s('theme_mode', 'light');
      s('review_renewal_state_v2', JSON.stringify({ lastShown: Date.now(), count: 3 }));
      s('selected_currency', JSON.stringify({ code: 'EUR', symbol: '€', name: 'Euro' })); s('base_currency_code', 'EUR');
      s('whats_new_seen', 'all');
    }
    addEventListener('pointerdown', (e) => {
      const d = document.createElement('div');
      Object.assign(d.style, { position: 'fixed', left: (e.clientX - 22) + 'px', top: (e.clientY - 22) + 'px', width: '44px', height: '44px',
        borderRadius: '50%', background: 'rgba(20,43,58,0.28)', border: '2px solid rgba(255,255,255,0.9)', pointerEvents: 'none', zIndex: 99999,
        transition: 'transform 450ms ease-out, opacity 450ms ease-out' });
      document.body.appendChild(d);
      requestAnimationFrame(() => { d.style.transform = 'scale(1.5)'; d.style.opacity = '0'; });
      setTimeout(() => d.remove(), 600);
    }, true);
  }, [token, refresh, lang]);
  await ctx.route(/subscription-trimmer-mobile-production\.up\.railway\.app/, async (route) => {
    const url = route.request().url().replace(/^https:\/\/subscription-trimmer-mobile-production\.up\.railway\.app/, 'http://127.0.0.1:3000');
    try {
      const res = await route.fetch({ url });
      await route.fulfill({ response: res, headers: { ...res.headers(), 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' } });
    } catch (e) { await route.abort(); }
  });
  await ctx.route(/posthog|sentry|frankfurter|revenuecat/, (r) => r.abort());
  const p = await ctx.newPage();
  p.errs = []; p.on('pageerror', (e) => p.errs.push(e.message.slice(0, 160)));
  ctx.on('page', (np) => np.close().catch(() => {}));
  await p.goto('http://localhost:8091' + route, { waitUntil: 'load' });
  await p.waitForTimeout(6000);
  return { ctx, p };
};
};
module.exports.box = async (loc) => { const b = await loc.first().boundingBox(); return b && [b.x, b.y, b.width, b.height].map((v) => Math.round(v * 3)); };
