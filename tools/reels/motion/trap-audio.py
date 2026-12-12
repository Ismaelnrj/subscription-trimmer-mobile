"""The sound bed for trap.html, synthesised so nothing is licensed (2026-12-12).

later-audio.py's engine with trap.html's timings and its own chords (E minor,
so it does not sound like episode 5): a pad per card, a key tick per typed
digit, a soft ding as the trial starts, a near silent drop as the smallest line
grows, a low thud when it lands, and a notification chime under the payoff.
The card times are trap.html's T table; change both together.

    python3 tools/reels/motion/trap-audio.py out.wav
"""
import sys
import wave

import numpy as np

SR = 44100
DUR = 19.0
T = {"a": 0.0, "b": 3.2, "c": 5.2, "d": 9.4, "e": 14.6}
TYPE0, TYPE, DIGITS = T["c"] + 0.9, 1.6, "4921 7730 5618 1408"
PRESS = TYPE0 + TYPE + 0.3
n = int(SR * DUR)
t = np.arange(n) / SR
out = np.zeros(n)


def hz(note):  # MIDI note number to frequency
    return 440.0 * 2 ** ((note - 69) / 12)


def env(start, end, attack=0.35, release=0.6):
    e = np.clip((t - start) / attack, 0, 1) * np.clip((end + release - t) / release, 0, 1)
    return e * ((t >= start) & (t < end + release))


# chords per card, MIDI notes (E minor, C, G, A minor drop, C to G)
CHORDS = [
    (T["a"], T["b"], [52, 59, 64, 67, 71]),
    (T["b"], T["c"], [48, 55, 60, 64, 67]),
    (T["c"], T["d"], [55, 62, 67, 71, 74]),
    (T["d"], T["e"], [57, 64, 69]),
    (T["e"], 16.8, [48, 55, 60, 64, 67]),
    (16.8, DUR - 0.6, [55, 62, 67, 71, 74]),
]
for a, b, notes in CHORDS:
    e = env(a, b)
    quiet = 0.35 if a == T["d"] else 1.0
    for k, m in enumerate(notes):
        f = hz(m)
        voice = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t) + 0.15 * np.sin(4 * np.pi * f * t)
        out += 0.028 * quiet * e * voice * (1.0 if k else 1.6)

# a slow pulse on the root so it moves, except under the drop
beat = 0.5
for k in range(int(DUR / beat)):
    s = k * beat
    if T["d"] <= s < T["e"] or s > DUR - 0.8:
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


def tick(at, gain=0.05):
    rng = np.random.default_rng(int(at * 10000))
    seg = (t >= at) & (t < at + 0.02)
    m = seg.sum()
    out[seg] += gain * np.convolve(rng.standard_normal(m), np.ones(4) / 4, mode="same") * np.exp(-np.arange(m) / SR * 220)


def thud(at, gain=0.24):
    seg = (t >= at) & (t < at + 0.35)
    tt = t[seg] - at
    out[seg] += gain * np.sin(2 * np.pi * (60 + 34 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 12)


for key in ("b", "c", "d", "e"):
    whoosh(T[key])

# card A: the page lands
pluck(0.02, hz(76), 0.09, decay=10, length=0.5)
# card C: a key tick per digit as it is typed, then a soft ding when the trial starts
for i, ch in enumerate(DIGITS):
    if ch != " ":
        tick(TYPE0 + (i + 1) / len(DIGITS) * TYPE)
pluck(PRESS + 0.12, hz(79), 0.07, decay=9, length=0.7)
pluck(PRESS + 0.12, hz(83), 0.04, decay=9, length=0.7)
# card D: the smallest line lands as the biggest, then the lesson
thud(T["d"] + 2.2)
pluck(T["d"] + 3.0, hz(69), 0.05, decay=6, length=1.0)
# card E: the notification chime, then a rising arpeggio into the resolve
pluck(T["e"] + 0.8, hz(84), 0.10, decay=5, length=1.2)
pluck(T["e"] + 0.95, hz(88), 0.08, decay=5, length=1.2)
for i, m in enumerate([67, 71, 74, 79]):
    pluck(T["e"] + 1.6 + i * 0.12, hz(m), 0.05, decay=8, length=0.8)

# fade the very end so the loop back to card A is not a click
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
