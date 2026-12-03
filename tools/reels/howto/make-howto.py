#!/usr/bin/env python3
"""HOW TO CANCEL X, a Short and a long video from one recording (2026-12-03).

The owner asked for how-to videos after YouTube's numbers showed search, not
the Shorts feed, bringing the viewers who watch to the end ("how to cancel
youtube premium free trial" and friends). And for a way to make the next one
without spending a session on it. So: record once (record-howto.js), then one
command per video. Every step on screen is the app's own guide text, read from
lib/cancellation-guides.ts by the recorder, and tools/make-cut.py renders it
with the same copy, hold, contrast and caption band rules as every other cut.

  python3 tools/reels/howto/make-howto.py <recdir> <slug> <lang> short --name "Disney+"
  python3 tools/reels/howto/make-howto.py <recdir> <slug> <lang> long --name "YouTube Premium"

<recdir> holds <slug>-<lang>.json, the guide still and the flow frames from
record-howto.js; the long video also wants extras-<lang>.json from
shoot-extras.js and, for its "good to know" line, an entry in copy.json, which
is written by hand against the guide's note (the notes name Apple, which no
caption may, so a note is never copied straight onto the screen).
"""
import json
import math
import pathlib
import subprocess
import sys

HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parents[2]
MAKE_CUT = ROOT / "tools" / "make-cut.py"

TEXT = {
    "en": {
        "header": "How to cancel {name}",
        "hook": "Cancel {name} in {n} steps.",
        "flow": "Trimio has these steps for over 30 services.",
        "card": "Over 30 cancel guides, and a reminder before every renewal.",
        "cta": "Free on Google Play",
        "intro": "Here are the {n} steps, one at a time.",
        "steps": "{n} steps",
        "step": "Step {i} of {n}",
        "shortcut": "Or tap “Open cancellation page” in Trimio to go straight there.",
        "shortcut_k": "Shortcut",
        "known_k": "Good to know",
        "next_k": "Next time",
        "list_k": "Over 30 services",
        "list": "Every cancel guide is in Trimio: open a subscription, then “How to cancel”.",
        "cta_long": "Free on Google Play. Link in the description.",
    },
    "de": {
        "header": "{name} kündigen",
        "hook": "{name} kündigen in {n} Schritten.",
        "flow": "Trimio hat diese Schritte für über 30 Dienste.",
        "card": "Über 30 Kündigungsanleitungen und eine Erinnerung vor jeder Verlängerung.",
        "cta": "Kostenlos bei Google Play",
        "intro": "Hier sind die {n} Schritte, einer nach dem anderen.",
        "steps": "{n} Schritte",
        "step": "Schritt {i} von {n}",
        "shortcut": "Oder tippe in Trimio auf „Kündigungsseite öffnen“, dann bist du direkt dort.",
        "shortcut_k": "Abkürzung",
        "known_k": "Gut zu wissen",
        "next_k": "Beim nächsten Mal",
        "list_k": "Über 30 Dienste",
        "list": "Jede Anleitung steht in Trimio: Abo öffnen, dann „So kündigst du“.",
        "cta_long": "Kostenlos bei Google Play. Link in der Beschreibung.",
    },
}


def curly(text, lang):
    """The guide writes straight quotes; a caption sets them properly, and
    German opens low („…“), which the copy rules ask for."""
    out, open_ = [], True
    for ch in text:
        if ch == '"':
            out.append(("„" if lang == "de" else "“") if open_ else "“" if lang == "de" else "”")
            open_ = not open_
        else:
            out.append(ch)
    return "".join(out)


def hold(text, floor, extra):
    """make-cut's own rule (two fifths of a second a word) plus a margin,
    rounded up to a tenth, never under `floor`."""
    return max(floor, math.ceil((len(text.split()) * 0.4 + extra) * 10) / 10)


def ff(*args):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *map(str, args)], check=True)


def flow_clip(rec, slug, lang, work):
    """The tap flow as a 1080x1920 clip: the row, its actions, the tap on "How
    to cancel", cut there and held. Never the guide itself, whose note at the
    top names Apple (every verified guide but Amazon's carries one)."""
    out = work / f"{slug}-{lang}-flow.mp4"
    marks = json.loads((rec / f"{slug}-{lang}-flow.json").read_text("utf-8"))
    ff("-f", "concat", "-safe", "0", "-t", f"{marks['tapGuide'] + 0.12:.2f}",
       "-i", rec / f"{slug}-{lang}-frames" / "list.txt",
       "-vf", "scale=1080:1920,fps=30,tpad=stop_mode=clone:stop_duration=2.0,format=yuv420p",
       "-c:v", "libx264", "-crf", "17", out)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                "-of", "csv=p=0", str(out)], capture_output=True, text=True).stdout)
    return out, dur


def card_box(m):
    """The steps card: every step, without the note above it (which names Apple)."""
    steps = m["steps"]
    top = steps[0][1] - 96
    bottom = steps[-1][1] + steps[-1][3] + 70
    return [36, top, 1098, bottom - top]


