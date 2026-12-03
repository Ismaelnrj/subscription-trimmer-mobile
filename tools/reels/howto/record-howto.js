// Records the real app for a how-to video: (1) a 3x still of one service's cancel guide on a tall
// page, with the box of every step, the note and the button measured off the DOM, and (2) the
// tap flow into that guide as Chrome's screencast at 1170x2079. Built from record-guide.js.
//   node tools/reels/howto/record-howto.js <outdir> <en|de> "<row name>" <token file>
// Needs the web preview on :8091 and the backend on :3000 (tools/reels/README.md, "How-to videos").
const { chromium } = require('playwright');
const fs = require('fs');
const guides = require('./guide.js');
const [outdir, lang, service, tokenFile] = process.argv.slice(2);
const browser = require('./browser.js');
const page = browser(lang, tokenFile);
const box = browser.box;
const guide = guides.getCancellationGuide(service, lang);
const slug = service.split(/[ +]/)[0].toLowerCase() + (service.includes('+') ? 'plus' : '');
const L = lang === 'de'
  ? { more: 'Aktionen für ' + service, guide: 'So kündigst du', open: 'Kündigungsseite öffnen' }
  : { more: 'Actions for ' + service, guide: 'How to cancel', open: 'Open cancellation page' };
fs.mkdirSync(outdir, { recursive: true });


(async () => {
  const b = await chromium.launch();
  // (1) The still: tall enough that the whole guide is on one screen.
  {
    const { ctx, p } = await page(b, 390, 1500);
    await p.getByLabel(L.more).first().click();
    await p.waitForTimeout(900);
    await p.getByText(L.guide, { exact: true }).first().click();
    await p.waitForTimeout(1500);
    const still = `${outdir}/${slug}-${lang}-guide.png`;
    await p.screenshot({ path: still });
    const steps = [];
    for (const s of guide.steps) steps.push(await box(p.getByText(s, { exact: true })));
    const meta = {
      service, lang, still, steps, stepText: guide.steps, note: guide.note || null, url: guide.url,
      noteBox: guide.note ? await box(p.getByText(guide.note, { exact: true })) : null,
      openBox: await box(p.getByText(L.open, { exact: true })),
      errors: p.errs,
    };
    fs.writeFileSync(`${outdir}/${slug}-${lang}.json`, JSON.stringify(meta, null, 1));
    console.log(JSON.stringify({ steps: meta.steps, noteBox: meta.noteBox, openBox: meta.openBox, errors: p.errs.length }));
    await ctx.close();
  }
  // (2) The tap flow, as a 9:16 screencast.
  {
    const { ctx, p } = await page(b, 390, 693);
    const fdir = `${outdir}/${slug}-${lang}-frames`;
    fs.mkdirSync(fdir, { recursive: true });
    const cdp = await ctx.newCDPSession(p);
    const frames = [];
    cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
      const f = `${fdir}/${String(frames.length).padStart(5, '0')}.jpg`;
      fs.writeFileSync(f, Buffer.from(data, 'base64'));
      frames.push({ f, t: metadata.timestamp });
      cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    });
    await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: 1170, maxHeight: 2079, everyNthFrame: 1 });
    const t0 = Date.now() / 1000, marks = {};
    const mark = (k) => { marks[k] = +(Date.now() / 1000 - t0).toFixed(3); };
    // Scroll the list smoothly until the row sits in the upper third, so the row,
    // its actions and the tap on "How to cancel" all happen on screen.
    const row = await p.getByLabel(L.more).first().boundingBox();
    await p.waitForTimeout(700);
    await p.evaluate(async (by) => {
      const els = [...document.querySelectorAll('div')].filter((d) => d.scrollHeight > d.clientHeight + 40 && getComputedStyle(d).overflowY !== 'visible' && d.getBoundingClientRect().height > 300);
      const el = els[els.length - 1];
      if (!el || by <= 0) return;
      const from = el.scrollTop, to = Math.min(el.scrollHeight - el.clientHeight, from + by), start = performance.now();
      await new Promise((res) => {
        const step = (now) => {
          const k = Math.min(1, (now - start) / 900);
          el.scrollTop = from + (to - from) * (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
          if (k < 1) requestAnimationFrame(step); else res();
        };
        requestAnimationFrame(step);
      });
    }, Math.round(row.y - 200));
    await p.waitForTimeout(300); mark('more');
    await p.getByLabel(L.more).first().click();
    await p.waitForTimeout(1100);
    await p.getByText(L.guide, { exact: true }).first().scrollIntoViewIfNeeded();
    await p.waitForTimeout(250); mark('tapGuide');
    // The cut ends here, on the press: the guide's note names Apple.
    await p.getByText(L.guide, { exact: true }).first().click();
    await p.waitForTimeout(600); mark('end');
    await cdp.send('Page.stopScreencast');
    const tEnd = frames.length ? frames[frames.length - 1].t + 1.0 : 0;
    let list = '';
    frames.forEach((fr, i) => {
      const next = i + 1 < frames.length ? frames[i + 1].t : tEnd;
      list += `file '${fr.f}'\nduration ${Math.max(0.001, next - fr.t).toFixed(4)}\n`;
    });
    if (frames.length) list += `file '${frames[frames.length - 1].f}'\n`;
    fs.writeFileSync(`${fdir}/list.txt`, list);
    marks.frames = frames.length;
    marks.firstFrameAfterStart = frames.length ? +(frames[0].t - t0).toFixed(3) : null;
    fs.writeFileSync(`${outdir}/${slug}-${lang}-flow.json`, JSON.stringify(marks));
    console.log(JSON.stringify(marks), 'errors:', p.errs.length);
    await ctx.close();
  }
  await b.close();
})();
