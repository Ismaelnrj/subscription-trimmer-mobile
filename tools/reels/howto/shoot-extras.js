// The two other stills the long how-to video uses, both the real app: the dashboard (YouTube
// Premium's trial card, for "next time") and the subscription list (every guide is one tap away),
// each with the box of the YouTube Premium row measured so the crop follows the layout.
//   node tools/reels/howto/shoot-extras.js <outdir> <en|de> <token file>
const { chromium } = require('playwright');
const fs = require('fs');
const browser = require('./browser.js');
const [outdir, lang, tokenFile] = process.argv.slice(2);
const page = browser(lang, tokenFile);
(async () => {
  const b = await chromium.launch();
  const out = {};
  for (const [key, route] of [['dashboard', '/'], ['list', '/subscriptions']]) {
    const { ctx, p } = await page(b, 390, 1500, route);
    const still = `${outdir}/${key}-${lang}.png`;
    await p.screenshot({ path: still });
    out[key] = { still, row: await browser.box(p.getByText('YouTube Premium', { exact: true })), errors: p.errs };
    await ctx.close();
  }
  fs.writeFileSync(`${outdir}/extras-${lang}.json`, JSON.stringify(out, null, 1));
  console.log(JSON.stringify(out));
  await b.close();
})();
