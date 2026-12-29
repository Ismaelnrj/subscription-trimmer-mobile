"""Builds a wide (1920x1080) Mia video from full frame 16:9 clips: "The Wooden Horse".

  python3 tools/reels/anime/make_wide.py tools/reels/anime/long02.json <workdir> [--draft]

make_long.py lays vertical clips side by side; this one is for clips made wide. The spec:
  clips     [file, from, to, hold]: plays from..to of the clip, then holds its last frame
            `hold` seconds. The file "card" is the end card: "card_line" beside the real app
  subs      [text, from, to]: a spoken line, bottom centre, in the box style of the Shorts
  texts     [html, x, y, width, from, to]: x "c" centres it; class t is the title, s the source line
  hits      [time, kind, level]: from sound.py, or "boom", the war drum
  war       [[from, to]]: where the war drums and the low drone play; silence everywhere else
  walk      [[from, to]]: light plucks, for the scenes that are not a war
  box       [[from, to]]: a voice from inside the horse: a little lower and duller, as through cardboard
Music is made here from sines and noise: ours, no licence. Output: <workdir>/wide.mp4.
"""
import json, pathlib, subprocess, sys
import numpy as np
from sound import SR, hit

REPO = pathlib.Path(__file__).resolve().parents[3]
spec = json.loads(pathlib.Path(sys.argv[1]).read_text())
W = pathlib.Path(sys.argv[2])
DRAFT = "--draft" in sys.argv
FPS, VW, VH, NAVY = 24, 1920, 1080, "#142B3A"
clips = [(f, a, b, round((b - a + h) * FPS) / FPS - (b - a)) for f, a, b, h in ((*c, 0)[:4] for c in spec["clips"])]   # whole frames, so nothing drifts
end = sum(b - a + h for _, a, b, h in clips)
FONTS = "".join(f"@font-face{{font-family:M;src:url(file://{REPO}/backend/fonts/Montserrat-{n}.woff2);font-weight:{w}}}"
                for n, w in (("SemiBold", 600), ("Bold", 700), ("ExtraBold", 800)))
CSS = f"""<style>{FONTS}html,body{{margin:0;width:{VW}px;height:{VH}px;background:transparent;font-family:M;color:{NAVY}}}
.b{{position:absolute;background:#fff;border-radius:26px;box-shadow:0 8px 24px rgba(20,43,58,.3)}}
.u{{left:50%;transform:translateX(-50%);bottom:64px;padding:18px 34px;font:600 54px/1.2 M;white-space:nowrap}}
.t{{padding:30px 48px;font:800 104px/1.06 M;text-align:center;box-sizing:border-box}}.t small{{display:block;font:700 54px/1.2 M;margin-top:14px}}
.s{{padding:14px 26px;font:600 38px/1.2 M;border-radius:20px}}</style>"""

pages = {f"u{i}": f'<div class="b u">{t}</div>' for i, (t, *_) in enumerate(spec["subs"])}
for i, (h, x, y, w, *_) in enumerate(spec["texts"]):
    pages[f"t{i}"] = h.replace("class=\"", f'style="top:{y}px;width:{w or "max-content"}{"px" if w else ""};left:{f"{(VW - w) // 2}px" if x == "c" else f"{x}px"}" class="b ', 1)
for k, h in pages.items():
    (W / f"{k}.html").write_text(f"<!DOCTYPE html><meta charset=utf-8>{CSS}{h}")
if any(c[0] == "card" for c in clips):                      # the end card: the site's own screenshot of the real app, a chime when it lands
    mark = (REPO / "backend/mark.svg").read_text().replace("<svg ", "<svg width=110 height=110 ")
    pages["card"] = f"""<div style="position:absolute;inset:0;background:#F3F5F6"></div><div style="position:absolute;left:120px;top:200px;width:1020px;font:800 92px/1.1 M;text-wrap:balance">{spec["card_line"]}</div>
<div style="position:absolute;left:120px;top:630px;display:flex;gap:26px;align-items:center">{mark}<b style="font:800 84px M">Trimio</b></div>
<div style="position:absolute;left:120px;top:790px;color:#1F7A62;font:800 54px/1.25 M">Free on Google Play.<br>The link is in the description.</div>
<img src="file://{REPO}/backend/site/app-dashboard-en.webp" style="position:absolute;left:1250px;top:70px;width:520px;border-radius:56px;box-shadow:0 14px 36px rgba(20,43,58,.24)">"""
    (W / "card.html").write_text(f"<!DOCTYPE html><meta charset=utf-8>{CSS}{pages['card']}")
