"""The sound bed for later.html, synthesised so nothing is licensed (2026-12-08).

year-audio.py's engine with later.html's timings: a pad per card, a pop as
each note lands, a stamp thud on each renewal, a near silent drop under "And
January is next month" as the seventh note slides in, and a resolve under the
payoff. The card times are later.html's T table; change both together.

    python3 tools/reels/motion/later-audio.py out.wav
"""
import sys
import wave

import numpy as np

SR = 44100
DUR = 19.0
T = {"c1": 0.0, "c2": 3.4, "c3": 5.4, "c4": 12.6, "c5": 15.0}
n = int(SR * DUR)
t = np.arange(n) / SR
out = np.zeros(n)


def hz(note):  # MIDI note number to frequency
    return 440.0 * 2 ** ((note - 69) / 12)


def env(start, end, attack=0.35, release=0.6):
    e = np.clip((t - start) / attack, 0, 1) * np.clip((end + release - t) / release, 0, 1)
    return e * ((t >= start) & (t < end + release))


# chords per card, MIDI notes (D minor, B flat, F, A minor drop, B flat to F)
CHORDS = [
    (T["c1"], T["c2"], [50, 57, 62, 65, 69]),
    (T["c2"], T["c3"], [46, 53, 58, 62, 65]),
    (T["c3"], T["c4"], [53, 60, 65, 69, 72]),
    (T["c4"], T["c5"], [57, 64, 69]),
    (T["c5"], 17.2, [46, 53, 58, 62, 65]),
    (17.2, DUR - 0.6, [53, 60, 65, 69, 72]),
]
for a, b, notes in CHORDS:
    e = env(a, b)
    quiet = 0.35 if a == T["c4"] else 1.0
    for k, m in enumerate(notes):
        f = hz(m)
        voice = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t) + 0.15 * np.sin(4 * np.pi * f * t)
        out += 0.028 * quiet * e * voice * (1.0 if k else 1.6)

# a slow pulse on the root so it moves, except under the drop
beat = 0.5
for k in range(int(DUR / beat)):
    s = k * beat
    if T["c4"] <= s < T["c5"] or s > DUR - 0.8:
        continue
    root = next(notes for a, b, notes in CHORDS if a <= s < b)[0] - 12
    seg = (t >= s) & (t < s + 0.45)
    tt = t[seg] - s
    out[seg] += 0.10 * np.sin(2 * np.pi * hz(root) * tt) * np.exp(-tt * 7)


def pluck(at, freq, gain, decay=14.0, length=0.35):
    seg = (t >= at) & (t < at + length)
    tt = t[seg] - at
    out[seg] += gain * (np.sin(2 * np.pi * freq * tt) + 0.3 * np.sin(4 * np.pi * freq * tt)) * np.exp(-tt * decay)


def whoosh(at, gain=0.09, length=0.38):
    rng = np.random.default_rng(int(at * 1000))
    seg = (t >= at - 0.05) & (t < at - 0.05 + length)
    m = seg.sum()
    noise = np.convolve(rng.standard_normal(m), np.ones(24) / 24, mode="same")
    shape = np.sin(np.linspace(0, np.pi, m)) ** 2
    out[seg] += gain * noise * shape * 3


for key in ("c2", "c3", "c4", "c5"):
    whoosh(T[key])

# card 1: the note lands
pluck(0.02, hz(74), 0.09, decay=10, length=0.5)
# card 3: a pop per note, then its renewal stamp
note0, step, stamp = T["c3"] + 0.8, 0.85, 0.35
for k in range(6):
    pluck(note0 + k * step, hz(72 + 2 * k), 0.07)
    at = note0 + k * step + stamp
    seg = (t >= at) & (t < at + 0.3)
    tt = t[seg] - at
    out[seg] += 0.22 * np.sin(2 * np.pi * (70 + 30 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 16)
# card 4: one chime as the seventh note slides in
pluck(T["c4"] + 0.9, hz(81), 0.12, decay=4, length=1.6)
pluck(T["c4"] + 0.9, hz(88), 0.05, decay=4, length=1.6)
# card 5: a rising arpeggio into the resolve
for i, m in enumerate([65, 69, 72, 77]):
    pluck(T["c5"] + 0.2 + i * 0.12, hz(m), 0.06, decay=8, length=0.8)

# fade the very end so the loop back to card 1 is not a click
fade = np.clip((DUR - t) / 0.5, 0, 1)
out *= fade
out /= max(1e-9, np.abs(out).max()) / 0.7
stereo = np.stack([out, np.roll(out, 90)], axis=1)
pcm = (np.clip(stereo, -1, 1) * 32767).astype("<i2")
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(sys.argv[1], f"{DUR}s")
