#!/usr/bin/env python3
"""Trimio Journal: one HTML page of 1080x1350 slides from copy/content.json.

  python3 templates/build.py                 writes templates/journal.html
  node tools/reels/carousel/render.js store-assets/social/trimio-journal/templates/journal.html \
       store-assets/social/trimio-journal /tmp/out
  python3 templates/build.py --collect /tmp/out    moves slide-N.png to each record's export path

Every word and number on a slide comes from content.json, so a correction is made once there.
Five layouts from the brief (HERO, NUMBER, AUDIT, CLOSE; SIDE is not used by the pilot). Text is
always a real text layer in Montserrat, Trimio's own font. Generated art never carries text.
"""
import html
import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# Trimio's own palette (lib/theme.ts and the trimio-design skill), the owner's word 2026-12-15:
# "Must be branding". Light is the app's grey ground, never cream; dark is Ink Navy. Graphics take
# ink, not mint: mint means good news only, and lives here in the mark.
FIELD = {
    'light': {'bg': '#F3F5F6', 'ink': '#142B3A', 'soft': '#52616B', 'line': '#142B3A', 'mark': 'mark-on-light.png'},
    'dark': {'bg': '#142B3A', 'ink': '#F3F5F6', 'soft': '#93A3AD', 'line': '#93A3AD', 'mark': 'mark-on-dark.png'},
}
WARN = {'light': '#B8473D', 'dark': '#F0857A'}  # the theme's danger text, for a cost


def e(s):
    return html.escape(s or '').replace('\n', '<br>')


def masthead(r, f, logo=True):
    # The handle on every slide (formats.md); the mark beside it except where the closing lockup carries it.
    brand = (f'<span class="brand"><img src="/img/brand/{f["mark"]}" alt="">@trimio.subscriptiontracker</span>' if logo else '<span>@trimio.subscriptiontracker</span>')
    # Over a photo the masthead takes the full ink colour: the soft tone measured 4.40:1 on a shaded corner.
    return f'<div class="mast" style="color:{f["ink"] if r.get("art") else f["soft"]}">{brand}<span class="label">{e(r["footer"])}</span></div>'


def hero(r, f):
    w = r.get('text_width', 840)
    sup = f'<p class="support" style="max-width:{r.get("support_width", w)}px">{e(r["support"])}</p>' if r.get('support') else ''
    return (f'<div class="art" style="background-image:url(/img/{r["art"]})"></div>' + masthead(r, f) +
            f'<div class="hero" style="max-width:{w}px;color:{f["ink"]}"><h1>{e(r["headline"])}</h1>{sup}</div>')


def graphic(r, f):
    if r.get('ticks'):  # one mark per monthly payment
        labels = r.get('tick_labels', '')
        return (f'<div class="gfx ticks" style="color:{f["soft"]}">' + ''.join(
            f'<div><i style="background:{f["line"]}"></i><span>{e(labels[k] if k < len(labels) else "")}</span></div>'
            for k in range(r['ticks'])) + '</div>')
    if r.get('columns'):  # five subscriptions, twelve payments each
        col = '<div class="col">' + ''.join(f'<i style="background:{f["line"]}"></i>' for _ in range(12)) + '</div>'
        return '<div class="gfx cols">' + col * r['columns'] + '</div>'
    if r.get('bars'):  # one equal bar per year: the same annual total, five times, no rising axis to exaggerate
        rows = ''.join(f'<div class="row"><span>Year {k + 1}</span><i style="background:{f["line"]}"></i></div>' for k in range(r['bars']))
        return f'<div class="gfx bars" style="color:{f["soft"]}">{rows}</div>'
    return ''


def number(r, f):
    accent = WARN[r['field']] if r.get('accent') else f['ink']
    sup = f'<p class="support">{e(r["support"])}</p>' if r.get('support') else ''
    long_note = r.get('note') and len(r['note']) > 30
    note = f'<p class="note{" foot" if long_note else ""}" style="color:{f["soft"]}">{e(r["note"])}</p>' if r.get('note') else ''
    return (masthead(r, f) + f'<div class="num" style="color:{f["ink"]}">'
            f'<p class="context" style="color:{f["soft"]}">{e(r["context"])}</p>'
            f'<h1 class="figure" style="color:{accent}">{e(r["headline"])}</h1>{sup}'
            f'{note if not long_note else ""}</div>' + graphic(r, f) + (note if long_note else ''))


def audit(r, f):
    items = ''.join(f'<li><i style="border-color:{f["line"]}"></i>{e(x)}</li>' for x in r['checklist'])
    return (masthead(r, f) + f'<div class="audit" style="color:{f["ink"]}"><h1>{e(r["headline"])}</h1>'
            f'<ul>{items}</ul></div><p class="closing" style="color:{f["line"]};border-color:{f["line"]}">{e(r["support"])}</p>')


def close(r, f):
    return (f'<div class="art" style="background-image:url(/img/{r["art"]})"></div>' + masthead(r, f, logo=False) +
            f'<div class="hero" style="color:{f["ink"]}"><h1>{e(r["headline"])}</h1><p class="support" style="color:{f["soft"]}">{e(r["support"])}</p></div>'
            f'<div class="lockup foot" style="color:{f["ink"]}"><span class="brand big"><img src="/img/brand/{f["mark"]}" alt="">Trimio</span>'
            f'<span class="cta" style="color:{f["soft"]}">{e(r["cta"])}</span></div>')


