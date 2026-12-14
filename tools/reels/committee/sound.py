"""THE RENEWAL COMMITTEE: every sound, made in code (nothing sampled, nothing licensed).

    python3 tools/reels/committee/sound.py tools/reels/committee/e001-seven-days.json out.wav

Reads the episode JSON (the same timings the picture uses) and writes a 44.1 kHz stereo WAV:
the instrument voices on every subtitle line, foley on every event, the episode's score (the
JSON's "score" key picks it), one shared room reverb, and room tone. Every E01 pilot closes on the
same signature() sound. Mux it with ffmpeg and loudnorm; tools/reels/committee/README.md has the line.

THE VOICES ARE INSTRUMENTS, on purpose: the characters are objects, the dialogue is on screen,
and an instrument speaks every language, so a German cut only swaps the subtitles. Each line gets
one legato phrase that glides from syllable to syllable, shaped by moving vowel formants, so it
reads as speech without words.
"""
import json
import sys
import wave
import zlib
from pathlib import Path

import numpy as np

SR = 44100
VOICE_DIR = Path(__file__).resolve().parent / "voices"
RNG = np.random.default_rng(20261214)


def ns(sec):
    """Samples in a duration, rounded the same way everywhere so sounds line up."""
    return int(round(SR * sec))


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


class Track:
    def __init__(self, dur):
        self.n = int(SR * dur)
        self.l = np.zeros(self.n)
        self.r = np.zeros(self.n)

    def add(self, at, sig, gain=1.0, pan=0.0):
        i = int(at * SR)
        if i >= self.n or len(sig) == 0:
            return
        if i < 0:
            sig, i = sig[-i:], 0
        sig = sig[: self.n - i] * gain
        self.l[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 - pan))
        self.r[i:i + len(sig)] += sig * np.sqrt(0.5 * (1 + pan))


