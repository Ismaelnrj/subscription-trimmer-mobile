"""Builds an anime Short (the Mia series) from its clips and a JSON spec.

  python3 tools/reels/anime/make.py tools/reels/anime/e01.json <workdir> [--draft]

<workdir> holds the clips the spec names. Unlike the countdown's make.py, the
clips' own sound IS the voice (Muse speaks the lines), so it is kept. On top:
the narrator's boxes at the top ("top": the hook, a counter) and Mia's
subtitles at the bottom, drawn in Montserrat in the countdown's checked box
style, the countdown's card with a real app screenshot, and music made here
from sine waves (ours, no licence), ducked under every subtitled line and cut
to nothing in each "music_off" range, so a beat can land in silence. "hits"
([[time, kind, level]], kind "clack", "thud", "snip" or "rip") lays a sound made
in code on a step whose own sound in the clip is too quiet to carry it.
"bells" (a level) adds sleigh bells made in code to the music, for Christmas.
A dub: "mute" ranges ([[from, to]]) silence the clip's own speech, and "voice"
([[file, at]]) lays each recorded line, a mono file in <workdir>, in its place.
OPEN AND CLOSED LOOPS (the owner, 2026-12-30): a clip named "@app" puts the app
INSIDE the story, on the frozen frame of the shot before it, while that shot's
question is still open. Then there is no card at the end: "close" ([result,
from, to]) puts the result and the ask on the last shot, and the music wraps, so
the last frame runs into the first. A clip's fourth value plays it slower.
Output: <workdir>/out.mp4, 1080x1920, 30 fps. --draft encodes fast to
<workdir>/draft.mp4 for layout passes; only out.mp4 is checked and posted.
"""
import json, pathlib, subprocess, sys
import numpy as np
from sound import SR, hit

REPO = pathlib.Path(__file__).resolve().parents[3]
spec = json.loads(pathlib.Path(sys.argv[1]).read_text())
W = pathlib.Path(sys.argv[2])
DRAFT = "--draft" in sys.argv[3:]
OUT = W / ("draft.mp4" if DRAFT else "out.mp4")
NAVY, DEEP, GROUND = "#142B3A", "#1F7A62", "#F3F5F6"
FONTS = "".join(
    f"@font-face{{font-family:M;src:url(file://{REPO}/backend/fonts/Montserrat-{n}.woff2);font-weight:{w}}}"
    for n, w in (("SemiBold", 600), ("Bold", 700), ("ExtraBold", 800)))
BASE = f"<style>{FONTS}html,body{{margin:0;width:1080px;height:1920px;background:transparent;font-family:M}}" \
       f".box{{position:absolute;background:#fff;border-radius:28px;box-shadow:0 10px 30px rgba(20,43,58,.18)}}</style>"
# Text stays inside x 65 to 888, y 288 to 1248, where Reels and Shorts draw nothing.
# A subtitle must fit one line (about 20 characters at 46px): two lines cross 1248.

def top(text, px=64, y=300, x=72):
    return BASE + f'<div class="box" style="left:{x}px;top:{y}px;max-width:780px;padding:26px 40px;' \
                  f'color:{NAVY};font:800 {px}px/1.1 M">{text}</div>'

def subtitle(text, bottom=1216):          # a fourth value in "subs" lifts the line off a face
    return BASE + f'<div class="box" style="left:96px;width:760px;bottom:{1920-bottom}px;padding:22px 30px;text-align:center;' \
                  f'color:{NAVY};font:600 46px/1.22 M">{text}</div>'

