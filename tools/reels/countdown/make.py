"""Builds a countdown reel from its clips, its voice track and a JSON spec.

  python3 tools/reels/countdown/make.py tools/reels/countdown/c01.json <workdir>

<workdir> holds the clips (s1.mp4 ...) and voice-tight.wav. Everything on
screen is drawn here, in Montserrat (never asked of the video model); the music
is made here from sine waves, so it is ours and needs no licence; the clips'
own sound is not used. Output: <workdir>/out.mp4, 1080x1920, 30 fps.
"""
import json, pathlib, subprocess, sys
import numpy as np

REPO = pathlib.Path(__file__).resolve().parents[3]
spec = json.loads(pathlib.Path(sys.argv[1]).read_text())
W = pathlib.Path(sys.argv[2])
NAVY, DEEP, GROUND = "#142B3A", "#1F7A62", "#F3F5F6"
FONTS = "".join(
    f"@font-face{{font-family:M;src:url(file://{REPO}/backend/fonts/Montserrat-{n}.woff2);font-weight:{w}}}"
    for n, w in (("SemiBold", 600), ("Bold", 700), ("ExtraBold", 800)))
BASE = f"<style>{FONTS}html,body{{margin:0;width:1080px;height:1920px;background:transparent;font-family:M}}" \
       f".box{{position:absolute;background:#fff;border-radius:28px;box-shadow:0 10px 30px rgba(20,43,58,.18)}}</style>"
# Inside the area Reels and Shorts leave clear: x 65 to 888, y 288 to 1248. The card's push in
# (1.035) moves its edges about 23 px outward, so its text starts at 316, not 296.

def label(num, text):
    n = f'<span style="color:{DEEP};font:800 150px/1 M;margin-right:26px">{num}</span>' if num else ""
    return BASE + f'<div class="box" style="left:72px;top:300px;max-width:780px;padding:26px 40px;display:flex;align-items:center">' \
                  f'{n}<span style="color:{NAVY};font:700 68px/1.08 M">{text}</span></div>'

def subtitle(text):
    return BASE + f'<div class="box" style="left:96px;width:760px;bottom:{1920-1236}px;padding:22px 30px;text-align:center;' \
                  f'color:{NAVY};font:600 46px/1.22 M">{text}</div>'

def card(line, ask):
    mark = (REPO / "backend/mark.svg").read_text()
    cs = spec["card_shot"]  # a bare name is in backend/site/, a path is from the repo root
    shot = f"file://{REPO}/{cs if '/' in cs else 'backend/site/' + cs}"
    if "card_crop" in spec:
        # the part of the real screen that carries the point, 560 px wide: the whole phone at 256 px
        # (C01) could not be read at feed size, the audit of 2026-12-22. It sits in a column under the headline,
        # so a headline of three lines (C05's) pushes it down rather than hiding its last line behind it.
        x, y, w, h = spec["card_crop"]; s = 560 / w; full = spec["card_shot_width"] * s
        img = f'<div style="position:relative;flex:none;margin-top:17px;width:560px;height:{h*s:.0f}px;overflow:hidden;' \
              f'border-radius:30px;box-shadow:0 18px 44px rgba(20,43,58,.22)"><img src="{shot}" style="position:absolute;' \
              f'left:{-x*s:.0f}px;top:{-y*s:.0f}px;width:{full:.0f}px"></div>'
    else:
        img = f'<img src="{shot}" style="flex:none;margin-top:27px;width:256px;border-radius:30px;' \
              f'box-shadow:0 18px 44px rgba(20,43,58,.22)">'
    return BASE.replace("background:transparent", f"background:{GROUND}") + \
        f'<div style="position:absolute;left:72px;width:808px;top:316px;display:flex;flex-direction:column;align-items:center">' \
        f'<div style="text-align:center;text-wrap:balance;color:{NAVY};font:700 58px/1.15 M">{line}</div>' + img + '</div>' + \
        f'<div style="position:absolute;left:72px;width:808px;top:1080px;display:flex;justify-content:center;align-items:center;gap:18px">' \
        f'<div style="width:72px;height:72px">{mark.replace("<svg ", "<svg width=72 height=72 ")}</div>' \
        f'<b style="color:{NAVY};font:800 58px M">Trimio</b></div>' \
        f'<div style="position:absolute;left:72px;width:808px;top:1176px;text-align:center;color:{DEEP};font:700 44px M">{ask}</div>'

on = spec["onsets"]
# the count is the format's promise: C01 reached number 4 at 8.2 s and its viewers left at 4.9 s on
# average (65% skipped, against 47% for the reels with characters), the audit of 2026-12-22
assert spec["label_times"][1][0] <= 4.0, f"number 4 starts at {spec['label_times'][1][0]} s: start the count by 4 s"
end = spec["voice_end"] + spec["tail"]
pages = {}
for i, (num, text) in enumerate(spec["labels"]):
    pages[f"label{i}"] = label(num, text)
for i, line in enumerate(spec["lines"][:-1]):
    pages[f"sub{i}"] = subtitle(line)
pages["card"] = card(spec["lines"][-1], spec["ask"])
# written as files and opened by file:// URL: a setContent page (about:blank) may not load file:// fonts or images
for k, h in pages.items():
    (W / f"{k}.html").write_text("<!DOCTYPE html><meta charset=utf-8>" + h)