def window(m, focus_y, tall=760):
    """The card, or a window of it `tall` source pixels high that follows the
    step being read: a long guide (German Netflix) would otherwise fill the
    frame and push its caption under the platform's buttons."""
    x, top, w, h = card_box(m)
    if h <= tall:
        return [x, top, w, h]
    y = min(max(top, focus_y - tall // 2), top + h - tall)
    return [x, y, w, tall]


def step_box(b):
    x, y, w, h = b
    return [60, y - 40, 1050, h + 80]


def short(m, rec, slug, lang, name, work):
    t = TEXT[lang]
    n = len(m["stepText"])
    header = t["header"].format(name=name)
    scenes = [{"type": "reframe", "src": m["still"], "crop": window(m, 0), "dur": 2.4,
               "tagline": header, "caption": t["hook"].format(name=name, n=n)}]
    for i, step in enumerate(m["stepText"], 1):
        cap = f"{i}. {curly(step, lang)}"
        sx, sy, sw, sh = m["steps"][i - 1]
        scenes.append({"type": "reframe", "src": m["still"], "crop": window(m, sy + sh // 2),
                       "highlight": step_box(m["steps"][i - 1]), "tagline": header,
                       "caption": cap, "dur": hold(cap, 3.0, 0.3),
                       "size": 40 if len(cap.split()) > 16 else 44})
    clip, cdur = flow_clip(rec, slug, lang, work)
    scenes.append({"type": "footage", "src": str(clip), "caption": t["flow"],
                   "dur": round(min(cdur, hold(t["flow"], 3.6, 0.2)), 2), "anchor": 0.33})
    scenes.append({"type": "endcard", "cta": t["cta"], "dur": 2.2})
    return {"name": f"howto-{slug}-{lang}-short", "format": "9:16", "lang": lang, "scenes": scenes}


def long(m, rec, slug, lang, name, work):
    t = TEXT[lang]
    n = len(m["stepText"])
    title = t["header"].format(name=name)
    copy = json.loads((HERE / "copy.json").read_text("utf-8")).get(slug, {}).get(lang, {})
    ex = json.loads((rec / f"extras-{lang}.json").read_text("utf-8"))
    card = card_box(m)
    side = lambda **k: {"type": "side", "src": m["still"], "title": title, **k}
    scenes = [side(crop=card, kicker=t["steps"].format(n=n), text=t["intro"].format(n=n), dur=4.0)]
    for i, step in enumerate(m["stepText"], 1):
        text = curly(step, lang)
        scenes.append(side(crop=card, highlight=step_box(m["steps"][i - 1]),
                           kicker=t["step"].format(i=i, n=n), text=text, dur=hold(text, 5.0, 1.6)))
    ox, oy, ow, oh = m["openBox"]
    last = m["steps"][-1]
    sc = [36, last[1] - 60, 1098, oy + oh + 90 - (last[1] - 60)]
    scenes.append(side(crop=sc, highlight=[60, oy - 40, 1050, oh + 80], kicker=t["shortcut_k"],
                       text=t["shortcut"], dur=hold(t["shortcut"], 4.5, 1.2)))
    if copy.get("known"):
        scenes.append(side(crop=card, kicker=t["known_k"], text=copy["known"],
                           dur=hold(copy["known"], 5.0, 1.4)))
    if copy.get("next"):
        d = ex["dashboard"]
        rx, ry, rw, rh = d["row"]
        scenes.append({"type": "side", "src": d["still"], "title": title, "kicker": t["next_k"],
                       "crop": [0, max(0, ry - 330), 1170, 760],
                       "highlight": [24, ry - 60, 1122, rh + 150], "text": copy["next"],
                       "dur": hold(copy["next"], 5.0, 1.4)})
    li = ex["list"]
    lx, ly, lw, lh = li["row"]
    scenes.append({"type": "side", "src": li["still"], "title": title, "kicker": t["list_k"],
                   "crop": [0, max(0, ly - 420), 1170, 900],
                   "highlight": [24, ly - 54, 1122, lh + 140], "text": t["list"],
                   "dur": hold(t["list"], 5.0, 1.0)})
    scenes.append({"type": "endcard", "cta": t["cta_long"], "dur": 4.0})
    return {"name": f"howto-{slug}-{lang}-long", "format": "16:9", "lang": lang, "scenes": scenes}


def main(argv):
    if len(argv) < 4 or "--name" not in argv:
        print(__doc__)
        return 2
    rec, slug, lang, kind = pathlib.Path(argv[0]), argv[1], argv[2], argv[3]
    name = argv[argv.index("--name") + 1]
    m = json.loads((rec / f"{slug}-{lang}.json").read_text("utf-8"))
    work = rec / "work"
    work.mkdir(exist_ok=True)
    spec = (short if kind == "short" else long)(m, rec, slug, lang, name, work)
    spec["workdir"] = str(work)
    spec["out"] = str(rec / "out" / f"{spec['name']}.mp4")
    path = work / f"{spec['name']}.json"
    path.write_text(json.dumps(spec, ensure_ascii=False, indent=1), "utf-8")
    r = subprocess.run([sys.executable, str(MAKE_CUT), str(path)], capture_output=True, text=True)
    print((r.stdout + r.stderr).strip()[-600:])
    return r.returncode


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