def card(line, ask):
    mark = (REPO / "backend/mark.svg").read_text()
    own = W / spec["card_shot"]             # a shot made for this Short, else the site's
    shot = f"file://{own.resolve() if own.exists() else REPO / 'backend/site' / spec['card_shot']}"
    return BASE.replace("background:transparent", f"background:{GROUND}") + \
        f'<div style="position:absolute;left:72px;width:808px;top:316px;text-align:center;text-wrap:balance;color:{NAVY};font:700 58px/1.15 M">{line}</div>' \
        f'<img src="{shot}" style="position:absolute;left:{476-116}px;top:470px;width:232px;border-radius:30px;' \
        f'box-shadow:0 18px 44px rgba(20,43,58,.22)">' \
        f'<div style="position:absolute;left:72px;width:808px;top:1000px;display:flex;justify-content:center;align-items:center;gap:18px">' \
        f'<div style="width:72px;height:72px">{mark.replace("<svg ", "<svg width=72 height=72 ")}</div>' \
        f'<b style="color:{NAVY};font:800 58px M">Trimio</b></div>' \
        f'<div style="position:absolute;left:72px;width:808px;top:1100px;text-align:center;color:{DEEP};font:700 44px/1.2 M">{ask}</div>'

def app_beat(line):                       # over the frozen shot: the trap's box may stay above it, so it starts at 500
    mark = (REPO / "backend/mark.svg").read_text()
    return BASE + f'<img src="freeze.jpg" style="position:absolute;inset:0;width:1080px;height:1920px;filter:brightness(.62) saturate(.8)">' \
        f'<div class="box" style="left:72px;top:500px;width:808px;height:726px;overflow:hidden">' \
        f'<div style="position:absolute;left:44px;top:44px;width:330px;color:{NAVY};font:800 56px/1.14 M">{line}</div>' \
        f'<div style="position:absolute;left:44px;bottom:44px;display:flex;align-items:center;gap:16px">' \
        f'<div style="width:64px;height:64px">{mark.replace("<svg ", "<svg width=64 height=64 ")}</div><b style="color:{NAVY};font:800 48px M">Trimio</b></div>' \
        f'<img src="file://{REPO / "backend/site" / spec["card_shot"]}" style="position:absolute;right:40px;top:44px;width:360px;border-radius:34px;' \
        f'box-shadow:0 14px 36px rgba(20,43,58,.28)"></div>'

def close(result, ask):
    mark = (REPO / "backend/mark.svg").read_text()
    return BASE + f'<div class="box" style="left:72px;width:808px;box-sizing:border-box;bottom:{1920-1226}px;padding:28px 40px 30px;color:{NAVY};font:800 58px/1.1 M">{result}' \
        f'<div style="display:flex;align-items:center;gap:20px;margin-top:20px;color:{DEEP};font:700 38px/1.22 M">' \
        f'<div style="width:72px;height:72px;flex:none">{mark.replace("<svg ", "<svg width=72 height=72 ")}</div><div>{ask}</div></div></div>'

segs = [(*s, 1)[:4] for s in spec["clips"]]   # [file, from, to] in each clip's own time, then optionally how much slower
lens = [(b - a) * slow for _, a, b, slow in segs]
APP = next((i for i, s in enumerate(segs) if s[0] == "@app"), None)
card_at = sum(lens[:APP])
card_len = spec["card_len"] if APP is None else lens[APP]
end = card_at + card_len if APP is None else sum(lens)
if APP is None:
    pages = {"card": card(spec["card_line"], spec["ask"])}
else:
    f, a, b, _ = segs[APP - 1]
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{b - .05:.3f}", "-i", str(W / f), "-frames:v", "1", "-vf", "scale=1080:1920", "-q:v", "2",
                    str(W / "freeze.jpg")], check=True)
    pages = {"card": app_beat(spec["card_line"]), "close": close(spec["close"][0], spec["ask"])}
for i, (text, a, b, *px) in enumerate(spec["top"]):        # [text, from, to], then optionally font px, y and x
    pages[f"top{i}"] = top(text, *px)
for i, (text, a, b, *y) in enumerate(spec["subs"]):
    pages[f"sub{i}"] = subtitle(text, *y)
# written as files and opened by file:// URL: a setContent page may not load file:// fonts or images
for k, h in pages.items():
    (W / f"{k}.html").write_text("<!DOCTYPE html><meta charset=utf-8>" + h)
