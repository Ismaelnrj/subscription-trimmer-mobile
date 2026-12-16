#!/usr/bin/env python3
"""READ AN IMAGE WITHOUT LOOKING AT IT, 2026-11-29, the owner's request: read
screenshots "using the less amount of tokens, or even no token at all".

An image in the conversation costs about width x height / 750 tokens (a phone
screenshot, 1,500 or so), and one the owner attaches is paid for the moment it
arrives: nothing run afterwards makes it cheaper. This is for the images a
session makes or fetches itself, and for the Build Info text the app now
shares (help-support.tsx, Share). Text costs a tenth of the picture.

  python3 tools/read-image.py IMAGE
      The text in the image (Tesseract, English and German), and what reading
      it as text saved.
  python3 tools/read-image.py --build-info IMAGE|-
      The Build Info panel, from a screenshot or from the shared text on stdin
      (-): its fields, then the verdict against the update CLAUDE.md records:
      NEW, SAME, OLDER or EMBEDDED. Add --baseline for the master commit the
      publish carried (the last master push before its time; GitHub's API).
  python3 tools/read-image.py --look IMAGE [--crop L,T,R,B] [--width N]
      When eyes are really needed (layout, colour): a cropped, smaller copy
      beside the original and what looking at it will cost.

What it cannot do, measured on the app's own screens: the smallest grey
labels on the navy stage ("Monthly" above a price) are lost against the
rings; titles and figures on the stage, and everything on the ground, read.
Colour, spacing and layout are not text at all. For those, --look a crop.

Tesseract is a system package, not in the repo: `apt-get install -y
tesseract-ocr tesseract-ocr-deu`. The Build Info mode on text needs nothing.
"""
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UUID = r"[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}"
STAMP = r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z"


def stamp(text):
    """A publish time, with the one repair its fixed shape allows: OCR drops the
    T between the date and the time (the owner's 2026-12-10 screenshot), or
    reads the monospace T as 1, I, l or | (2026-12-16: "2026-12-16117:10:15").
    The date and the time keep their exact digit counts, so only the one
    character between them is ever repaired. Every digit must have been read;
    none is ever guessed."""
    m = re.search(r"(\d{4}-\d{2}-\d{2})[T1Il|]?(\d{2}:\d{2}:\d{2}(?:\.\d+)?)Z", text)
    return f"{m.group(1)}T{m.group(2)}Z" if m else None


def image_tokens(width, height):
    """What the image costs as a picture: scaled to fit 1568 px on its long
    edge and about 1.15 megapixels, then width x height / 750."""
    s = min(1.0, 1568 / max(width, height), math.sqrt(1_150_000 / (width * height)))
    return round(width * s * height * s / 750)


def prepared(path):
    """Grey, dark text on light (dark mode is inverted), full contrast."""
    from PIL import Image, ImageOps, ImageStat

    img = Image.open(path).convert("L")
    if ImageStat.Stat(img).mean[0] < 128:
        img = ImageOps.invert(img)
    return ImageOps.autocontrast(img)


def tesseract(img, *args):
    if not shutil.which("tesseract"):
        sys.exit("No tesseract: apt-get install -y tesseract-ocr tesseract-ocr-deu")
    with tempfile.NamedTemporaryFile(suffix=".png", delete=False) as f:
        img.save(f.name)
    try:
        return subprocess.run(["tesseract", f.name, "-", *args],
                              capture_output=True, text=True, check=True).stdout
    finally:
        os.unlink(f.name)


def tsv_lines(img):
    """(top, left, text, confidence) per line Tesseract found."""
    rows = tesseract(img, "-l", "eng+deu", "--psm", "4", "tsv").splitlines()[1:]
    lines = {}
    for row in rows:
        c = row.split("\t")
        if len(c) < 12 or not c[11].strip() or float(c[10]) < 0:
            continue
        key = (c[2], c[3], c[4])
        top, left = int(c[7]), int(c[6])
        line = lines.setdefault(key, {"top": top, "left": left, "words": [], "conf": []})
        line["top"], line["left"] = min(line["top"], top), min(line["left"], left)
        line["words"].append(c[11])
        line["conf"].append(float(c[10]))
    return [(v["top"], v["left"], " ".join(v["words"]), sum(v["conf"]) / len(v["conf"]))
            for v in lines.values()]


