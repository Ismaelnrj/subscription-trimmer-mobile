"""On screen words stay where Reels and Shorts draw nothing over them.

    python3 .claude/skills/trimio-social/scripts/safe_zone.py video.mp4 [more.mp4 ...] [--every 0.5]
    python3 .claude/skills/trimio-social/scripts/safe_zone.py --boxes boxes.json   (or - for stdin)

The clear area is where Instagram Reels and YouTube Shorts both leave a 9:16
picture uncovered, on a 1080x1920 frame: 288 to 1248 px down, 65 to 888 px
across. Above it sit the status bar and the header; below it the caption, the
handle, the audio line and an ad's button; right of it the like, comment and
share rail. The numbers are HyperFrames' (heygen-com/hyperframes at 8c6e27f,
packages/core/src/safeAreas.ts, Apache 2.0), checked there on 2026-10-13
against Meta's Reels ads guide and Google's Shorts ad specs, and intersected
here because every video goes to both. They are the AD guides, so they are
strict for an organic post: a line just under 1248 is covered on an ad and
usually readable on a post. Strict on purpose, since the bottom is where the
ask ("Comment TRIAL") tends to go and where a caption grows when expanded.

Samples a frame every 0.5 s, reads the words with tesseract and reports each
line of text that crosses an edge, once, with when it first shows. Exit 1 if
any does. Only words are read: decoration outside the area is fine.

--boxes takes the lines already measured, as JSON
{"width": 1080, "height": 1920, "lines": [{"text", "left", "top", "width",
"height", "t"?}]}, which is how the geometry is tested without tesseract.
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor

# Reels: 14% to 65% down, 6% to 94% across. Shorts: 288 to 1248 down,
# 48 to 888 across, on 1080x1920. Both at once:
TOP, BOTTOM, LEFT, RIGHT = 288 / 1920, 1248 / 1920, 0.06, 888 / 1080


def edges(line, width, height):
    out = []
    if line["left"] < LEFT * width:
        out.append("left")
    if line["top"] < TOP * height:
        out.append("top")
    if line["left"] + line["width"] > RIGHT * width:
        out.append("right")
    if line["top"] + line["height"] > BOTTOM * height:
        out.append("bottom")
    return out


def norm(text):
    return re.sub(r"[^0-9a-zäöüß€$]", "", text.lower())


def report(lines, width, height):
    """Each line that crosses an edge, once per distinct text."""
    seen, bad = set(), []
    for ln in lines:
        crossed = edges(ln, width, height)
        key = norm(ln["text"])
        if crossed and key and key not in seen:
            seen.add(key)
            bad.append((ln, crossed))
    return bad


def frame_lines(png, t):
    """Lines of words tesseract is sure of, as boxes in frame pixels."""
    tsv = subprocess.run(["tesseract", png, "-", "-l", "eng+deu", "--psm", "11", "tsv"],
                         capture_output=True, text=True,
                         env={**os.environ, "OMP_THREAD_LIMIT": "1"}).stdout.splitlines()[1:]
    groups = {}
    for row in tsv:
        f = row.split("\t")
        if len(f) < 12 or f[0] != "5":
            continue
        word, conf = f[11].strip(), float(f[10])
        if conf < 70 or len(re.sub(r"[^0-9A-Za-zÄÖÜäöüß€$]", "", word)) < 2:
            continue
        x, y, w, h = map(int, f[6:10])
        g = groups.setdefault(tuple(f[1:5]), {"words": [], "l": x, "t": y, "r": x + w, "b": y + h})
        g["words"].append(word)
        g["l"], g["t"] = min(g["l"], x), min(g["t"], y)
        g["r"], g["b"] = max(g["r"], x + w), max(g["b"], y + h)
    out = []
    for g in groups.values():
        text = " ".join(g["words"])
        # A lone short token is usually OCR reading a shape: a line needs
        # two words, or one real word of four letters or more.
        if len(g["words"]) < 2 and len(norm(text)) < 4:
            continue
        out.append({"text": text, "left": g["l"], "top": g["t"],
                    "width": g["r"] - g["l"], "height": g["b"] - g["t"], "t": t})
    return out


def video_lines(path, every):
    if not shutil.which("tesseract"):
        sys.exit("No tesseract: apt-get install -y tesseract-ocr tesseract-ocr-deu")
    probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                            "stream=width,height", "-of", "json", path], capture_output=True, text=True)
    s = json.loads(probe.stdout or "{}").get("streams", [{}])[0]
    width, height = int(s.get("width", 0)), int(s.get("height", 0))
    if not width or abs(width / height - 9 / 16) > 0.01:
        sys.exit(f"{path}: {width}x{height} is not 9:16; the zone describes vertical video only")
    lines = []
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps=1/{every}",
                        os.path.join(d, "f%05d.png")], check=True)
        # One thread per frame, frames side by side: tesseract's own threads
        # starve each other when several run at once.
        frames = [os.path.join(d, name) for name in sorted(os.listdir(d))]
        with ThreadPoolExecutor(os.cpu_count()) as pool:
            for found in pool.map(frame_lines, frames, [i * every for i in range(len(frames))]):
                lines += found
    return lines, width, height


def show(label, bad, width, height):
    if not bad:
        print(f"  PASS  {label}: every line of text inside the clear area")
        return 0
    print(f"  FAIL  {label}: {len(bad)} line(s) cross an edge "
          f"(clear area {round(LEFT * width)} to {round(RIGHT * width)} across, "
          f"{round(TOP * height)} to {round(BOTTOM * height)} down)")
    for ln, crossed in bad:
        when = f"{ln['t']:5.1f}s " if "t" in ln else ""
        box = f"x {ln['left']}..{ln['left'] + ln['width']}, y {ln['top']}..{ln['top'] + ln['height']}"
        print(f"        {when}{', '.join(crossed):<13} {box}  {ln['text'][:60]!r}")
    return 1


def main(args):
    every = 0.5
    if "--every" in args:
        i = args.index("--every")
        every = float(args[i + 1])
        del args[i:i + 2]
    if args[:1] == ["--boxes"] and len(args) == 2:
        data = json.load(sys.stdin if args[1] == "-" else open(args[1]))
        w, h = data["width"], data["height"]
        return show(args[1], report(data["lines"], w, h), w, h)
    if not args:
        print(__doc__.strip())
        return 2
    bad = 0
    for p in args:
        lines, w, h = video_lines(p, every)
        bad += show(p, report(lines, w, h), w, h)
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
