"""THE RENEWAL COMMITTEE: every sound, made in code (nothing sampled, nothing licensed).

    python3 tools/reels/committee/sound.py tools/reels/committee/e001-seven-days.json out.wav

Reads the episode JSON (the same timings the picture uses) and writes a 44.1 kHz stereo WAV:
the committee's instrument voices on every subtitle line, foley on every event, the score,
and room tone. Mux it with ffmpeg and loudnorm; tools/reels/committee/README.md has the line.

THE VOICES ARE INSTRUMENTS, on purpose: the characters are objects, the dialogue is on screen,
and an instrument speaks every language, so a German cut only swaps the subtitles. Each line gets
one tone per syllable, shaped by vowel formants so it reads as speech without words.
"""
import json
import sys
import wave
import zlib

import numpy as np

SR = 44100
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


# ---------------- voices: instruments that talk ----------------
VOWELS = {"a": (730, 1090, 2440), "o": (570, 840, 2410), "e": (530, 1840, 2480), "u": (300, 870, 2240), "i": (300, 2200, 2900)}
VOICES = {  # base note, range in semitones, tilt (brightness), odd-harmonic bias, vibrato, breath
    "trial": dict(base=74, span=5, tilt=0.9, odd=0.8, vib=0.010, breath=0.05, glide=0.0),     # clarinet-ish, bright, quick
    "gym": dict(base=43, span=3, tilt=1.6, odd=0.0, vib=0.006, breath=0.12, glide=-0.6),      # tuba-ish, low, sagging
    "streamer": dict(base=57, span=4, tilt=1.1, odd=0.2, vib=0.016, breath=0.04, glide=0.25),  # cello-ish, smooth glides
    "wallet": dict(base=50, span=3, tilt=1.3, odd=0.5, vib=0.008, breath=0.10, glide=-0.3),   # bassoon-ish, tired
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


def speak(track, line, gain):
    v = VOICES[line["who"]]
    n = line["syllables"]
    dur = (line["end"] - line["start"]) / n
    rng = np.random.default_rng(zlib.crc32(line["text"].encode()))  # stable across runs, unlike hash()
    question = line["text"].rstrip().endswith("?")
    for i in range(n):
        at = line["start"] + i * dur
        last = i == n - 1
        step = rng.integers(-v["span"], v["span"] + 1)
        if last:
            step = v["span"] + 2 if question else -v["span"]
        m0 = v["base"] + step + (2 if i == 0 else 0)
        g = v["glide"] + (6 if (last and question) else (-3 if last else 0))
        f0 = (lambda m0, g, L: (lambda t: hz(m0) * 2 ** (g * t / L / 12)))(m0, g, dur * 0.92)
        vowel = "aoeui"[rng.integers(0, 5)] if not last else ("i" if question else "o")
        track.add(at, tone(v, f0, vowel, dur * (1.4 if last else 0.92)), gain * (1.1 if i == 0 else 1.0), pan=-0.15 if line["who"] == "trial" else 0.1)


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


def score(track, ep, gain):
    beat = 60 / 100
    stop = next(e["t"] for e in ep["events"] if e["kind"] == "bell")
    end = next(e["t"] for e in ep["events"] if e["kind"] == "end")
    walk = [38, 45, 41, 43, 38, 36, 33, 36]  # D dorian, deadpan
    t, i = 0.0, 0
    while t < stop - 0.05:
        thin = 13.4 <= t < 17.0  # under the admission: long notes only
        hold = 5.6 <= t < 8.7    # the peel and the ledger: the bass waits
        if not hold and (not thin or i % 2 == 0):
            track.add(t, pluck(walk[i % len(walk)], 0.9 if thin else 0.55), gain * (0.9 if i % 4 == 0 else 0.7), pan=-0.2)
        if not hold and not thin and 9.6 <= t and i % 2 == 1:
            track.add(t, brush(), gain * 0.25, pan=0.3)
        t += beat
        i += 1
    track.add(8.75, pluck(26, 1.2) + pluck(38, 1.2), gain * 1.1)  # RENEWED lands
    for j, m in enumerate([81, 86]):  # DAY 7
        track.add(4.3 + j * 0.18, celesta(m, 1.0), gain * 0.35, pan=0.25)
    for j, m in enumerate([74, 78, 81, 85, 86]):  # the end card resolves
        track.add(end + 0.1 + j * 0.16, celesta(m, 2.0), gain * 0.32, pan=0.2 - j * 0.1)
    track.add(end + 0.1, pluck(26, 1.8) + 0.6 * pluck(38, 1.8), gain * 0.9)


FOLEY = {
    "land": (lambda e: thud(0.8, 130), 0.55), "stamp": (lambda e: mix(thud(1.0, 90), 0.4 * wood()), 0.6),
    "stamp_big": (lambda e: mix(thud(1.3, 75), 0.8 * wood()), 0.8), "rustle": (lambda e: paper(0.4), 0.25),
    "flip": (lambda e: flip(), 0.35), "clasp": (lambda e: clicks(), 0.35), "lid": (lambda e: thud(0.5, 160), 0.4),
    "pop": (lambda e: mix(pop() * 0.8, 0.3 * wood()), 0.35), "peel": (lambda e: peel(e.get("dur", 0.8)), 0.45),
    "flutter": (lambda e: flutter(), 0.3), "scribble": (lambda e: scribble(e.get("dur", 0.8)), 0.3),
    "coin": (lambda e: coin(), 0.25), "tap": (lambda e: wood(0.5), 0.35), "scrape": (lambda e: scrape(e.get("dur", 0.7)), 0.4),
    "slide": (lambda e: slide(e.get("dur", 0.5)), 0.35), "cup": (lambda e: cup(), 0.3), "bell": (lambda e: desk_bell(), 0.55),
}


def main(path, out):
    ep = json.load(open(path))
    dur = ep["duration"]
    vox, sfx, mus = Track(dur), Track(dur), Track(dur)
    for line in ep["lines"]:
        speak(vox, line, 0.5)
    for m in ep.get("murmurs", []):
        murmur(vox, m, 0.45)
    for e in ep["events"]:
        if e["kind"] in FOLEY:
            make, g = FOLEY[e["kind"]]
            sfx.add(e["t"], make(e), g, pan=0.15 if e["kind"] in ("flip", "pop", "clasp") else 0)
    score(mus, ep, 0.28)
    # the music ducks under every voice, and the room freezes when the bell rings
    duck = np.ones(vox.n)
    for line in ep["lines"]:
        a, b = int((line["start"] - 0.1) * SR), int((line["end"] + 0.15) * SR)
        duck[max(0, a):b] = 0.45
    duck = np.convolve(duck, np.ones(2205) / 2205, mode="same")
    mus.l *= duck
    mus.r *= duck
    room = bandpass(noise(dur), 40, 400) * 0.006
    L = vox.l + sfx.l + mus.l + room
    R = vox.r + sfx.r + mus.r + room
    peak = max(np.max(np.abs(L)), np.max(np.abs(R)))
    st = np.stack([L, R], 1) / peak * 0.89
    with wave.open(out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((st * 32767).astype("<i2").tobytes())
    print(out, f"{dur:.1f} s", f"{len(ep['lines'])} lines", f"{len(ep['events'])} events")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(2)
    main(sys.argv[1], sys.argv[2])