def ocr(path):
    """Two passes, dark on light and light on dark, merged in reading order.
    Every Trimio screen opens on the navy stage, so a light screenshot carries
    light text too, which one pass over the whole image misses."""
    from PIL import ImageOps

    img = prepared(path)
    found = tsv_lines(img) + tsv_lines(ImageOps.invert(img))
    seen, out = set(), []
    for top, left, text, conf in sorted(found):
        key = re.sub(r"\W", "", text).lower()
        if conf < 55 or len(key) < 2 or key in seen:
            continue
        seen.add(key)
        out.append(text)
    return "\n".join(out)


def reread_id(path):
    """The id line alone, read again with only the characters an id has. The
    first pass read a final f as T on the owner's 09:43 screenshot, and
    guessing letters back would turn a real SAME into a false NEW."""
    img = prepared(path)
    tsv = tesseract(img, "-l", "eng", "--psm", "4", "tsv")
    for row in tsv.splitlines()[1:]:
        cols = row.split("\t")
        if len(cols) < 12 or len(cols[11]) < 30 or cols[11].count("-") < 3:
            continue
        left, top, width, height = (int(v) for v in cols[6:10])
        box = img.crop((max(0, left - 8), max(0, top - 8), left + width + 8, top + height + 8))
        # Six reads, and only an id most of them agree on: one pass at twice
        # the size dropped a character, which a single read would have trusted.
        votes = {}
        for scale in (1, 3):
            sized = box.resize((box.width * scale, box.height * scale))
            for psm in ("7", "8", "13"):
                text = tesseract(sized, "-l", "eng", "--psm", psm,
                                 "-c", "tessedit_char_whitelist=0123456789abcdef-").strip()
                if re.fullmatch(UUID, text):
                    votes[text] = votes.get(text, 0) + 1
        if votes:
            best = max(votes, key=votes.get)
            if votes[best] >= 4:
                return best
    return None


def reread_stamp(path):
    """The publish time alone, read again from the line under its label. On the
    2026-12-10 screenshot the whole pass dropped that line; read by itself it
    came back right, in the same four of six agreement the id needs."""
    img = prepared(path)
    tsv = tesseract(img, "-l", "eng", "--psm", "4", "tsv")
    for row in tsv.splitlines()[1:]:
        cols = row.split("\t")
        if len(cols) < 12 or not cols[11].startswith("published"):
            continue
        top, height = int(cols[7]), int(cols[9])
        box = img.crop((0, top + height + 2, img.width, top + 3 * height + 12))
        votes = {}
        for scale in (1, 2):
            sized = box.resize((box.width * scale, box.height * scale))
            for psm in ("7", "8", "13"):
                when = stamp(tesseract(sized, "-l", "eng", "--psm", psm,
                                       "-c", "tessedit_char_whitelist=0123456789-T:.Z"))
                if when:
                    votes[when] = votes.get(when, 0) + 1
        if votes:
            best = max(votes, key=votes.get)
            if votes[best] >= 4:
                return best
    return None


def hexish(s):
    """OCR reads 0 as O and 1 as l or I inside an id; an id is hex."""
    return s.translate(str.maketrans("OoIl", "0011"))


def parse_build_info(text):
    flat = re.sub(r"\s+", " ", text)
    fields = {}
    # The id is the first id shaped token after the label, not the next
    # characters: a floating icon on the owner's screen put a stray "a" there.
    at = flat.find("Update ID:")
    if at >= 0:
        window = flat[at + 10:at + 90]
        m = re.search(UUID, hexish(window).lower())
        if m:
            fields["update_id"] = m.group(0)
        elif re.match(r"\s*none", window):
            fields["update_id"] = None
    at = flat.find("Update published:")
    if at >= 0:
        when = stamp(flat[at + 17:at + 60])
        if when:
            fields["published"] = when
    for key, label in [("app_version", "App version"), ("native_build", "Native build"),
                       ("channel", "Channel"), ("runtime", "Runtime version")]:
        m = re.search(label + r":\s*([\w.]+)", flat)
        if m:
            fields[key] = m.group(1)
    m = re.search(r"Embedded launch \(no OTA applied\):\s*(true|false)", flat)
    if m:
        fields["embedded"] = m.group(1) == "true"
    return fields


