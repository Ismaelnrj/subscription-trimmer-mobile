// Contrast of every text layer against what is really behind it: the solid field, or the photo's pixels.
//   node store-assets/social/trimio-journal/templates/qa.js
// Renders journal.html twice, once as built and once with all text hidden, then for each text element
// compares its colour with the median of the bare slide's pixels under it (WCAG 2 ratio). Exit 1 under 4.5:1.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const fonts = path.join(__dirname, '../../../../assets/fonts');
const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
  .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 }, deviceScaleFactor: 1 });
  await p.route('http://journal.local/**', (r) => {
    const u = new URL(r.request().url()).pathname;
    const f = u === '/page.html' ? path.join(__dirname, 'journal.html') : u.startsWith('/fonts/') ? path.join(fonts, u.slice(7)) : u.startsWith('/img/') ? path.join(root, u.slice(5)) : null;
    if (!f || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: f.endsWith('.png') ? 'image/png' : f.endsWith('.jpg') ? 'image/jpeg' : f.endsWith('.ttf') ? 'font/ttf' : 'text/html', body: fs.readFileSync(f) });
  });
  await p.goto('http://journal.local/page.html');
  await p.evaluate(() => document.fonts.ready);
  // Every element that paints its own text, with its colour and box relative to its slide.
  const items = await p.evaluate(() => [...document.querySelectorAll('.slide')].flatMap((sl, i) => {
    const s = sl.getBoundingClientRect();
    return [...sl.querySelectorAll('*')].filter((el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()))
      .map((el) => { const r = el.getBoundingClientRect(); const c = getComputedStyle(el);
        return { slide: i, id: sl.dataset.id, text: el.innerText.trim().slice(0, 34), color: c.color.match(/\d+/g).slice(0, 3).map(Number),
          size: parseFloat(c.fontSize), x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height }; });
  }));
  await p.addStyleTag({ content: '.slide *{color:transparent!important;border-color:transparent!important} .slide img,.slide i{visibility:hidden}' });
  const n = await p.locator('.slide').count();
  const shots = [];
  for (let i = 0; i < n; i++) shots.push(await p.locator('.slide').nth(i).screenshot());
  // Median background under each text box, measured in the page itself from the bare screenshot.
  const res = await p.evaluate(async ({ items, shots }) => {
    const imgs = await Promise.all(shots.map((s) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.src = 'data:image/png;base64,' + s; })));
    return items.map((t) => {
      const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(t.w)); c.height = Math.max(1, Math.round(t.h));
      const g = c.getContext('2d'); g.drawImage(imgs[t.slide], -Math.round(t.x), -Math.round(t.y));
      const d = g.getImageData(0, 0, c.width, c.height).data; const ch = [[], [], []];
      for (let k = 0; k < d.length; k += 4) for (let j = 0; j < 3; j++) ch[j].push(d[k + j]);
      return { ...t, bg: ch.map((a) => a.sort((x, y) => x - y)[a.length >> 1]) };
    });
  }, { items, shots: shots.map((s) => s.toString('base64')) });
  let fail = 0;
  for (const t of res) {
    const r = ratio(t.color, t.bg);
    if (r < 4.5) fail++;
    console.log(`${t.id.padEnd(7)} ${r.toFixed(2).padStart(6)}:1 ${r < 4.5 ? 'FAIL' : 'ok  '} ${String(t.size).padStart(3)}px  ${t.text.replace(/\n/g, ' ')}`);
  }
  console.log(fail ? `${fail} text layers under 4.5:1` : `all ${res.length} text layers at 4.5:1 or better`);
  process.exitCode = fail ? 1 : 0;
  await b.close();
})();