(W / "pages.json").write_text(json.dumps(list(pages)))
subprocess.run(["node", "-e", """
const {chromium}=require('playwright');const fs=require('fs');const dir=process.argv[1];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
for(const k of JSON.parse(fs.readFileSync(dir+'/pages.json'))){await p.goto('file://'+dir+'/'+k+'.html',{waitUntil:'networkidle'});
await p.evaluate(async()=>{await document.fonts.ready;if(![...document.fonts].some(f=>f.status==='loaded'))throw new Error('Montserrat did not load');
for(const e of document.querySelectorAll('.b')){const r=e.getBoundingClientRect();if(r.left<40||r.right>1880||r.top<30||r.bottom>1050)throw new Error('off the frame: '+e.innerText)}
for(const i of document.images)if(!i.naturalWidth)throw new Error('image did not load: '+i.src)});
await p.screenshot({path:dir+'/'+k+'.png',omitBackground:true});}await b.close();})();""", str(W)], check=True)

# sound: the clips' own track, 20 ms fades at each cut
t = np.arange(int(end * SR)) / SR
voice, at = np.zeros_like(t), 0.0
for f, a, b, h in clips:
    if f == "card":                                        # three notes up, the same chime as the Shorts' card
        for d, fr in ((0, 1046.5), (.09, 1318.5), (.18, 1568.0)):
            i = int((at + .15 + d) * SR); tt = t[i:] - t[i]; voice[i:] += .12 * np.exp(-2.2 * tt) * np.sin(2 * np.pi * fr * tt)
        at += b - a; continue
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-ss", str(a), "-t", str(b - a), "-i", str(W / f), "-vn", "-ac", "1", "-ar", str(SR),
                                      "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).copy()
    r = int(.02 * SR); x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r)
    i = int(at * SR); voice[i:i + len(x)] += x[:len(t) - i]; at += b - a + h


def through_box(x):                                        # 20% lower in pitch and size, the top taken off; more than that and the recogniser loses the words
    af = f"asetrate={SR}*0.8,aresample={SR},atempo=1.25,lowpass=f=5000"
    y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", af, "-f", "f32le", "-"],
                                     input=x.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32)[:len(x)].copy()
    y = np.pad(y, (0, len(x) - len(y))); y *= np.sqrt((x ** 2).mean() / max((y ** 2).mean(), 1e-9))
    r = int(.03 * SR); m = np.ones(len(x)); m[:r] = np.linspace(0, 1, r); m[-r:] = np.linspace(1, 0, r)
    return x * (1 - m) + y * m


for a, b in spec.get("box", []): i, j = int(a * SR), int(b * SR); voice[i:j] = through_box(voice[i:j])


def boom(n=int(1.4 * SR)):                                 # the war drum: a falling sine, a skin slap and a room tail
    tt = np.arange(n) / SR; nz = np.random.default_rng(5).standard_normal(n)
    lo = np.convolve(nz, np.ones(90) / 90, "same") * 7
    x = np.sin(2 * np.pi * (48 * tt + 2.1 * (1 - np.exp(-tt * 28)))) * np.exp(-tt * 4.2) + .5 * np.sin(2 * np.pi * 96 * tt) * np.exp(-tt * 9)
    return (x + .4 * lo * np.exp(-tt * 22) + .1 * lo * np.exp(-tt * 3)) / 1.6


mus = np.zeros_like(t); beat = 60 / spec["bpm"]; B = boom()
for a, b in spec["war"]:
    k = 0
    while a + k * beat / 2 < b - .05:                      # DUM . . dum DUM . dum dum
        lev = [1, 0, 0, .45, .85, 0, .45, .55][k % 8]
        i = int((a + k * beat / 2) * SR); x = B[:len(t) - i] * lev; mus[i:i + len(x)] += x; k += 1
    i, j = int(a * SR), int(b * SR); tt = t[i:j] - a       # a low open fifth, swelling: brass from a few sines
    dr = sum(g * np.sin(2 * np.pi * f * h * tt + h) / h for f, g in ((73.4, 1), (110.0, .7), (146.8, .35)) for h in (1, 2, 3, 4))
    mus[i:j] += .2 * dr * np.clip(tt / 2.5, .15, 1) * np.clip((b - a - tt) / .12, 0, 1)
