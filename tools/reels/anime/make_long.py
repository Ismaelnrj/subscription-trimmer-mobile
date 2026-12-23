"""Builds a wide (1920x1080) Mia video as a manga page, from the Shorts' own clips.

  python3 tools/reels/anime/make_long.py tools/reels/anime/long01.json <workdir> [--draft] [--only 0,3]

<workdir> holds the clips the spec names. A vertical clip fills one slanted panel, so
three of them fill a wide frame with no blurred sides. The spec is a list of scenes:
  len      seconds
  panels   [clip, from, to, at, slot, focus_y, sound]: plays clip seconds from..to, starting
           `at` seconds into the scene, in a slot of SLOTS; before `at` it is not there, after
           its last frame it holds, darkened when `dim` is set and another panel plays
  subs     [text, from, to, slot]: a spoken line, in the box style of the Shorts
  texts    [html, x, y, width, from, to, "stamp" or absent]
  hits     [time, kind, level]: step sounds, from sound.py
  quiet    [[from, to]]: the music stops, so a beat lands in silence
Music and hits are made here from sines and noise: ours, no licence. Scenes render in
parallel, then join. Output: <workdir>/long.mp4 and chapters.txt; --draft encodes fast.
--only renders just those scenes, silent, for a layout pass. PNG text comes from Chromium.
"""
import json, pathlib, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image, ImageDraw
from sound import SR, hit

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parents[2]
spec = json.loads(pathlib.Path(sys.argv[1]).read_text())
W = pathlib.Path(sys.argv[2])
DRAFT = "--draft" in sys.argv
ONLY = [int(i) for i in sys.argv[sys.argv.index("--only") + 1].split(",")] if "--only" in sys.argv else None
FPS, VW, VH = 24, 1920, 1080
NAVY, DEEP, GROUND, SLATE = "#142B3A", "#1F7A62", "#F3F5F6", "#52616B"
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

# slots: the four corners of each panel, clockwise from top left; the slants share one angle
B = 270                                                    # top of the panels under a heading band
SLOTS = {
    "left": [(0, 0), (800, 0), (720, 1080), (0, 1080)], "right": [(1200, 0), (1920, 0), (1920, 1080), (1120, 1080)],
    "t1": [(0, 0), (655, 0), (575, 1080), (0, 1080)], "t2": [(675, 0), (1325, 0), (1245, 1080), (595, 1080)],
    "t3": [(1345, 0), (1920, 0), (1920, 1080), (1265, 1080)],
    "b1": [(0, B), (655, B), (595, 1080), (0, 1080)], "b2": [(675, B), (1305, B), (1245, 1080), (615, 1080)],
    "b3": [(1325, B), (1920, B), (1920, 1080), (1265, 1080)],
}
for i in "123":                                            # c1..c3: lower band panels with room for a caption under each
    q = SLOTS["b" + i]; cut = lambda a, b: (round(a[0] + (b[0] - a[0]) * 590 / 810), 850)
    SLOTS["c" + i] = [(q[0][0], 260), (q[1][0], 260), cut(q[1], q[2]), cut(q[0], q[3])]
for i in range(6):                                         # f1..f6: six narrow panels for the recap
    x0, x1 = i * 320 + (40 if i else 0), (i + 1) * 320 + (22 if i < 5 else 0)
    SLOTS[f"f{i + 1}"] = [(x0, B), (x1, B), (x1 - (60 if i < 5 else 0), 1080), (x0 - (60 if i else 0), 1080)]

FONTS = "".join(f"@font-face{{font-family:M;src:url(file://{REPO}/backend/fonts/Montserrat-{n}.woff2);font-weight:{w}}}"
                for n, w in (("SemiBold", 600), ("Bold", 700), ("ExtraBold", 800)))