def bandpass(x, lo, hi, soft=0.15):
    """Static filter in the frequency domain, with soft edges so it does not ring."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / (1 + np.exp(-(f - lo) / (lo * soft + 1))) * (1 / (1 + np.exp((f - hi) / (hi * soft + 1))))
    return np.fft.irfft(X * g, len(x))


def mix(*sigs):
    """Sum sounds of different lengths."""
    out = np.zeros(max(len(x) for x in sigs))
    for x in sigs:
        out[: len(x)] += x
    return out


def noise(sec):
    return RNG.standard_normal(ns(sec))


def decay(sec, rate):
    return np.exp(-np.arange(ns(sec)) / SR * rate)


def modes(freqs, amps, rates, sec, jitter=0.0):
    t = np.arange(ns(sec)) / SR
    out = np.zeros_like(t)
    for f, a, r in zip(freqs, amps, rates):
        out += a * np.sin(2 * np.pi * f * (1 + jitter * RNG.standard_normal()) * t) * np.exp(-t * r)
    return out


# ---------------- foley ----------------
def thud(gain=1.0, low=110):
    t = np.arange(ns(0.35)) / SR
    body = np.sin(2 * np.pi * low * t * (1 - 0.35 * t)) * np.exp(-t * 22)
    slap = bandpass(noise(0.35), 400, 3500) * np.exp(-t * 90) * 0.5
    return (body + slap) * gain


def wood(gain=1.0):
    return modes([190, 430, 780, 1240], [1, 0.6, 0.35, 0.2], [30, 45, 60, 80], 0.4, 0.02) * gain


def paper(sec, lo=1800, hi=9000, rate=0):
    x = bandpass(noise(sec), lo, hi)
    crackle = (RNG.random(len(x)) < 0.004) * RNG.standard_normal(len(x)) * 3
    env = np.minimum(1, np.arange(len(x)) / (0.03 * SR)) * np.minimum(1, (len(x) - np.arange(len(x))) / (0.08 * SR))
    return (x * 0.6 + bandpass(crackle, 2500, 10000)) * env


def flip():
    s = paper(0.18, 1500, 7000) * np.linspace(0.3, 1, ns(0.18))
    snap = np.zeros_like(s)
    snap[-1200:] = bandpass(noise(1200 / SR), 2000, 8000) * np.exp(-np.arange(1200) / SR * 300) * 1.4
    return s + snap


def clicks(times=(0, 0.07), freqs=(2300, 3700, 5100)):
    out = np.zeros(ns(0.3))
    for t0 in times:
        c = modes(freqs, [1, 0.6, 0.4], [260, 300, 380], 0.1)
        i = int(t0 * SR)
        out[i:i + len(c)] += c
    return out


def pop():
    t = np.arange(ns(0.09)) / SR
    f = 900 * np.exp(-t * 18) + 260
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 35)


def peel(sec):
    n = ns(sec)
    x = np.zeros(n)
    k = RNG.random(n) < np.linspace(0.006, 0.03, n)
    x[k] = RNG.standard_normal(k.sum())
    x = bandpass(x, 1500, 9000) * 2.2 + bandpass(noise(sec), 3000, 8000) * np.linspace(0.05, 0.25, n)
    return x * np.minimum(1, (n - np.arange(n)) / (0.05 * SR))


def flutter(sec=0.45):
    n = ns(sec)
    t = np.arange(n) / SR
    return bandpass(noise(sec), 800, 5000) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t)) * np.exp(-t * 4)


def scribble(sec):
    n = ns(sec)
    t = np.arange(n) / SR
    strokes = (np.sin(2 * np.pi * 9 * t + 2 * np.sin(2 * np.pi * 2.3 * t)) > 0.2).astype(float)
    return bandpass(noise(sec), 2500, 11000) * strokes * 0.7


def coin():
    return modes([2410, 3930, 5710, 7420, 9100], [1, 0.8, 0.6, 0.4, 0.25], [9, 11, 14, 18, 24], 0.8, 0.003)


def scrape(sec):
    n = ns(sec)
    t = np.arange(n) / SR
    stick = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (22 + 6 * np.sin(2 * np.pi * 1.5 * t)) * t))
    body = bandpass(noise(sec), 450, 1600) * stick
    return (body + 0.3 * np.sin(2 * np.pi * 180 * t) * stick) * np.minimum(1, (n - np.arange(n)) / (0.05 * SR))


def slide(sec):
    n = ns(sec)
    return bandpass(noise(sec), 3000, 9000) * 0.35 * np.sin(np.pi * np.arange(n) / n)


def cup():
    return modes([3100, 4420, 6010], [1, 0.6, 0.35], [40, 55, 70], 0.3, 0.004)


def desk_bell():
    """A brass desk bell: the plunger click, then inharmonic partials that beat as they ring out."""
    f0 = 1568.0
    sec = 3.2
    ratios = [1.0, 2.32, 4.25, 6.63, 9.38]
    amps = [1.0, 0.55, 0.35, 0.18, 0.1]
    rates = [1.1, 1.8, 2.8, 4.5, 6.5]
    t = np.arange(ns(sec)) / SR
    out = np.zeros_like(t)
    for r, a, k in zip(ratios, amps, rates):
        for d in (-1.2, 1.2):  # two nearly equal modes: the slow shimmer of real brass
            out += a * 0.5 * np.sin(2 * np.pi * (f0 * r + d) * t) * np.exp(-t * k)
    click = np.zeros_like(t)
    click[:900] = bandpass(noise(900 / SR), 3000, 12000) * np.exp(-np.arange(900) / SR * 400) * 0.6
    return out * np.minimum(1, t / 0.002) + click


def printer(sec):
    """A thermal receipt printer: a stepper motor's buzz, chopped by its steps, over the paper feed."""
    n = ns(sec)
    t = np.arange(n) / SR
    steps = 0.55 + 0.45 * (np.sin(2 * np.pi * 95 * t) > 0)
    buzz = sum(np.sin(2 * np.pi * k * 410 * t) / k for k in range(1, 6))
    feed = bandpass(noise(sec), 1800, 7000)
    env = np.minimum(1, t / 0.015) * np.clip((sec - t) / 0.03, 0, 1)
    return (0.22 * buzz * steps + 0.5 * feed * steps) * env


def marker(sec):
    """A felt pen drawn round a circle: a soft rasp in strokes, with a squeak where it turns."""
    n = ns(sec)
    t = np.arange(n) / SR
    stroke = 0.4 + 0.6 * np.sin(np.pi * np.clip(t / sec, 0, 1)) * (0.7 + 0.3 * np.sin(2 * np.pi * 6 * t))
    squeak = np.sin(2 * np.pi * (1750 + 160 * np.sin(2 * np.pi * 3 * t)) * t) * 0.08 * np.exp(-((t - sec * 0.6) / 0.05) ** 2)
    return bandpass(noise(sec), 2200, 7500) * stroke * 0.6 + squeak


def whoosh(sec):
    """Air past the lens on a fast camera move: noise whose band sweeps up then down."""
    n = ns(sec)
    t = np.arange(n) / SR
    env = np.sin(np.pi * t / sec) ** 2
    lo, hi = bandpass(noise(sec), 200, 1200), bandpass(noise(sec), 900, 5000)
    w = np.sin(np.pi * t / sec)
    return (lo * (1 - w) + hi * w) * env


def flap():
    """A sheet of card slapping down flat on wood."""
    return mix(thud(0.55, 170), bandpass(noise(0.12), 600, 5000) * decay(0.12, 45) * 0.7)