(W / "pages.json").write_text(json.dumps(list(pages)))
subprocess.run(["node", "-e", """
const {chromium}=require('playwright');const fs=require('fs');const dir=process.argv[1];
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920}});
for(const k of JSON.parse(fs.readFileSync(dir+'/pages.json'))){await p.goto('file://'+dir+'/'+k+'.html',{waitUntil:'networkidle'});
await p.evaluate(async()=>{await document.fonts.ready;if(![...document.fonts].some(f=>f.status==='loaded'))throw new Error('Montserrat did not load');
for(const i of document.images)if(!i.naturalWidth)throw new Error('image did not load: '+i.src);});
await p.screenshot({path:dir+'/'+k+'.png',omitBackground:k!=='card'});}await b.close();})();""", str(W)], check=True)

# sound: the clips' own track (voice, rain, buzz), with 20 ms fades at each cut
parts = []
for (f, a, b, _), long in zip(segs, lens):
    if f == "@app": parts.append(np.zeros(int(round(long * SR)), np.float32)); continue
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(a), "-t", str(b - a), "-i", str(W / f), "-vn", "-ac", "1", "-ar", str(SR),
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    x = np.pad(x, (0, max(0, int(round(long * SR)) - len(x))))[:int(round(long * SR))]
    r = int(.02 * SR); x[:r] *= np.linspace(0, 1, r); x[-r:] *= np.linspace(1, 0, r)
    parts.append(x)
t = np.arange(int(end * SR)) / SR
clip = np.zeros_like(t); c = np.concatenate(parts); clip[:len(c)] = c[:len(t)]
for a, b in spec.get("mute", []):
    clip[int(a * SR):int(b * SR)] = 0
for f, at in spec.get("voice", []):
    x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(W / f), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                                     capture_output=True, check=True).stdout, np.float32)
    i = int(at * SR); clip[i:i + len(x)] += x[:len(t) - i]

# music: a slow, soft plucked progression under the story, a chime on the card
mus = np.zeros(len(t) + 3 * SR)                           # room for the last notes to ring; wrapped or cut below
def pluck(at, f, amp, dec=1.2):
    i = int(at * SR); n = min(len(mus) - i, int(3 * SR))
    if n <= 0: return
    tt = np.arange(n) / SR
    mus[i:i + n] += amp * np.exp(-dec * tt) * (np.sin(2 * np.pi * f * tt) + .25 * np.sin(4 * np.pi * f * tt))