LAYOUT = {'HERO': hero, 'NUMBER': number, 'AUDIT': audit, 'CLOSE': close}

CSS = """
@font-face{font-family:M;src:url(/fonts/Montserrat-Medium.ttf);font-weight:500}
@font-face{font-family:M;src:url(/fonts/Montserrat-SemiBold.ttf);font-weight:600}
@font-face{font-family:M;src:url(/fonts/Montserrat-Bold.ttf);font-weight:700}
@font-face{font-family:M;src:url(/fonts/Montserrat-ExtraBold.ttf);font-weight:800}
*{margin:0;padding:0;box-sizing:border-box}
body{background:#888;font-family:M;-webkit-font-smoothing:antialiased}
.slide{position:relative;width:1080px;height:1350px;overflow:hidden;padding:104px 120px 100px}
.art{position:absolute;inset:0;background-size:cover;background-position:center}
.mast{position:relative;display:flex;justify-content:space-between;align-items:center;gap:24px;height:44px;font:600 30px/1 M;letter-spacing:.01em}
.brand{display:flex;align-items:center;gap:14px}
.brand img{height:40px}
.label{font-weight:600;white-space:nowrap}
h1{font:700 100px/1.04 M;letter-spacing:-.025em;text-wrap:balance}
.support,.closing,.context,.audit li{text-wrap:balance}
.hero{position:relative;margin-top:44px}
.support{font:500 44px/1.22 M;margin-top:26px;letter-spacing:-.005em}
.support.strong{font-weight:700}
.num{position:relative;margin-top:124px}
.context{font:600 44px/1.2 M}
.figure{font:800 164px/1 M;letter-spacing:-.035em;margin-top:40px;font-variant-numeric:tabular-nums}
.note{font:600 34px/1.25 M;margin-top:22px}
.note.foot{position:absolute;left:120px;right:120px;bottom:100px;font-size:32px}
.gfx{position:absolute;left:120px;right:120px;bottom:170px}
.ticks{display:flex;height:200px;bottom:226px}
.ticks div{flex:1;position:relative}
.ticks i{display:block;width:18px;height:100%;margin:0 auto;border-radius:9px}
.ticks span{position:absolute;left:0;right:0;top:100%;margin-top:18px;text-align:center;font:600 32px/1 M}
.cols{display:flex;gap:34px}
.col{flex:1;display:flex;flex-direction:column;gap:10px}
.col i{height:18px;border-radius:3px}
.bars{bottom:250px;display:flex;flex-direction:column;gap:22px}
.bars .row{display:flex;align-items:center;gap:28px}
.bars span{flex:none;width:136px;font:600 32px/1 M}
.bars i{flex:1;height:40px;border-radius:6px}
.audit{position:relative;margin-top:60px}
.audit ul{list-style:none;margin-top:90px}
.audit li{display:flex;align-items:center;gap:30px;font:600 50px/1.15 M;margin-bottom:72px;letter-spacing:-.01em}
.closing{position:absolute;left:120px;right:120px;bottom:170px;font:700 46px/1.22 M;border-top:4px solid;padding-top:36px}
.audit li i{flex:none;width:54px;height:54px;border:5px solid;border-radius:9px}
.lockup{position:absolute;left:120px;right:120px;bottom:100px;display:flex;justify-content:space-between;align-items:flex-end}
.brand.big{font:800 56px/1 M;gap:20px;letter-spacing:-.01em}
.brand.big img{height:76px}
.cta{font:600 36px/1.2 M;padding-bottom:6px}
"""


def page(records):
    slides = []
    for r in records:
        f = FIELD[r['field']]
        slides.append(f'<section class="slide" data-id="{r["id"]}" style="background:{f["bg"]}">{LAYOUT[r["layout"]](r, f)}</section>')
    return f'<!doctype html><html lang="en"><meta charset="utf-8"><title>Trimio Journal</title><style>{CSS}</style><body>{"".join(slides)}</body></html>'


def main():
    # A posted record is frozen: its exports are what went live, so it is never rendered again.
    records = [r for r in json.loads((ROOT / 'copy/content.json').read_text())['records'] if not r.get('posted')]
    # --reel C01: a carousel's slides re-set for a reel cut (the owner, 2026-12-15): no slide counter,
    # since a reel has no swipe and "01/06" in the corner reads as a leftover; today's palette, even for
    # a carousel already posted in the old one; and `reel_art` in content.json swaps in on brand art.
    if len(sys.argv) == 3 and sys.argv[1] == '--reel':
        reel = [dict(r, footer='', art=r.get('reel_art', r.get('art'))) for r in
                json.loads((ROOT / 'copy/content.json').read_text())['records'] if r['id'].startswith(sys.argv[2] + '-')]
        (ROOT / 'templates/journal-reel.html').write_text(page(reel))
        print(len(reel), 'reel slides to templates/journal-reel.html')
        return
    if len(sys.argv) == 3 and sys.argv[1] == '--collect':
        out = Path(sys.argv[2])
        for i, r in enumerate(records, 1):
            dst = ROOT / r['export']
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.move(str(out / f'slide-{i}.png'), dst)
            print(dst.relative_to(ROOT))
        return
    (ROOT / 'templates/journal.html').write_text(page(records))
    print(len(records), 'slides to templates/journal.html')


if __name__ == '__main__':
    main()