# ---------------- voices: instruments that talk ----------------
VOWELS = {"a": (730, 1090, 2440), "o": (570, 840, 2410), "e": (530, 1840, 2480), "u": (300, 870, 2240), "i": (300, 2200, 2900)}
VOICES = {  # base note, range in semitones, tilt (brightness), odd-harmonic bias, vibrato, breath
    "trial": dict(base=74, span=5, tilt=1.05, odd=0.7, vib=0.010, breath=0.05, glide=0.0, porta=0.030),    # clarinet-ish, bright, quick
    "gym": dict(base=43, span=3, tilt=1.75, odd=0.0, vib=0.006, breath=0.12, glide=-0.6, porta=0.060),     # tuba-ish, low, sagging
    "streamer": dict(base=57, span=4, tilt=1.25, odd=0.2, vib=0.016, breath=0.04, glide=0.25, porta=0.070),  # cello-ish, smooth glides
    "wallet": dict(base=50, span=3, tilt=1.45, odd=0.5, vib=0.008, breath=0.10, glide=-0.3, porta=0.050),  # bassoon-ish, tired
}


def tone(v, f0_curve, vowel, sec):
    """One syllable: harmonics of a moving pitch, weighted by the instrument and a vowel's formants."""
    n = ns(sec)
    t = np.arange(n) / SR
    f0 = f0_curve(t) * (1 + v["vib"] * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.12))
    phase = 2 * np.pi * np.cumsum(f0) / SR
    F = VOWELS[vowel]
    out = np.zeros(n)
    fm = float(np.mean(f0))
    for k in range(1, 40):
        f = k * fm
        if f > 9000:
            break
        g = k ** -v["tilt"] * (1 + v["odd"] * (k % 2 == 1) - v["odd"] * 0.5)
        g *= sum(a / (1 + ((f - Fk) / (90 + Fk * 0.08)) ** 2) for Fk, a in zip(F, (1.0, 0.7, 0.35))) + 0.08
        out += g * np.sin(k * phase)
    out += bandpass(noise(sec), 1500, 6000) * v["breath"]
    a, rel = min(0.03, sec * 0.2), min(0.07, sec * 0.35)
    env = np.minimum(1, t / a) * np.minimum(1, (sec - t) / rel)
    return out * env / (np.max(np.abs(out)) + 1e-9)


def smooth(x, sec):
    """A moving average that keeps the length: portamento for a pitch curve, a glide between vowels."""
    k = max(1, ns(sec))
    w = np.hanning(2 * k + 1)
    return np.convolve(np.pad(x, (k, k), mode="edge"), w / w.sum(), mode="valid")


def speak(track, line, gain):
    """One line as ONE legato phrase: the pitch glides from syllable to syllable and the vowel morphs,
    so it reads as a sentence. The first cut struck a separate note per syllable, which sounded more
    like beeps than talk; the owner asked for better audio on 2026-12-14."""
    v = VOICES[line["who"]]
    n = line["syllables"]
    syl = (line["end"] - line["start"]) / n
    tail = 0.22  # the last syllable rings on a little past its subtitle
    sec = line["end"] - line["start"] + tail
    t = np.arange(ns(sec)) / SR
    rng = np.random.default_rng(zlib.crc32(line["text"].encode()))  # stable across runs, unlike hash()
    question = line["text"].rstrip().endswith("?")
    notes, glides, vowels, accents = [], [], [], []
    for i in range(n):
        last = i == n - 1
        step = rng.integers(-v["span"], v["span"] + 1)
        if last:
            step = v["span"] + 2 if question else -v["span"]
        notes.append(v["base"] + step + (2 if i == 0 else 0))
        glides.append(v["glide"] + (6 if (last and question) else (-3 if last else 0)))
        vowels.append("aoeui"[rng.integers(0, 5)] if not last else ("i" if question else "o"))
        accents.append(1.12 if i == 0 else 0.82 + 0.18 * rng.random())
    idx = np.minimum((t / syl).astype(int), n - 1)
    frac = t / syl - idx
    span = np.where(idx == n - 1, sec / syl - (n - 1), 1.0)
    m = np.array(notes, float)[idx] + np.array(glides)[idx] * np.minimum(frac / span, 1)
    m = smooth(m, v["porta"])
    f0 = hz(m) * (1 + v["vib"] * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.25))
    phase = 2 * np.pi * np.cumsum(f0) / SR
    F = np.array([VOWELS[x] for x in vowels], float)[idx]
    F = np.stack([smooth(F[:, j], 0.05) for j in range(3)], 1)
    out = np.zeros_like(t)
    for k in range(1, 40):
        fk = k * f0
        if fk.min() > 9000:
            break
        g = k ** -v["tilt"] * (1 + v["odd"] * (k % 2 == 1) - v["odd"] * 0.5)
        res = sum(a / (1 + ((fk - F[:, j]) / (90 + F[:, j] * 0.08)) ** 2) for j, a in enumerate((1.0, 0.7, 0.35))) + 0.08
        out += g * res * np.sin(k * phase) * (fk < 9000)
    out /= np.max(np.abs(out)) + 1e-9
    # articulation: a dip and a breath at each syllable boundary, never a gap
    dip = np.ones_like(t)
    cons = np.zeros_like(t)
    for i in range(1, n):
        d = (t - i * syl) / 0.022
        dip -= 0.5 * np.exp(-d * d)
        cons += np.exp(-((t - i * syl) / 0.012) ** 2)
    env = np.minimum(1, t / 0.035) * np.clip((sec - t) / 0.16, 0, 1) * dip * np.array(accents)[idx]
    breath = bandpass(noise(sec), 1500, 6500) * (v["breath"] + 0.22 * cons)
    sig = (out + breath) * env
    pan = -0.15 if line["who"] == "trial" else 0.1
    track.add(line["start"], sig, gain, pan=pan)
    track.add(line["start"] + 0.011, sig, gain * 0.2, pan=-pan * 3)  # a short early echo: width, not a second voice


