"""The sound bed for year.html, synthesised so nothing is licensed (2026-12-08).

A soft pad that changes chord with each card, a tick per month as the grid fills
(rising in pitch), a low hit on "= 60 charges", a near silent drop for
"1 January" with one chime, and a resolve under the payoff. The card times are
year.html's T table; change both together.

    python3 tools/reels/motion/year-audio.py out.wav
"""
import sys
import wave

import numpy as np

SR = 44100
DUR = 19.0
T = {"c1": 0.0, "c2": 3.0, "c3": 5.0, "c4": 7.8, "c5": 12.9, "c6": 15.4}
n = int(SR * DUR)
t = np.arange(n) / SR
out = np.zeros(n)


def hz(note):  # MIDI note number to frequency
    return 440.0 * 2 ** ((note - 69) / 12)


def env(start, end, attack=0.35, release=0.6):
    e = np.clip((t - start) / attack, 0, 1) * np.clip((end + release - t) / release, 0, 1)
    return e * ((t >= start) & (t < end + release))


# chords per card, MIDI notes (A minor, F, C, G, A minor, F to C)
CHORDS = [
    (T["c1"], T["c2"], [57, 64, 69, 71, 72]),
    (T["c2"], T["c3"], [53, 60, 65, 69, 72]),
    (T["c3"], T["c4"], [48, 55, 60, 64, 67]),
    (T["c4"], T["c5"], [55, 62, 67, 71, 74]),
    (T["c5"], T["c6"], [57, 64, 69]),
    (T["c6"], 17.2, [53, 60, 65, 69, 72]),
    (17.2, DUR - 0.6, [48, 55, 60, 64, 67]),
]
for a, b, notes in CHORDS:
    e = env(a, b)
    quiet = 0.35 if a == T["c5"] else 1.0
    for k, m in enumerate(notes):
        f = hz(m)
        voice = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.003 * t) + 0.15 * np.sin(4 * np.pi * f * t)
        out += 0.028 * quiet * e * voice * (1.0 if k else 1.6)

# a slow pulse on the root so it moves, except under the drop
beat = 0.5
for k in range(int(DUR / beat)):
    s = k * beat
    if T["c5"] <= s < T["c6"] or s > DUR - 0.8:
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


for key in ("c2", "c3", "c4", "c5", "c6"):
    whoosh(T[key])

# card 1: soft ticks with the dots, every fourth dot
for i in range(0, 60, 4):
    pluck(0.3 + i * 0.035, 1318.5, 0.05, decay=30, length=0.12)
# card 3: one note per service chip
for i, m in enumerate([72, 74, 76, 79, 81]):
    pluck(T["c3"] + 0.45 + i * 0.22, hz(m), 0.07)
# card 4: a tick per month, rising, then the hit
start, per = T["c4"] + 0.55, 0.3
for mth in range(12):
    pluck(start + mth * per, hz(76 + mth), 0.08, decay=18)
hit = start + 12 * per - 0.1
seg = (t >= hit) & (t < hit + 0.9)
tt = t[seg] - hit
out[seg] += 0.32 * np.sin(2 * np.pi * (55 + 40 * np.exp(-tt * 18)) * tt) * np.exp(-tt * 5)
# card 5: one chime as the January dot comes back
pluck(T["c5"] + 1.4, hz(81), 0.12, decay=4, length=1.6)
pluck(T["c5"] + 1.4, hz(88), 0.05, decay=4, length=1.6)
# card 6: a rising arpeggio into the resolve
for i, m in enumerate([65, 69, 72, 77]):
    pluck(T["c6"] + 0.2 + i * 0.12, hz(m), 0.06, decay=8, length=0.8)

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
