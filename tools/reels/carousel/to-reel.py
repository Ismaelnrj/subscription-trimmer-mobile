"""A carousel's slides as a reel with its own music (2026-12-13).

A carousel cut as a reel, when a reel of the slides is wanted. Every reel has
music (the owner, 2026-12-09); a carousel posted as a carousel needs none (the
owner, 2026-12-15), so this is a choice, not a requirement. Each 1080x1350 slide is scaled into Instagram's safe zone (x 72..918,
clear of the bottom fifth) on a ground of its own colour, slides cross fade, and
the bed is synthesised from sine waves like the episodes' (nothing licensed): a
pad that changes chord with the slides, a pluck on each change.

    python3 tools/reels/carousel/to-reel.py <slides dir> <out.mp4> [seconds per slide, comma separated]

Default timing: 3.2 s for the first slide, 3.8 s for each middle one (text to
read), 4.6 s for the last. Run has_audio.py on the result.
"""
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np
from PIL import Image

SR, W, H, X, Y, SW = 44100, 1080, 1920, 72, 230, 846
FADE = 0.25

src, out = sys.argv[1], sys.argv[2]
slides = sorted((f for f in os.listdir(src) if f.startswith("slide-") and f.endswith(".png")),
                key=lambda f: int(f[6:-4]))
n = len(slides)
if len(sys.argv) > 3:
    secs = [float(s) for s in sys.argv[3].split(",")]
    assert len(secs) == n, f"{n} slides, {len(secs)} timings"
else:
    secs = [3.2] + [3.8] * (n - 2) + [4.6]

# picture: each slide in a 9:16 frame grown from its own edges, cross faded. One sampled colour
# around the slide left a visible box on a photograph (the owner, 2026-12-15, as art direction): a
# table ended in mid air above a grey band. So the slide's border pixels are stretched outward and
# blurred soft, and the sharp slide is laid on top: a photo runs on past its edge, a flat slide
# looks exactly as it did.
from PIL import ImageFilter
tmp = tempfile.mkdtemp()
inputs, filters = [], []
for i, f in enumerate(slides):
    im = Image.open(os.path.join(src, f)).convert("RGB")
    sh = round(SW * im.height / im.width)
    im = im.resize((SW, sh), Image.LANCZOS)
    grown = np.pad(np.asarray(im), ((Y, H - Y - sh), (X, W - X - SW), (0, 0)), mode="edge")
    frame = Image.fromarray(grown).filter(ImageFilter.GaussianBlur(36))
    frame.paste(im, (X, Y))
    path = os.path.join(tmp, f"frame-{i}.png")
    frame.save(path)
    inputs += ["-loop", "1", "-t", f"{secs[i] + (FADE if i < n - 1 else 0):.3f}", "-i", path]
    filters.append(f"[{i}:v]setsar=1,fps=30,format=yuv420p[s{i}]")
prev, offset = "s0", 0.0
for i in range(1, n):
    offset += secs[i - 1]
    filters.append(f"[{prev}][s{i}]xfade=transition=fade:duration={FADE}:offset={offset - FADE * 0 :.3f}[x{i}]")
    prev = f"x{i}"
total = sum(secs)

# sound: a pad per slide (D major family), a pluck on each change, faded at the end
t = np.arange(int(SR * total)) / SR
mix = np.zeros_like(t)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
chords = [[50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64]]
start = 0.0
for i, d in enumerate(secs):
    seg = (t >= start) & (t < start + d + 0.6)
    tt = t[seg] - start
    env = np.clip(tt / 0.35, 0, 1) * np.clip((d + 0.6 - tt) / 0.6, 0, 1)
    for k, m in enumerate(chords[i % len(chords)] if i < n - 1 else chords[0]):
        f = hz(m)
        mix[seg] += 0.028 * env * (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.003 * tt)) * (1.6 if k == 0 else 1.0)
    p = (t >= start) & (t < start + 0.5)
    pt = t[p] - start
    mix[p] += 0.08 * np.sin(2 * np.pi * hz(74 + (i % 3) * 2) * pt) * np.exp(-pt * 9)
    start += d
mix *= np.clip((total - t) / 0.6, 0, 1)
mix /= max(1e-9, np.abs(mix).max()) / 0.7
pcm = (np.clip(np.stack([mix, np.roll(mix, 90)], axis=1), -1, 1) * 32767).astype("<i2")

with tempfile.TemporaryDirectory() as tmp:
    bed, body = os.path.join(tmp, "bed.wav"), os.path.join(tmp, "body.mp4")
    with wave.open(bed, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *inputs, "-filter_complex", ";".join(filters),
                    "-map", f"[{prev}]", "-t", f"{total:.3f}", "-c:v", "libx264", "-crf", "17", "-pix_fmt", "yuv420p", body], check=True)
    norm = os.path.join(tmp, "norm.wav")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", bed, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-ar", str(SR), norm], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", body, "-i", norm, "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
                    "-shortest", "-movflags", "+faststart", out], check=True)
print(out, f"{n} slides, {total:.1f} s")