def murmur(track, m, gain):
    v = VOICES[m["who"]]
    if m["kind"] == "hmm":  # suspicious: a held note that rises and drops
        f0 = lambda t: hz(v["base"]) * 2 ** ((3 * np.sin(np.pi * t / 0.7)) / 12)
        track.add(m["t"], tone(v, f0, "u", 0.7), gain * 0.8)
    elif m["kind"] == "tada":  # proud: two quick notes up
        for j, (dm, sec) in enumerate([(0, 0.14), (7, 0.3)]):
            track.add(m["t"] + j * 0.12, tone(v, (lambda dm: lambda t: hz(v["base"] + dm))(dm), "a", sec), gain * 0.8)
    elif m["kind"] == "sigh":  # a long breath out, falling
        f0 = lambda t: hz(v["base"] + 2) * 2 ** (-7 * t / 0.9 / 12)
        s = tone(v, f0, "o", 0.9)
        s += bandpass(noise(0.9), 300, 3000) * np.linspace(0.35, 0, len(s))
        track.add(m["t"], s, gain)


# ---------------- the score: pizzicato, brushes, a celesta ----------------
def pluck(m, sec=0.6):
    t = np.arange(ns(sec)) / SR
    f = hz(m)
    s = sum((1 / k) * np.sin(2 * np.pi * k * f * t) * np.exp(-t * (6 + 5 * k)) for k in range(1, 9))
    return s * np.minimum(1, t / 0.004)


def celesta(m, sec=1.4):
    t = np.arange(ns(sec)) / SR
    f = hz(m)
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t * 6)) * np.exp(-t * 2.6) * np.minimum(1, t / 0.003)


def brush(sec=0.22):
    n = ns(sec)
    return bandpass(noise(sec), 2500, 9000) * np.sin(np.pi * np.arange(n) / n) ** 2


def marimba(m, sec=0.5):
    t = np.arange(ns(sec)) / SR
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.22 * np.sin(2 * np.pi * 3.93 * f * t) * np.exp(-t * 32) + 0.08 * np.sin(2 * np.pi * 9.9 * f * t) * np.exp(-t * 70)
    return s * np.exp(-t * 7) * np.minimum(1, t / 0.002)


def pad(notes, sec, attack=0.3, rate=0.9):
    """A soft, slightly detuned chord: the warm air under a resolution."""
    t = np.arange(ns(sec)) / SR
    out = np.zeros_like(t)
    for m in notes:
        for det in (-0.0025, 0.0025):
            f = hz(m) * (1 + det)
            for k in range(1, 7):
                out += k ** -1.6 * np.sin(2 * np.pi * k * f * t + k * m)
    return out / (2 * len(notes)) * np.minimum(1, t / attack) * np.exp(-t * rate)


def signature(track, at, gain):
    """THE SIGNATURE's sound, shared by every E01 pilot (signature.js is the picture): two notes rising
    a fifth as the headline lands, then a warm D major chord and a low root under the lockup."""
    track.add(at + 0.10, celesta(86, 1.7), gain * 0.42, pan=-0.12)
    track.add(at + 0.27, celesta(93, 1.6), gain * 0.36, pan=0.12)
    track.add(at + 0.50, pad([50, 57, 62, 66, 69, 76], 1.5, attack=0.18, rate=1.2), gain * 0.9)
    track.add(at + 0.50, pluck(38, 1.4) + 0.6 * pluck(26, 1.4), gain * 0.75)