CSS = f"""<style>{FONTS}html,body{{margin:0;background:transparent;font-family:M;color:{NAVY}}}#r{{position:absolute;left:40px;top:40px}}
.h{{font:800 84px/1.06 M;text-wrap:balance}}.m{{font:800 60px/1.1 M}}.p{{font:600 48px/1.28 M;color:{SLATE}}}.n{{font:800 230px/.8 M}}
.s{{display:flex;gap:28px;align-items:flex-start;font:700 58px/1.16 M}}.s i{{flex:none;width:70px;height:70px;border-radius:50%;background:{NAVY};
color:{GROUND};font:800 40px/70px M;text-align:center}}.k{{display:inline-block;padding:14px 34px;border:9px solid {DEEP};border-radius:22px;
color:{DEEP};font:800 92px/1 M;transform:rotate(-4deg);margin:14px;white-space:nowrap}}
.u{{background:#fff;border-radius:26px;box-shadow:0 8px 24px rgba(20,43,58,.22);padding:18px 30px;font:600 48px/1.2 M;text-align:center;white-space:nowrap}}
.g{{color:{DEEP}}}</style>"""


def render_text():
    """Every text and spoken line as a cropped PNG, with its offset."""
    jobs = {}
    for i, s in enumerate(spec["scenes"]):
        for j, t in enumerate(s.get("texts", [])):
            jobs[f"t{i}_{j}"] = (t[0].replace("REPO", str(REPO)), t[3])
        for j, t in enumerate(s.get("subs", [])):
            jobs[f"u{i}_{j}"] = (f'<div class="u">{t[0]}</div>', None)
    mark = (REPO / "backend/mark.svg").read_text()
    for k, (h, w) in jobs.items():
        size = f"width:{w}px" if w else "width:max-content"
        (W / f"{k}.html").write_text(f'<!DOCTYPE html><meta charset=utf-8>{CSS}<div id=r style="{size}">{h.replace("MARK", mark)}</div>')
    (W / "texts.json").write_text(json.dumps(list(jobs)))
    subprocess.run(["node", "-e", """
const {chromium}=require('playwright');const fs=require('fs');const dir=process.argv[1];
(async()=>{const b=await chromium.launch();const names=JSON.parse(fs.readFileSync(dir+'/texts.json'));
await Promise.all([0,1,2,3].map(async n=>{const p=await b.newPage({viewport:{width:2000,height:1200}});
for(const k of names.filter((_,i)=>i%4===n)){await p.goto('file://'+dir+'/'+k+'.html',{waitUntil:'networkidle'});
const r=await p.evaluate(async()=>{await document.fonts.ready;if(document.body.innerText.trim()&&![...document.fonts].some(f=>f.status==='loaded'))throw new Error('Montserrat did not load');
for(const i of document.images)if(!i.naturalWidth)throw new Error('image did not load: '+i.src);const q=document.getElementById('r').getBoundingClientRect();return {w:q.width,h:q.height}});
await p.screenshot({path:dir+'/'+k+'.png',omitBackground:true,clip:{x:0,y:0,width:Math.ceil(r.w)+80,height:Math.ceil(r.h)+80}});}}));await b.close();})();""",
                    str(W)], check=True)


ease = lambda x: 1 - (1 - min(max(x, 0), 1)) ** 3


def paste(img, png, x, y, alpha):                          # png: float rgb and alpha; x, y may leave the frame
    c, a = png
    h, w = a.shape
    x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, VW), min(y + h, VH)
    if x1 <= x0 or y1 <= y0 or alpha <= 0: return
    a = a[y0 - y:y1 - y, x0 - x:x1 - x, None] * alpha
    img[y0:y1, x0:x1] = img[y0:y1, x0:x1] * (1 - a) + c[y0 - y:y1 - y, x0 - x:x1 - x] * a


def load(p, scale=1.0):
    im = Image.open(p).convert("RGBA")
    if scale != 1: im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    a = np.asarray(im, np.float32)
    return a[..., :3], a[..., 3] / 255


