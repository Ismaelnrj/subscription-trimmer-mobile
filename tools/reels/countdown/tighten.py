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
print("onsets", [landing(s) for s in starts])
print("voice_end", landing(loud[-1] * HOP / SR), "of", round(len(y) / SR, 2))
