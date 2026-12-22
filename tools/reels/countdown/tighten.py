"""Cuts every pause in a voice track to 0.2 s and prints where each line now starts.

  python3 tools/reels/countdown/tighten.py <voice.mp3> <workdir> 0 2.96 4.08 ...

The numbers are the line starts the voiceover tool reported. Writes
<workdir>/voice-tight.wav and prints the new starts (rounded to 0.01 s), which are
the spec's "onsets"; the last sound ends at "voice_end". A pause is any stretch
quieter than -40 dB for over 0.25 s. C01 did this step by hand.
"""
import subprocess, sys, pathlib
import numpy as np
SR, HOP = 48000, 480
src, W, starts = sys.argv[1], pathlib.Path(sys.argv[2]), [float(a) for a in sys.argv[3:]]
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                     capture_output=True, check=True).stdout
x = np.frombuffer(pcm, np.float32)
rms = np.sqrt(np.convolve(x ** 2, np.ones(HOP) / HOP, "same"))[::HOP]
quiet = rms < 0.01
keep = np.ones(len(x), bool)
i = 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]: j += 1
        if (j - i) * HOP > 0.25 * SR:
            a, b = i * HOP, j * HOP
            lead = 0 if i == 0 else int(.1 * SR)          # no silence before the first word
            tail = 0 if j == len(quiet) else int(.1 * SR)  # none after the last
            keep[a + lead:b - tail] = False
        i = j
    else:
        i += 1
pos = np.cumsum(keep) / SR  # where each kept sample lands
y = x[keep]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", str(W / "voice-tight.wav")],
               input=y.tobytes(), check=True)
def landing(t):  # first kept sample at or after t, so a start never falls inside a cut pause
    k = int(t * SR)
    while k < len(x) and not keep[k]: k += 1
    return round(float(pos[min(k, len(x) - 1)]), 2)
loud = np.nonzero(~quiet)[0]
onsets, end, total = [landing(s) for s in starts], landing(loud[-1] * HOP / SR), len(y) / SR
# make.py refuses a number 4 (the third line) after 4 s. When the narrator is too slow for
# that, the opening lines alone are sped up, pitch kept, to land it at 3.85 s; past 1.25x the
# speech sounds rushed, so the script needs a shorter opening instead (C04 and C05, 2026-12-22).
if len(onsets) > 2 and onsets[2] > 3.9:
    o2 = onsets[2]; f = o2 / 3.85
    assert f <= 1.25, f"the opening needs {f:.2f}x to reach number 4 by 3.85 s: shorten the first two lines"
    out = W / "voice-tight.wav"; tmp = W / "voice-tight-slow.wav"; out.rename(tmp)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(tmp), "-filter_complex",
                    f"[0]atrim=0:{o2},asetpts=N/SR/TB,atempo={f:.4f}[a];[0]atrim={o2},asetpts=N/SR/TB[b];[a][b]concat=n=2:v=0:a=1",
                    str(out)], check=True)
    tmp.unlink()
    shift = lambda t: round(t / f if t < o2 else t - (o2 - o2 / f), 2)
    onsets, end, total = [shift(t) for t in onsets], shift(end), shift(total)
    print(f"opening sped up {f:.3f}x so number 4 starts at {onsets[2]} s")
print("onsets", onsets)
print("voice_end", end, "of", round(total, 2))