def recorded():
    """The update CLAUDE.md says phones run: its first id and time after PHONES."""
    text = open(os.path.join(ROOT, "CLAUDE.md"), encoding="utf8").read()
    at = text.find("PHONES run the update published")
    if at < 0:
        return None, None
    chunk = re.sub(r"\s+", " ", text[at:at + 400])
    uid = re.search(UUID, chunk)
    when = re.search(STAMP, chunk)
    return (uid.group(0) if uid else None), (when.group(0) if when else None)


def verdict(fields, rec_id, rec_time):
    if fields.get("embedded") or fields.get("update_id", "x") is None:
        return "EMBEDDED: the phone runs the bundle inside the build; close it fully and reopen"
    uid, when = fields.get("update_id"), fields.get("published")
    if not uid or not when:
        return "UNREAD: the Update ID or the time did not come through; look at the image"
    if uid == rec_id:
        return "SAME: the update CLAUDE.md already records; nothing new reached the phone"
    if rec_time and when <= rec_time:
        return f"OLDER: published {when}, not after the recorded {rec_time}"
    return f"NEW: {uid}, published {when}, later than the recorded {rec_time}"


def baseline(published):
    """The last master push whose Checks run started before the publish."""
    remote = subprocess.run(["git", "-C", ROOT, "remote", "get-url", "origin"],
                            capture_output=True, text=True).stdout.strip()
    m = re.search(r"github\.com[:/]([^/]+/[^/.]+)", remote)
    if not m:
        return "baseline: no GitHub remote"
    url = (f"https://api.github.com/repos/{m.group(1)}/actions/runs"
           "?branch=master&event=push&per_page=50")
    try:
        with urllib.request.urlopen(url, timeout=20) as r:
            runs = json.load(r)["workflow_runs"]
    except Exception as e:  # noqa: BLE001, a network refusal is an answer here
        return f"baseline: unavailable ({e.__class__.__name__})"
    before = [r for r in runs if r["name"] == "Checks" and r["created_at"] <= published]
    if not before:
        return "baseline: no master push before that time in the last 50"
    last = max(before, key=lambda r: r["created_at"])
    return f"baseline: {last['head_sha'][:8]}, on master from {last['created_at']}"


def look(path, crop, width):
    from PIL import Image

    img = Image.open(path)
    before = image_tokens(*img.size)
    if crop:
        img = img.crop(tuple(int(v) for v in crop.split(",")))
    if img.width > width:
        img = img.resize((width, round(img.height * width / img.width)))
    out = re.sub(r"\.\w+$", "", path) + ".small.png"
    img.convert("RGB").save(out)
    after = image_tokens(*img.size)
    print(f"{out}\n{img.width}x{img.height}, about {after} tokens to look at (the original: {before})")


def main(argv):
    if len(argv) >= 2 and argv[0] == "--build-info":
        src = argv[1]
        text = sys.stdin.read() if src == "-" else ocr(src)
        fields = parse_build_info(text)
        if src != "-" and "update_id" not in fields and "Update ID" in text:
            again = reread_id(src)
            if again:
                fields["update_id"] = again
        if src != "-" and "published" not in fields and "Update published" in text:
            again = reread_stamp(src)
            if again:
                fields["published"] = again
        for k, v in fields.items():
            print(f"{k}: {v}")
        rec_id, rec_time = recorded()
        print(verdict(fields, rec_id, rec_time))
        if "--baseline" in argv and fields.get("published"):
            print(baseline(fields["published"]))
        return 0
    if len(argv) >= 2 and argv[0] == "--look":
        crop = argv[argv.index("--crop") + 1] if "--crop" in argv else None
        width = int(argv[argv.index("--width") + 1]) if "--width" in argv else 400
        look(argv[1], crop, width)
        return 0
    if len(argv) == 1 and not argv[0].startswith("-"):
        from PIL import Image

        text = ocr(argv[0])
        print(text)
        w, h = Image.open(argv[0]).size
        print(f"\n[read as text: about {len(text) // 4} tokens; as an image: about {image_tokens(w, h)}]")
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
