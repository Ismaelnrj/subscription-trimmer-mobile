// Renders every .slide in a carousel page to its own PNG (1080x1350), with Montserrat from the repo.
//   node tools/reels/carousel/render.js <page.html> <image dir served as /img> <out dir>
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [html, imgDir, out] = process.argv.slice(2);
const fonts = path.join(__dirname, '../../../assets/fonts');
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  await p.route('http://carousel.local/**', (r) => {
    const u = new URL(r.request().url()).pathname;
    const f = u === '/page.html' ? html : u.startsWith('/fonts/') ? path.join(fonts, u.slice(7)) : u.startsWith('/img/') ? path.join(imgDir, u.slice(5)) : null;
    if (!f || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: f.endsWith('.png') ? 'image/png' : f.endsWith('.jpg') ? 'image/jpeg' : f.endsWith('.ttf') ? 'font/ttf' : 'text/html', body: fs.readFileSync(f) });
  });
  await p.goto('http://carousel.local/page.html');
  await p.evaluate(() => document.fonts.ready);
  const slides = p.locator('.slide');
  const n = await slides.count();
  // Nothing may leave the slide or run into the source line and footer: a cut line of text is the
  // first thing that makes a carousel look careless, and it is invisible in a small preview.
  const bad = await p.evaluate(() => [...document.querySelectorAll('.slide')].flatMap((sl, i) => {
    const r = sl.getBoundingClientRect();
    const reserved = sl.querySelector('.src') ? sl.querySelector('.src').getBoundingClientRect().top : r.bottom - 150;
    return [...sl.children].filter((c) => !c.matches('.foot,.src,.swipe,.art')).map((c) => [c, c.getBoundingClientRect()])
      .filter(([, b]) => b.top < r.top + 40 || b.bottom > reserved - 12)
      .map(([c]) => `slide ${i + 1}: "${c.innerText.slice(0, 40)}" runs out of its space`);
  }));
  if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1; }
  for (let i = 0; i < n; i++) await slides.nth(i).screenshot({ path: path.join(out, `slide-${i + 1}.png`) });
  fs.writeFileSync(path.join(out, 'text.txt'), (await p.locator('.slide').allInnerTexts()).join('\n\n'));
  console.log(n, 'slides to', out);
  await b.close();
})();
