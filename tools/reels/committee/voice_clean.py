"""voice_clean.py <in.wav> <out.wav> [max_gap]: a generated voice take made usable (see voices/VOICES.md).
Finds the words (20 ms frames within 30 dB of the take's loudest frame), cuts the lead in and the
tail (and the click some takes end on), gates the noise bed between words, shortens any pause longer
than max_gap seconds to max_gap, fades 8 ms at every edge, writes 44.1 kHz mono 16 bit. Prints the
spoken length."""
import sys, wave, numpy as np
src, dst = sys.argv[1], sys.argv[2]
max_gap = float(sys.argv[3]) if len(sys.argv) > 3 else 0.35
w = wave.open(src); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').astype(float).reshape(-1, w.getnchannels()).mean(1) / 32768
fl = int(0.02 * sr); n = len(x) // fl
db = np.array([20 * np.log10(np.sqrt((x[i * fl:(i + 1) * fl] ** 2).mean()) + 1e-9) for i in range(n)])
on = db > db.max() - 30
# the last 60 ms of a take may hold a click: never count it as speech
on[max(0, n - 3):] = False
idx = np.where(on)[0]
# bridge tiny dropouts inside a word (under 60 ms)
runs, start = [], idx[0]
for a, b in zip(idx[:-1], idx[1:]):
    if b - a > 3: runs.append((start, a)); start = b
runs.append((start, idx[-1]))
runs = [r for r in runs if r[1] - r[0] >= 3]  # a word lasts at least 80 ms; shorter is a click or breath
pieces, fade = [], int(0.008 * sr)
for k, (a, b) in enumerate(runs):
    s, e = max(0, a * fl - int(0.03 * sr)), min(len(x), (b + 1) * fl + int(0.06 * sr))
    seg = x[s:e].copy(); r = np.ones(len(seg)); r[:fade] = np.linspace(0, 1, fade); r[-fade:] = np.linspace(1, 0, fade); seg *= r
    if k: # the pause before this word, capped
        gap = (a - runs[k - 1][1] - 1) * fl / sr
        pieces.append(np.zeros(int(min(gap, max_gap) * sr)))
    pieces.append(seg)
y = np.concatenate(pieces)
y = y / (np.abs(y).max() + 1e-9) * 0.89
with wave.open(dst, 'wb') as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr); o.writeframes((y * 32767).astype('<i2').tobytes())
print(f"{dst.split('/')[-1]:28s} {len(x)/sr:4.2f}s raw -> {len(y)/sr:4.2f}s clean, {len(runs)} word runs")