beat = 60 / spec["bpm"]
if APP is not None: beat = end / 4 / round(end / 4 / beat)   # in a loop, a whole number of chords: the end lands on the start
chords = [[220.0, 261.6, 329.6, 392.0], [174.6, 220.0, 261.6, 329.6], [261.6, 329.6, 392.0, 493.9], [196.0, 246.9, 293.7, 392.0]]
k = 0
while k * beat / 2 < (end - 1 if APP is None else end - .01):
    ch = chords[(k // 8) % 4]
    pluck(k * beat / 2, ch[[0, 2, 1, 3, 2, 1, 3, 2][k % 8]], .2)
    if k % 8 == 0: pluck(k * beat / 2, ch[0] / 2, .3, .7)
    k += 1
if spec.get("bells"):                                     # sleigh bells: five high partials on every half beat, the beat louder
    tt = np.arange(int(.22 * SR)) / SR
    ring = sum(np.sin(2 * np.pi * f * tt + i) for i, f in enumerate((4310, 5270, 6190, 7430, 8810))) / 5 * np.exp(-24 * tt)
    for j in range(int(end * 2 / beat)):
        i = int(j * beat / 2 * SR); x = ring * spec["bells"] * (1 if j % 2 == 0 else .45); mus[i:i + len(x)] += x[:len(t) - i]
mus = mus / np.abs(mus).max()
if APP is not None: mus[:3 * SR] += mus[len(t):]          # what still rings at the end rings on over the start
mus = mus[:len(t)] if APP is None else np.concatenate([mus[:len(t)], np.zeros(3 * SR)])
for d, f in ((0, 1046.5), (.09, 1318.5), (.18, 1568.0)): pluck(card_at + .15 + d, f, .5, 2.2)
gain = np.full_like(t, spec["music_level"])
for _, a, b, *_y in spec["subs"]:                              # duck about 10 dB under each line, 150 ms ramps
    gain[(t > a - .15) & (t < b + .15)] *= .32
for a, b in spec.get("music_off", []):
    gain[(t >= a) & (t < b)] = 0
gain[(t >= card_at) & (t < card_at + card_len)] = spec["music_level"] * 2.2   # the card carries the music alone
r = int(.15 * SR); cs = np.cumsum(np.pad(gain, (r // 2, r - r // 2), mode="edge")); gain = (cs[r:] - cs[:-r]) / r  # moving average
mus = mus[:len(t)] * gain * (np.clip((end - t) / 1.2, 0, 1) if APP is None else 1)
for at, kind, level in spec.get("hits", []):
    x = hit(kind); i = int(at * SR); clip[i:i + len(x)] += level * x[:len(t) - i]
if APP is None: clip[t >= card_at] *= 0
mix = clip + mus
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", str(W / "sound.wav")],
               input=mix.astype(np.float32).tobytes(), check=True)

# picture: the clips at 1080x1920, then the card with a slow push in
inputs, chains = [], []
still = lambda i, cd, out: f"[{i}:v]scale=1188:2112,zoompan=z='1+0.035*on/{int(cd * 30)}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=1:s=1080x1920:fps=30," \
                           f"trim=duration={cd:.3f},setpts=PTS-STARTPTS[{out}]"
card_in = ["-framerate", "30", "-loop", "1", "-t", f"{card_len:.3f}", "-i", str(W / "card.png")]
for i, (f, a, b, slow) in enumerate(segs):
    if f == "@app": inputs += card_in; chains.append(still(i, card_len, f"v{i}")); continue
    inputs += ["-ss", str(a), "-t", str(b - a), "-i", str(W / f)]
    chains.append(f"[{i}:v]setpts={slow}*(PTS-STARTPTS),scale=1080:1920:flags=lanczos,fps=30,setsar=1,tpad=stop_mode=clone:stop=3,trim=duration={lens[i]:.3f},setpts=PTS-STARTPTS[v{i}]")
ci = len(segs) - (APP is not None)                        # the number of the last input so far
if APP is None:
    inputs += card_in; chains.append(still(ci, card_len, f"v{ci}"))
chains.append("".join(f"[v{i}]" for i in range(ci + 1)) + f"concat=n={ci + 1}:v=1:a=0[base]")
last, n = "base", ci + 1
overlays = [(f"top{i}", a, b) for i, (_, a, b, *_) in enumerate(spec["top"])] + \
           [(f"sub{i}", a, b) for i, (_, a, b, *_y) in enumerate(spec["subs"])] + \
           ([("close", *spec["close"][1:])] if APP is not None else [])
for j, (name, a, b) in enumerate(overlays):
    inputs += ["-i", str(W / f"{name}.png")]
    chains.append(f"[{last}][{n}:v]overlay=0:0:enable='between(t,{a:.2f},{b:.2f})'[o{j}]")
    last, n = f"o{j}", n + 1
inputs += ["-i", str(W / "sound.wav")]
subprocess.run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", ";".join(chains), "-map", f"[{last}]", "-map", f"{n}:a",
                "-c:v", "libx264", "-preset", "ultrafast" if DRAFT else "slow", "-crf", "23" if DRAFT else "19", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
                "-c:a", "aac", "-b:a", "192k", "-af", "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000,alimiter=limit=0.8:level=false", "-t", f"{end:.3f}", str(OUT)], check=True)
print(f"wrote {OUT}: {end:.2f} s")
