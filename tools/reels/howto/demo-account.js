// The how-to videos' demo account: euro rows at the catalogue's checked DACH prices, so every
// price on screen is a real one, and YouTube Premium as a free trial ending tomorrow (the card the
// long video shows). Against the local backend on :3000 (tools/reels/README.md, "How-to videos").
//   node tools/reels/howto/demo-account.js <en|de> <token file>
// Then mark it verified: update users set is_verified = true where email like 'howto-%';
const [lang, out] = process.argv.slice(2);
const base = 'http://127.0.0.1:3000/api';
const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
// name, price, category, days to the next charge, trial ends in (days)
const rows = [
  ['YouTube Premium', 14.99, 'entertainment', 1, 1],   // verified 2026-10-0x, DACH
  ['Disney+', 10.99, 'streaming', 5],                   // verified 2026-09-05
  ['Netflix Standard', 15.99, 'streaming', 9],          // verified 2026-09-05
  ['Spotify Premium', 12.99, 'entertainment', 14],      // verified 2026-09-05
  ['Amazon Prime', 8.99, 'streaming', 21],              // verified 2026-09-05
];
(async () => {
  const email = `howto-${lang}-${Date.now()}@example.com`;
  const hdr = { 'content-type': 'application/json', 'accept-language': lang };
  const reg = await (await fetch(base + '/auth/register', { method: 'POST', headers: hdr, body: JSON.stringify({ email, password: 'Preview123', name: lang === 'de' ? 'Lena' : 'Mia' }) })).json();
  const h = { ...hdr, authorization: 'Bearer ' + reg.token };
  await fetch(base + '/trpc/settings.update', { method: 'POST', headers: h, body: JSON.stringify({ currency: 'EUR', currencySymbol: '€' }) });
  for (const [name, price, category, n, trial] of rows) {
    const body = { name, price, billingCycle: 'monthly', category, currency: 'EUR', nextBillingDate: day(n) };
    if (trial) body.trialEndDate = day(trial);
    const c = await fetch(base + '/trpc/subscriptions.create', { method: 'POST', headers: h, body: JSON.stringify(body) });
    if (!c.ok) console.log('create failed', name, c.status, await c.text());
  }
  require('fs').writeFileSync(out, reg.token + ' ' + reg.refreshToken);
  console.log(email, reg.user.id);
})();