(W / "pages.json").write_text(json.dumps(list(pages)))
subprocess.run(["node", "-e", """
const {chromium}=require('playwright');const fs=require('fs');const dir=process.argv[1];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
const pages=JSON.parse(fs.readFileSync(dir+'/pages.json'));
for(const k of pages){await p.goto('file://'+dir+'/'+k+'.html',{waitUntil:'networkidle'});await p.evaluate(async()=>{await document.fonts.ready;if(![...document.fonts].some(f=>f.status==='loaded'))throw new Error('Montserrat did not load');
for(const i of document.images)if(!i.naturalWidth)throw new Error('image did not load: '+i.src);});
await p.screenshot({path:dir+'/'+k+'.png',omitBackground:k!=='card'});}await b.close();})();""", str(W)], check=True)

# music: a soft plucked arpeggio, a tick on each number, a chime on the reveal
SR = 48000
t = np.arange(int(end * SR)) / SR
mus = np.zeros_like(t)
def pluck(at, f, amp, dec=1.6):
    i = int(at * SR); n = min(len(t) - i, int(2.5 * SR))
    if n <= 0: return
    tt = np.arange(n) / SR
    mus[i:i + n] += amp * np.exp(-dec * tt) * (np.sin(2 * np.pi * f * tt) + .3 * np.sin(4 * np.pi * f * tt))
beat = 60 / spec["bpm"]
chords = [[261.6, 329.6, 392.0, 493.9], [220.0, 261.6, 329.6, 392.0], [174.6, 220.0, 261.6, 329.6], [196.0, 246.9, 293.7, 392.0]]
k = 0
while k * beat / 2 < end - 1:
    ch = chords[(k // 8) % 4]
    pluck(k * beat / 2, ch[[0, 2, 1, 3, 2, 1, 3, 2][k % 8]], .22)
    if k % 8 == 0: pluck(k * beat / 2, ch[0] / 2, .30, .8)
    k += 1
for a in spec["ticks"]: pluck(a, 1318.5, .35, 9)
for a in spec["chimes"]: [pluck(a + d, f, .3, 2.2) for d, f in ((0, 1046.5), (.09, 1318.5), (.18, 1568.0))]
mus *= np.clip((end - t) / 1.5, 0, 1)
mus = mus / np.abs(mus).max() * .22
voice = subprocess.run(["ffmpeg", "-v", "error", "-i", str(W / "voice-tight.wav"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                       capture_output=True, check=True).stdout
v = np.frombuffer(voice, np.float32)[:len(t)] * .9
# duck the music about 10 dB while anyone speaks: undocked it sat a median 9 dB
# under the voice and level with it in the quietest tenth of the speech
hop = SR // 100
rms = np.sqrt(np.convolve(np.pad(v, (0, len(t) - len(v))) ** 2, np.ones(hop) / hop, "same"))[::hop]
talk = np.convolve((rms > .015).astype(float), np.ones(31), "same") > 0          # held 150 ms either side
duck = 1 - .68 * np.convolve(talk, np.ones(12) / 12, "same")                       # 120 ms ramps
mus *= np.interp(t, np.arange(len(duck)) * hop / SR, duck)
mix = mus.copy(); mix[:len(v)] += v
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", str(W / "sound.wav")],
               input=mix.astype(np.float32).tobytes(), check=True)

# picture: each clip fitted to its segment, then the card with a slow push in
segs = spec["shots"]  # [clip, start, end]
inputs, chains = [], []
for i, (clip, a, b) in enumerate(segs):
    inputs += ["-i", str(W / clip)]
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(W / clip)],
                               capture_output=True, text=True).stdout)
    chains.append(f"[{i}:v]setpts=PTS*{(b - a) / dur:.4f},scale=1080:1920:flags=lanczos,fps=30,trim=duration={b - a:.3f},setpts=PTS-STARTPTS[v{i}]")
ci = len(segs); cd = end - spec["card_at"]
inputs += ["-framerate", "30", "-loop", "1", "-t", f"{cd:.3f}", "-i", str(W / "card.png")]
chains.append(f"[{ci}:v]scale=1188:2112,zoompan=z='1+0.035*on/{int(cd * 30)}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=30,"
              f"trim=duration={cd:.3f},setpts=PTS-STARTPTS[vc]")
chains.append("".join(f"[v{i}]" for i in range(ci)) + f"[vc]concat=n={ci + 1}:v=1:a=0[base]")
last, n = "base", ci + 1
overlays = [(f"label{i}", a, b) for i, (a, b) in enumerate(spec["label_times"])] + \
           [(f"sub{i}", on[i], on[i + 1]) for i in range(len(spec["lines"]) - 1)
            if i not in spec.get("subs_skip", [])]  # a line the title box already says word for word
for j, (name, a, b) in enumerate(overlays):
    inputs += ["-i", str(W / f"{name}.png")]
    chains.append(f"[{last}][{n}:v]overlay=0:0:enable='between(t,{a:.2f},{b - 0.02:.2f})'[o{j}]")
    last, n = f"o{j}", n + 1
inputs += ["-i", str(W / "sound.wav")]
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(chains), "-map", f"[{last}]", "-map", f"{n}:a",
                "-c:v", "libx264", "-preset", "slow", "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                "-c:a", "aac", "-b:a", "192k", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-t", f"{end:.3f}", str(W / "out.mp4")], check=True)
print(f"wrote {W / 'out.mp4'}: {end:.2f} s")