def key(i):                                                # a scene is drawn again only when its spec, the code or the quality changed
    return json.dumps([spec["scenes"][i], DRAFT or bool(ONLY), pathlib.Path(__file__).read_text()], sort_keys=True)


def scene(i):
    s = spec["scenes"][i]
    n = round(s["len"] * FPS)
    panels = []
    for clip, a, b, at, slot, fy, *_ in s["panels"]:
        q = SLOTS[slot]
        x0, x1, y0, y1 = min(p[0] for p in q), max(p[0] for p in q), q[0][1], q[2][1]
        w, h = x1 - x0, y1 - y0
        sw = max(w, 9 * h // 16 + 1); sw += sw % 2; sh = round(sw * 16 / 9 / 2) * 2
        k = subprocess.Popen(["ffmpeg", "-v", "error", "-ss", str(a), "-t", str(b - a), "-i", str(W / clip), "-vf",
                              f"scale={sw}:{sh}:flags=lanczos,crop={w}:{h}:{(sw - w) // 2}:{round((sh - h) * fy)},fps={FPS}",
                              "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        big = Image.new("L", (w * 4, h * 4)); d = ImageDraw.Draw(big)
        poly = [((x - x0) * 4, (y - y0) * 4) for x, y in q]
        d.polygon(poly, fill=255)
        mask = np.asarray(big.resize((w, h), Image.LANCZOS), np.float32) / 255
        big = Image.new("L", (w * 4, h * 4)); d = ImageDraw.Draw(big)
        for (p, r) in zip(poly, poly[1:] + poly[:1]):      # ink on the edges inside the frame, none on the frame's own
            ex, ey = (p[0] / 4 + x0, r[0] / 4 + x0), (p[1] / 4 + y0, r[1] / 4 + y0)
            if (ex[0] == ex[1] and ex[0] in (0, VW)) or (ey[0] == ey[1] and ey[0] in (0, VH)): continue
            d.line([p, r], fill=255, width=56)
        ink = np.asarray(big.resize((w, h), Image.LANCZOS), np.float32) / 255 * mask
        cut = any(q is p["q"] for p in panels)             # a second clip in a slot is a cut, not a new panel
        panels.append(dict(q=q, cut=cut, p=k, at=at, end=at + b - a, x=x0, y=y0, w=w, h=h, mask=mask[..., None], ink=ink[..., None], last=None, up=len(panels) % 2))
    texts = [(load(W / f"t{i}_{j}.png"), t) for j, t in enumerate(s.get("texts", []))]
    stamps = {j: [load(W / f"t{i}_{j}.png", z) for z in (1.7, 1.35, 1.12, .97)] for j, t in enumerate(s.get("texts", [])) if len(t) > 6}
    subs = [(load(W / f"u{i}_{j}.png"), t) for j, t in enumerate(s.get("subs", []))]
    out = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{VW}x{VH}", "-r", str(FPS), "-i", "-",
                            "-c:v", "libx264", "-preset", "veryfast" if DRAFT or ONLY else "slow", "-crf", "23" if DRAFT or ONLY else "17",
                            "-threads", "1", "-pix_fmt", "yuv420p", str(W / f"scene{i:02d}.mp4")], stdin=subprocess.PIPE)
    navy = np.array(rgb(NAVY), np.float32)
    for f in range(n):
        t = f / FPS
        img = np.empty((VH, VW, 3), np.float32); img[:] = rgb(GROUND)
        for p in panels:
            if t < p["at"] - 1e-6: continue
            if t < p["end"] or p["last"] is None:
                raw = p["p"].stdout.read(p["w"] * p["h"] * 3)
                if len(raw) == p["w"] * p["h"] * 3: p["last"] = np.frombuffer(raw, np.uint8).reshape(p["h"], p["w"], 3).astype(np.float32)
            c = p["last"]
            if s.get("dim") and p is not panels[-1] and t >= p["end"]:             # the panel that is done steps back
                c = c * (1 - .38 * min((t - p["end"]) / .3, 1))
            c = c * (1 - p["ink"]) + navy * p["ink"]
            sh = round((1 - ease((t - p["at"]) / .3)) * p["h"]) if not p["cut"] and (p["at"] > 0 or s.get("slide", True)) else 0
            sh = -sh if p["up"] else sh                    # panels drop in from alternating edges
            y0, y1 = max(p["y"] + sh, p["y"]), min(p["y"] + p["h"] + sh, p["y"] + p["h"])
            if y1 <= y0: continue
            a, b = y0 - p["y"] - sh, y1 - p["y"] - sh
            m = p["mask"][a:b]
            r = img[y0:y1, p["x"]:p["x"] + p["w"]]
            r[:] = r * (1 - m) + c[a:b] * m
        for j, (png, (_, x, y, _, a, b, *_)) in enumerate(texts):
            if not a <= t < b: continue
            k = int(round((t - a) * FPS))
            if j in stamps and k < 4:
                z = stamps[j][k]
                paste(img, z, x - 40 - (z[1].shape[1] - png[1].shape[1]) // 2, y - 40 - (z[1].shape[0] - png[1].shape[0]) // 2, (k + 2) / 5)
            else:
                e = 1 if j in stamps or a <= 0 else ease((t - a) / .25)
                paste(img, png, x - 40, y - 40 + round((1 - e) * 26), e)
        for png, (_, a, b, slot) in subs:
            if a <= t < b:
                q = SLOTS[slot]; low = q[2][1] - (70 if q[2][1] == VH else 34)
                cx = (q[2][0] + q[3][0]) / 2 + 6
                x = round(cx - png[1].shape[1] / 2)
                x = min(max(x, 24 - 40), VW - 24 + 40 - png[1].shape[1])
                paste(img, png, x, low - png[1].shape[0] + 40, 1)
        out.stdin.write(np.clip(img + .5, 0, 255).astype(np.uint8).tobytes())
    out.stdin.close()
    if out.wait(): raise SystemExit(f"scene {i}: encoder failed")
    for p in panels: p["p"].kill(); p["p"].wait()      # a clip may be cut short on purpose
    (W / f"scene{i:02d}.key").write_text(key(i))
    return n


def sound(starts, end):
    t = np.arange(int(end * SR)) / SR
    voice, mus, gain = np.zeros_like(t), np.zeros_like(t), np.full_like(t, spec["music_level"])
    beat = 60 / spec["bpm"]
    for s, s0 in zip(spec["scenes"], starts):
        for clip, a, b, at, *_, lev in s["panels"]:
            if not lev: continue
            raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(a), "-t", str(b - a), "-i", str(W / clip), "-vn", "-ac", "1", "-ar", str(SR),
                                  "-f", "f32le", "-"], capture_output=True, check=True).stdout
            x = np.frombuffer(raw, np.float32).copy(); r = int(.02 * SR)
            x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r)
            i = int((s0 + at) * SR); voice[i:i + len(x)] += lev * x[:len(t) - i]
        for at, kind, lev in s.get("hits", []):
            x = hit(kind); i = int((s0 + at) * SR); voice[i:i + len(x)] += lev * x[:len(t) - i]
        for _, a, b, _ in s.get("subs", []): gain[(t > s0 + a - .15) & (t < s0 + b + .15)] *= .32
        for a, b in s.get("quiet", []): gain[(t >= s0 + a) & (t < s0 + b)] = 0
        if "music" in s: gain[(t >= s0) & (t < s0 + s["len"])] *= s["music"]

    def note(at, f, amp, dec, over=.25):
        i = int(at * SR); n = min(len(t) - i, int(2.5 * SR))
        if n <= 0: return
        tt = np.arange(n) / SR
        mus[i:i + n] += amp * np.exp(-dec * tt) * np.minimum(tt / .004, 1) * (np.sin(2 * np.pi * f * tt) + over * np.sin(4 * np.pi * f * tt))
    rng = np.random.default_rng(3); hat = np.diff(rng.standard_normal(int(.05 * SR)), prepend=0) * np.exp(-np.arange(int(.05 * SR)) / SR * 130)
    A = [[220.0, 261.6, 329.6, 392.0], [174.6, 220.0, 261.6, 329.6], [261.6, 329.6, 392.0, 493.9], [196.0, 246.9, 293.7, 392.0]]
    C = [[261.6, 329.6, 392.0, 523.3], [196.0, 293.7, 392.0, 493.9], [220.0, 329.6, 440.0, 523.3], [174.6, 261.6, 349.2, 440.0]]
    part = lambda x: next((s.get("part", "a") for s, s0 in zip(reversed(spec["scenes"]), reversed(starts)) if x >= s0 - 1e-6), "a")
    k = 0
    while k * beat / 2 < end - 1.2:                        # a: plucks alone; b: plus bass and a soft tick; c: brighter, for the walk through
        at, p = k * beat / 2, part(k * beat / 2)
        ch = (C if p == "c" else A)[(k // 8) % 4]
        note(at, ch[[0, 2, 1, 3, 2, 1, 3, 2][k % 8]], .2, 1.4)
        if k % 8 == 0: note(at, ch[0] / 2, .3, .7)
        if p != "a":
            if k % 4 in (0, 3): note(at, ch[0] / 2, .26, 5, .5)
            if k % 2 and int(at * SR) + len(hat) < len(t): mus[int(at * SR):int(at * SR) + len(hat)] += .045 * hat
        if p == "c" and k % 16 in (6, 14): note(at, ch[3] * 2, .07, 3)
        k += 1
    mus /= np.abs(mus).max()
    for d, f in ((0, 1046.5), (.09, 1318.5), (.18, 1568.0)): note(starts[-1] + .3 + d, f, .5, 2.2)
    r = int(.15 * SR); cs = np.cumsum(np.pad(gain, (r // 2, r - r // 2), mode="edge")); gain = (cs[r:] - cs[:-r]) / r
    mix = voice + mus * gain * np.clip((end - t) / 1.5, 0, 1)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", str(W / "sound.wav")],
                   input=mix.astype(np.float32).tobytes(), check=True)


if __name__ == "__main__":
    render_text()
    todo = ONLY or [i for i in range(len(spec["scenes"])) if not (W / f"scene{i:02d}.key").exists() or (W / f"scene{i:02d}.key").read_text() != key(i)]
    with ProcessPoolExecutor(4) as ex:
        frames = list(ex.map(scene, sorted(todo, key=lambda i: -spec["scenes"][i]["len"])))
    if ONLY: raise SystemExit(f"scenes {todo}: {sum(frames)} frames, no sound")
    starts = [0.0]
    for s in spec["scenes"]: starts.append(starts[-1] + round(s["len"] * FPS) / FPS)
    sound(starts[:-1], starts[-1])
    (W / "list.txt").write_text("".join(f"file 'scene{i:02d}.mp4'\n" for i in range(len(spec["scenes"]))))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(W / "list.txt"), "-i", str(W / "sound.wav"), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.8:level=false",
                    "-movflags", "+faststart", str(W / "long.mp4")], check=True)
    marks = [(a, s["chapter"]) for s, a in zip(spec["scenes"], starts) if "chapter" in s]
    for (a, name), b in zip(marks, [m[0] for m in marks[1:]] + [starts[-1]]):
        if b - a < 10: print(f"CHAPTER UNDER 10 s, YouTube drops them all: {name} {b - a:.1f} s")
    (W / "chapters.txt").write_text("".join(f"{int(a) // 60}:{int(a) % 60:02d} {name}\n" for a, name in marks))
    print(f"wrote {W / 'long.mp4'}: {starts[-1]:.2f} s\n" + (W / "chapters.txt").read_text())
