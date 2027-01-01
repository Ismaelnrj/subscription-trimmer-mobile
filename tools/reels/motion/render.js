// Renders a scene from tools/reels/motion frame by frame in headless Chromium (WebGL through
// SwiftShader is enough) and encodes it. Deterministic: window.render(t) draws frame t.
//   node tools/reels/motion/render.js <scene.html> <three package dir> <screen still> <out.mp4> [query, e.g. v=native]
// FPS=12 renders that many distinct frames a second and still writes 30 fps (stop motion holds each
// pose for two or three frames). AT=4.5 writes the single frame at 4.5 s to <out> as a PNG instead.
// JOBS=4 renders with that many browsers side by side (WebGL runs on one core each), about that much faster.
// Any other path is served from the scene's own folder (its textures, fonts and data).
// three.js is installed outside the app (npm i three@0.170.0 in a scratch folder), so the app's
// dependencies and lockfile never change for a video.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const [html, threeDir, still, out, query = ''] = process.argv.slice(2);
const fonts = path.join(__dirname, '../../../assets/fonts');
const type = (f) => ({ '.js': 'text/javascript', '.png': 'image/png', '.ttf': 'font/ttf', '.html': 'text/html', '.jpg': 'image/jpeg', '.json': 'application/json', '.woff2': 'font/woff2' })[path.extname(f)] || 'application/octet-stream';
const FPS = Number(process.env.FPS) || 30;
const JOBS = Number(process.env.JOBS) || 1;
const errs = [];
const open = async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  await p.route('http://motion.local/**', (r) => {
    const u = new URL(r.request().url()).pathname;
    const f = u === '/scene.html' ? html : u === '/screen.png' ? still
      : u.startsWith('/three/') ? path.join(threeDir, u.slice(7)) : u.startsWith('/fonts/') ? path.join(fonts, u.slice(7))
      : path.join(path.dirname(html), path.normalize(u).replace(/^([/\\]*\.\.)+/, ''));
    if (!f || !fs.existsSync(f)) return r.fulfill({ status: 404, body: '' });
    r.fulfill({ status: 200, contentType: type(f), body: fs.readFileSync(f) });
  });
  await p.goto('http://motion.local/scene.html' + (query ? '?' + query : ''));
  await p.waitForFunction(() => window.ready === true, null, { timeout: 30000 });
  await p.evaluate(() => document.fonts.ready);
  return { b, p };
};
(async () => {
  const { b, p } = await open();
  const dur = await p.evaluate(() => window.DURATION);
  if (process.env.AT) {
    await p.evaluate((t) => window.render(t), Number(process.env.AT));
    await p.screenshot({ path: out, type: 'png' });
    await b.close();
    return console.log(out, 'at', process.env.AT + 's', 'errors:', errs.length ? errs.join(' | ') : 'none');
  }
  const dir = fs.mkdtempSync(path.join(path.dirname(out), 'frames-'));
  const n = Math.round(dur * FPS);
  const tabs = [{ b, p }, ...await Promise.all(Array.from({ length: JOBS - 1 }, open))];
  await Promise.all(tabs.map(async (tab, k) => {
    for (let i = k; i < n; i += JOBS) { // every JOBS-th frame: any frame renders on its own
      await tab.p.evaluate((t) => window.render(t), i / FPS);
      await tab.p.screenshot({ path: path.join(dir, String(i).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 93 });
    }
    await tab.b.close();
  }));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, '%05d.jpg'),
    '-r', '30', '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', out]);
  console.log(out, n, 'frames', dur + 's', 'errors:', errs.length ? errs.join(' | ') : 'none');
})();