def score_committee(track, ep, gain):
    beat = 60 / 100
    stop = next(e["t"] for e in ep["events"] if e["kind"] == "bell")
    end = next(e["t"] for e in ep["events"] if e["kind"] == "end")
    walk = [38, 45, 41, 43, 38, 36, 33, 36]  # D dorian, deadpan
    # where the bass thins to long notes, where it waits, the low hits: episode 1's unless an episode says
    thin_a, thin_b = ep.get("score_thin", [13.4, 17.0])
    hold_a, hold_b = ep.get("score_hold", [5.6, 8.7])
    t, i = 0.0, 0
    while t < stop - 0.05:
        thin = thin_a <= t < thin_b  # under the talking: long notes only
        hold = hold_a <= t < hold_b  # the peel and the ledger: the bass waits
        if not hold and (not thin or i % 2 == 0):
            track.add(t, pluck(walk[i % len(walk)], 0.9 if thin else 0.55), gain * (0.9 if i % 4 == 0 else 0.7), pan=-0.2)
        if not hold and not thin and 9.6 <= t and i % 2 == 1:
            track.add(t, brush(), gain * 0.25, pan=0.3)
        t += beat
        i += 1
    for hit in ep.get("score_hits", [8.75]):  # RENEWED lands
        track.add(hit, pluck(26, 1.2) + pluck(38, 1.2), gain * 1.1)
    if "score_resolve" in ep:  # an episode that ends well: a warm chord from there to the card
        r = ep["score_resolve"]
        track.add(r, pad([50, 57, 62, 66], end - r + 0.3, attack=0.5, rate=0.35), gain * 0.55)
    for j, m in enumerate([81, 86]):  # DAY 7
        track.add(4.3 + j * 0.18, celesta(m, 1.0), gain * 0.35, pan=0.25)
    signature(track, end, gain)