gate = np.zeros_like(t)
for a, b in spec["war"]: gate[int(a * SR):int((b + .25) * SR)] = 1        # a drum may ring a moment past the end
C = [[261.6, 329.6, 392.0, 523.3], [196.0, 293.7, 392.0, 493.9], [220.0, 329.6, 440.0, 523.3], [174.6, 261.6, 349.2, 440.0]]
for a, b in spec.get("walk", []):                          # short plucks on four chords, a bass note on the beat
    seg = np.zeros(int((b - a) * SR)); k, half = 0, 30 / 112
    while k * half < b - a - .1:
        c = C[(k // 8) % 4]; i = int(k * half * SR); tt = np.arange(min(len(seg) - i, SR)) / SR
        for f, g, d in [(c[[0, 2, 1, 3, 2, 1, 3, 2][k % 8]] * 2, .34, 7)] + ([(c[0] / 2, .5, 4)] if k % 4 == 0 else []):
            seg[i:i + len(tt)] += g * np.exp(-d * tt) * np.minimum(tt / .003, 1) * (np.sin(2 * np.pi * f * tt) + .3 * np.sin(4 * np.pi * f * tt))
        k += 1
    tt = np.arange(len(seg)) / SR; i = int(a * SR)
    seg *= np.clip(tt / .2, 0, 1) * np.clip((b - a - tt) / .5, 0, 1); mus[i:i + len(seg)] += seg[:len(t) - i]; gate[i:i + len(seg)] = 1
gain = gate * spec["music_level"]
for _, a, b in spec["subs"]: gain[(t > a - .12) & (t < b + .12)] *= .5
r = int(.12 * SR); cs = np.cumsum(np.pad(gain, (r // 2, r - r // 2), mode="edge")); gain = (cs[r:] - cs[:-r]) / r
mix = voice + mus * gain
for at, kind, lev in spec["hits"]:
    x = B if kind == "boom" else hit(kind); i = int(at * SR); mix[i:i + len(x)] += lev * x[:len(t) - i]
mix *= np.clip((end - t) / .3, 0, 1)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", str(W / "sound.wav")], input=mix.astype(np.float32).tobytes(), check=True)

def scene(i, start):                                       # one clip with only its own words on it: scenes are built side by side, then joined
    f, a, b, h = clips[i]; n0 = round((b - a + h) * FPS); dur = n0 / FPS
    inp = ["-loop", "1", "-framerate", str(FPS), "-t", str(b - a), "-i", str(W / "card.png")] if f == "card" else ["-ss", str(a), "-t", str(b - a), "-i", str(W / f)]
    held = f",tpad=stop_mode=clone:stop_duration={h + .2}"                                    # .2 more, so rounding never leaves a frame short
    ch, last, n = [f"[0:v]scale={VW}:{VH}:flags=lanczos,fps={FPS},setsar=1{held},trim=end_frame={n0},setpts=PTS-STARTPTS[base]"], "base", 1
    for name, x, y in [(f"t{k}", *v[4:6]) for k, v in enumerate(spec["texts"])] + [(f"u{k}", *v[1:3]) for k, v in enumerate(spec["subs"])]:
        x, y = x - start, y - start
        if y <= .02 or x >= dur - .02: continue
        inp += ["-loop", "1", "-framerate", str(FPS), "-t", f"{dur:.3f}", "-i", str(W / f"{name}.png")]
        fade = f",fade=in:st={x:.3f}:d=0.15:alpha=1" if name[0] == "t" and x > 0 else ""
        ch.append(f"[{n}:v]format=rgba{fade}[p{n}];[{last}][p{n}]overlay=0:0:enable='between(t,{x:.3f},{y:.3f})'[o{n}]"); last = f"o{n}"; n += 1
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-filter_complex", ";".join(ch), "-map", f"[{last}]", "-frames:v", str(n0), "-an", "-c:v", "libx264",
                    "-preset", "veryfast" if DRAFT else "slow", "-crf", "22" if DRAFT else "17", "-pix_fmt", "yuv420p", "-video_track_timescale", "12288", str(W / f"part{i}.mp4")], check=True)


from concurrent.futures import ThreadPoolExecutor
starts = [sum(b - a + h for _, a, b, h in clips[:i]) for i in range(len(clips))]
with ThreadPoolExecutor(3) as pool: list(pool.map(scene, range(len(clips)), starts))
(W / "parts.txt").write_text("".join(f"file 'part{i}.mp4'\n" for i in range(len(clips))))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(W / "parts.txt"), "-i", str(W / "sound.wav"), "-map", "0:v", "-map", "1:a",
                "-c:v", "copy", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k",
                "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.8:level=false", "-t", f"{end:.3f}", str(W / "wide.mp4")], check=True)
print(f"wrote {W / 'wide.mp4'}: {end:.2f} s")
