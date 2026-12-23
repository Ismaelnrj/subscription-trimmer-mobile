"""The step sounds of the Mia videos, made from noise and sines: ours, no licence."""
import numpy as np

SR = 48000


def hit(kind, n=int(.45 * SR)):                           # noise and sines, so ours like the music
    tt = np.arange(n) / SR; rng = np.random.default_rng(7); nz = rng.standard_normal(n)
    hi = np.diff(nz, prepend=0)                           # bright noise; a running mean makes it dull
    lo = np.convolve(nz, np.ones(60) / 60, "same") * 6
    if kind == "clack": x = hi * np.exp(-tt * 260) + .7 * np.sin(2 * np.pi * 330 * tt) * np.exp(-tt * 45) + .5 * np.roll(hi * np.exp(-tt * 320), int(.028 * SR))
    if kind == "thud": x = 1.6 * np.sin(2 * np.pi * (70 + 60 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 11) + .35 * hi * np.exp(-tt * 200) + .4 * lo * np.exp(-tt * 40)
    if kind == "snip": x = .8 * hi * np.exp(-tt * 60) * (tt < .09) + 1.2 * np.roll(hi * np.exp(-tt * 230), int(.09 * SR)) + .35 * np.sin(2 * np.pi * 3100 * tt) * np.exp(-np.abs(tt - .09) * 70)
    if kind == "rip": x = (hi + .6 * lo) * np.exp(-((tt - .16) / .11) ** 2) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 85 * tt)))
    return x / np.abs(x).max()