def score_receipt(track, ep, gain):
    """E01 pilot C, The Calendar Receipt: a clockwork marimba while it prints, silence on the head fake,
    a rising pluck per month on the rehook, air before the total, a warm chord on the payoff."""
    ev = {e["kind"]: e["t"] for e in ep["events"]}
    months = [p for p in ep["prints"] if p["block"].startswith("m")]
    total = next(p["t"] for p in ep["prints"] if p["block"] == "total")
    riff = [62, 69, 65, 69, 62, 69, 65, 72]
    t, i = 0.0, 0
    while t < ev["stop"] - 0.05:  # eighth notes at 120 bpm until the printer stops
        track.add(t, marimba(riff[i % 8], 0.45), gain * (0.5 if i % 2 == 0 else 0.34), pan=0.2)
        if i % 4 == 0:
            track.add(t, pluck(38 if (i // 4) % 2 == 0 else 45, 0.7), gain * 0.55, pan=-0.2)
        t += 0.25
        i += 1
    for j, m in enumerate([79, 84]):  # the head fake: a cheerful "all done"
        track.add(ev["done"] + j * 0.13, celesta(m, 1.2), gain * 0.42, pan=0.15)
    for k in range(3):  # the head fake's quiet: a clock, so the silence reads as waiting, not as a fault
        track.add(ev["done"] + 0.45 + k * 0.5, clicks((0,), (1900, 3100, 4600)), gain * 0.5, pan=0.3)
    track.add(ev["jolt"], pluck(26, 1.0) + pluck(38, 1.0), gain * 1.0)
    for j, p in enumerate(months):  # each month climbs a semitone: the tension is the count
        track.add(p["t"], mix(pluck(50 + j, 0.5), 0.5 * pluck(62 + j, 0.4)), gain * (0.6 + 0.03 * j), pan=-0.1)
        track.add(p["t"], marimba(74 + j, 0.3), gain * 0.25, pan=0.25)
    track.add(total, pluck(26, 2.0) + pluck(38, 2.0) + 0.5 * pluck(45, 2.0), gain * 1.15)
    track.add(total, pad([38, 45, 50], 1.8, attack=0.05, rate=1.3), gain * 0.7)
    track.add(ev["bell_soft"] + 0.1, pad([50, 57, 62, 66], ev["end"] - ev["bell_soft"] + 0.2, attack=0.5, rate=0.4), gain * 0.55)
    signature(track, ev["end"], gain)


def score_paper(track, ep, gain):
    """E01 pilot B, The Paper Takeover, told backwards: a low drone under the finished road, notes played
    backwards as the camera runs back to the ticket, a music box a little out of tune on the head fake,
    a pulse that quickens as the road comes alive on day 7, then nothing at all until the bell."""
    first = {}
    for e in ep["events"]:
        first.setdefault(e["kind"], e)
    fake = next(b for b in ep["beats"] if b["tag"] == "FAKE")
    rw, jolt, freeze = first["rewind"], first["jolt"]["t"], ep["freeze"]
    # the end of the story, shown first: D with a minor second rubbing against it, breathing slowly
    track.add(0.0, pad([38, 50, 51], fake["start"] + 0.3, attack=0.5, rate=0.12), gain * 1.1)
    for k in range(4):  # a slow, heavy heartbeat under it
        track.add(0.2 + k * 0.62, mix(pluck(26, 0.8), 0.5 * pluck(38, 0.6)), gain * 0.55)
    # the rewind: four notes played backwards, swelling into the ticket
    for j, m in enumerate([74, 69, 65, 62]):
        track.add(rw["t"] + 0.15 + j * 0.62, celesta(m, 0.9)[::-1].copy(), gain * 0.32, pan=0.2 - j * 0.12)
    # the head fake: a music box, sweet and slightly wrong (two notes a fifth of a semitone sharp)
    tune = [79, 83, 86, 83.2, 79, 81, 83, 79.2]
    for j, m in enumerate(tune):
        track.add(fake["start"] + 0.12 + j * 0.27, celesta(m, 1.1), gain * 0.4, pan=0.25)
    # day 7: the jolt, then a pulse that speeds up until the sound drops
    track.add(jolt, mix(pluck(26, 1.2), pluck(38, 1.0)), gain * 1.2)
    t, gap = jolt + 0.5, 0.42
    while t < freeze - 0.05:
        track.add(t, mix(pluck(26, 0.45), 0.6 * pluck(38, 0.35)), gain * (0.7 + 0.3 * (t - jolt) / (freeze - jolt)))
        t += gap
        gap = max(0.14, gap * 0.86)
    swell = whoosh(freeze - jolt - 0.4)[::-1].copy()  # the air rising under it, cut off by the silence
    track.add(jolt + 0.4, swell, gain * 0.38)
    for j, p in enumerate([p for p in ep["panels"] if p["t"] >= 0]):  # each new panel a semitone higher
        track.add(p["t"], mix(pluck(50 + j, 0.5), 0.5 * pluck(62 + j, 0.4)), gain * (0.75 + 0.1 * j), pan=-0.1)
    track.add(first["marker"]["t"], pad([50, 57, 62, 66], first["end"]["t"] - first["marker"]["t"] + 0.2, attack=0.5, rate=0.4), gain * 0.55)
    signature(track, first["end"]["t"], gain)


def pour(sec, seed=5):
    """Coins pouring out of a tap: single coins at a rate that climbs, each a little higher or lower
    than the last, over a metallic hiss that thickens. Used by B, The Tap."""
    n = ns(sec)
    out = np.zeros(n)
    rng = np.random.default_rng(seed)
    base = coin()
    t = 0.0
    while t < sec - 0.05:
        k = rng.uniform(0.8, 1.25)  # pitch: read the same coin faster or slower
        c = np.interp(np.arange(0, len(base), k), np.arange(len(base)), base) * rng.uniform(0.2, 0.7)
        i = int(t * SR)
        m = min(len(c), n - i)
        out[i:i + m] += c[:m]
        t += rng.exponential(1 / (8 + 70 * (t / sec) ** 1.4))
    hiss = bandpass(noise(sec), 2500, 9000) * np.linspace(0.05, 1, n) ** 1.3
    return out + 0.2 * hiss


def score_tap(track, ep, gain):
    """E01 pilot B, The Tap: a low night drone, one soft chime for every day that passes, two light
    notes after the single coin (it seems fine), a pulse that quickens under the pour until the sound
    drops, then a morning chord and the signature."""
    first = {}
    for e in ep["events"]:
        first.setdefault(e["kind"], e)
    days = [e["t"] for e in ep["events"] if e["kind"] == "day"]
    fake = next(b for b in ep["beats"] if b["tag"] == "FAKE")
    coin_t, pour_e, cut = first["coin"]["t"], first["pour"], ep["silence"][0]
    track.add(0.0, pad([38, 45, 50], fake["start"] + 0.5, attack=0.6, rate=0.15), gain * 1.0)
    for j, t in enumerate(days):  # the days go by, a step higher each
        track.add(t, celesta([74, 76, 78, 79, 81, 83][j % 6], 0.9), gain * 0.3, pan=0.2)
        track.add(t, clicks((0,), (1900, 3100, 4600)), gain * 0.45, pan=-0.2)
    for j, m in enumerate([81, 86]):  # after the one coin: "that's fine"
        track.add(coin_t + 0.35 + j * 0.16, celesta(m, 1.0), gain * 0.3, pan=0.15)
    t, gap = pour_e["t"], 0.5
    while t < cut - 0.05:  # the pulse under the pour, quickening
        track.add(t, mix(pluck(26, 0.45), 0.6 * pluck(38, 0.35)), gain * (0.65 + 0.35 * (t - pour_e["t"]) / (cut - pour_e["t"])))
        t += gap
        gap = max(0.14, gap * 0.85)
    swell = whoosh(cut - pour_e["t"])[::-1].copy()
    track.add(pour_e["t"], swell, gain * 0.25)
    track.add(ep["silence"][1] + 0.05, pad([50, 57, 62, 66, 69], first["end"]["t"] - ep["silence"][1] + 0.3, attack=0.8, rate=0.3), gain * 0.6)
    signature(track, first["end"]["t"], gain)


SCORES = {"committee": score_committee, "receipt": score_receipt, "paper": score_paper, "tap": score_tap}


FOLEY = {
    "land": (lambda e: thud(0.8, 130), 0.55), "stamp": (lambda e: mix(thud(1.0, 90), 0.4 * wood()), 0.6),
    "stamp_big": (lambda e: mix(thud(1.3, 75), 0.8 * wood()), 0.8), "rustle": (lambda e: paper(0.4), 0.25),
    "flip": (lambda e: flip(), 0.35), "clasp": (lambda e: clicks(), 0.35), "lid": (lambda e: thud(0.5, 160), 0.4),
    "pop": (lambda e: mix(pop() * 0.8, 0.3 * wood()), 0.35), "peel": (lambda e: peel(e.get("dur", 0.8)), 0.45),
    "flutter": (lambda e: flutter(), 0.3), "scribble": (lambda e: scribble(e.get("dur", 0.8)), 0.3),
    "coin": (lambda e: coin(), 0.25), "tap": (lambda e: wood(0.5), 0.35), "scrape": (lambda e: scrape(e.get("dur", 0.7)), 0.4),
    "slide": (lambda e: slide(e.get("dur", 0.5)), 0.35), "cup": (lambda e: cup(), 0.3), "bell": (lambda e: desk_bell(), 0.55),
    "bell_soft": (lambda e: desk_bell(), 0.22), "marker": (lambda e: marker(e.get("dur", 0.5)), 0.4),
    "tick": (lambda e: scribble(0.09), 0.35), "jolt": (lambda e: mix(thud(0.9, 70), 0.5 * wood()), 0.6),
    "whoosh": (lambda e: whoosh(e.get("dur", 0.6)), 0.5), "flap": (lambda e: flap(), 0.45),
    "rise": (lambda e: mix(slide(0.22), 0.5 * paper(0.15, 2000, 8000)), 0.3),
    "rewind": (lambda e: whoosh(e.get("dur", 1.0))[::-1].copy(), 0.25), "ripple": (lambda e: flap(), 0.22),
    "pour": (lambda e: pour(e.get("dur", 4.0)), 0.12),
}


def room_ir(rt, seed):
    """A small wood panelled room: a few early reflections, then a tail whose top end dies first."""
    r = np.random.default_rng(seed)
    sec = rt * 1.5
    t = np.arange(ns(sec)) / SR
    lo = bandpass(r.standard_normal(len(t)), 90, 2600) * np.exp(-t * 6.91 / rt)
    hi = bandpass(r.standard_normal(len(t)), 2600, 12000) * np.exp(-t * 6.91 / (rt * 0.4))
    ir = (lo + 0.55 * hi) * np.minimum(1, t / 0.018)
    for d, a in [(0.009, 0.9), (0.014, -0.7), (0.021, 0.55), (0.029, -0.45), (0.041, 0.35)]:
        ir[ns(d)] += a * (1 if seed % 2 else -1) * 0.04
    return ir / np.sqrt(np.sum(ir * ir))


def reverb(track, wet, rt=0.85):
    """Adds the room to a bus in place: one IR per side, so the tail is wide."""
    if wet <= 0:
        return
    n = track.n
    for side, seed in (("l", 11), ("r", 12)):
        x = getattr(track, side)
        ir = room_ir(rt, seed)
        size = 1 << int(np.ceil(np.log2(n + len(ir))))
        y = np.fft.irfft(np.fft.rfft(x, size) * np.fft.rfft(ir, size), size)[:n]
        setattr(track, side, x + wet * y)


def voice(name):
    """A spoken take from voices/ (generated, cleaned and fitted by voice_clean.py; provenance in
    voices/VOICES.md). Mono, resampled to SR if it ever arrives at another rate, rumble cut."""
    w = wave.open(str(VOICE_DIR / name))
    x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(float).reshape(-1, w.getnchannels()).mean(1) / 32768
    if w.getframerate() != SR:
        x = np.interp(np.arange(0, len(x), w.getframerate() / SR), np.arange(len(x)), x)
    x = bandpass(x, 85, 15000, soft=0.05)
    # every line at the same speech loudness, not the same peak: a sigh or a soft word otherwise
    # leaves one character a few dB under the others (the Wallet was 5 dB down)
    fl = ns(0.02)
    rms = np.sqrt(np.array([np.mean(x[i:i + fl] ** 2) for i in range(0, len(x) - fl, fl)]))
    speech = rms[rms > rms.max() * 0.1]
    level = np.sqrt(np.mean(speech ** 2)) if len(speech) else 1.0
    return x * min(0.16 / level, 0.95 / (np.abs(x).max() + 1e-9))


def main(path, out):
    ep = json.load(open(path))
    dur = ep["duration"]
    vox, sfx, mus, nar = Track(dur), Track(dur), Track(dur), Track(dur)
    spoken = []  # (start, end) of every voice, for the ducking
    for line in ep.get("lines", []):
        pan = -0.15 if line["who"] == "trial" else 0.1
        if "voice" in line:  # a real voice, in the room with the characters
            v = voice(line["voice"])
            vox.add(line["start"], v, 1.0, pan=pan)
            spoken.append((line["start"], line["start"] + len(v) / SR))
        else:
            speak(vox, line, 0.4)
            spoken.append((line["start"], line["end"]))
    for m in ep.get("murmurs", []):
        if "voice" in m:
            v = voice(m["voice"])
            vox.add(m["t"], v, 0.8, pan=-0.15 if m["who"] == "trial" else 0.1)
            spoken.append((m["t"], m["t"] + len(v) / SR))
        else:
            murmur(vox, m, 0.45)
    for vo in ep.get("voiceovers", []):  # the narrator: outside the story, close to the ear
        v = voice(vo["voice"])
        nar.add(vo["t"], v, 1.0)
        spoken.append((vo["t"], vo["t"] + len(v) / SR))
    for p in ep.get("prints", []):  # the receipt printer runs for every block it prints
        sfx.add(p["t"], printer(p["dur"]), 0.3, pan=0.05)
    for e in ep["events"]:
        if e["kind"] in FOLEY:
            make, g = FOLEY[e["kind"]]
            sfx.add(e["t"], make(e), e.get("gain", g), pan=0.15 if e["kind"] in ("flip", "pop", "clasp") else 0)  # an event may set its own level
    SCORES[ep.get("score", "committee")](mus, ep, 0.28)
    # the music ducks under every voice (the foley a little), and the room freezes when the bell rings
    duck = np.ones(vox.n)
    for a, b in spoken:
        duck[max(0, int((a - 0.1) * SR)):int((b + 0.15) * SR)] = 0.3
    duck = np.convolve(duck, np.ones(2205) / 2205, mode="same")
    mus.l *= duck
    mus.r *= duck
    fduck = 1 - (1 - duck) * 0.64  # foley steps back too, less: a bell under a line still rings, it just does not cover it
    sfx.l *= fduck
    sfx.r *= fduck
    # one room for everything: the voices and the music sit in it, the foley stays close and dry
    reverb(vox, 0.22)
    reverb(mus, 0.26)
    reverb(sfx, 0.10)
    reverb(nar, 0.05)
    if "silence" in ep:  # the sound drops: every bus, reverb tails included, to nothing; only the room is left
        a, b = ns(ep["silence"][0]), ns(ep["silence"][1])
        gate = np.ones(vox.n)
        gate[a:b] = 0
        gate = np.convolve(gate, np.ones(441) / 441, mode="same")
        for bus in (vox, sfx, mus, nar):
            bus.l *= gate
            bus.r *= gate
    room = bandpass(noise(dur), 40, 400) * 0.006
    L = vox.l + sfx.l + mus.l + nar.l + room
    R = vox.r + sfx.r + mus.r + nar.r + room
    peak = max(np.max(np.abs(L)), np.max(np.abs(R)))
    st = np.stack([L, R], 1) / peak * 0.89
    st *= np.minimum(1, np.arange(len(st)) / ns(0.01))[:, None] * np.minimum(1, (len(st) - np.arange(len(st))) / ns(0.12))[:, None]
    with wave.open(out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((st * 32767).astype("<i2").tobytes())
    print(out, f"{dur:.1f} s", f"{len(ep.get('lines', []))} lines", f"{len(ep['events'])} events")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(2)
    main(sys.argv[1], sys.argv[2])
