#!/usr/bin/env python3
"""The story loop, checked (2026-12-07): STAKES, QUESTION, FAKE, REHOOK, PAYOFF.

  python3 .claude/skills/trimio-social/scripts/story_loop.py script.txt

One beat per line, tagged "STAKES: ...". A beat may span several lines. Exit 1 on
any FAIL; the reasons are in references/story-loop.md.

Loops: mark a line "[open trap]" where a question starts and "[close trap]" where
it is answered. One optional NEXT line after the payoff opens the next video.
"""
import re
import sys

ORDER = ["STAKES", "QUESTION", "FAKE", "REHOOK", "PAYOFF"]
MARK = re.compile(r"\s*\[(open|close) ([\w-]+)\]")
HOLD, AIR = 0.4, 0.6  # seconds a word (make-cut's rule), and a beat of air between beats
TURN = re.compile(r"\b(but|actually|not|isn't|wasn't|didn't|doesn't|instead|except|turns out|never|nobody|no one)\b", re.I)
CONCRETE = re.compile(r"\d|[$€£]|\b(Netflix|Spotify|Disney|YouTube|Amazon|Prime|Xbox|Adobe|Audible|Google)\b")
DASH = re.compile(r"\s[-–—]\s|[–—]")


def parse(text):
    beats = []
    for n, raw in enumerate(text.splitlines(), 1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        m = re.match(r"([A-Z]+):\s*(.+)$", line)
        if not m or m.group(1) not in ORDER + ["NEXT"]:
            beats.append(("?", line, n))
        else:
            beats.append((m.group(1), m.group(2).strip(), n))
    return beats


def loops(beats, add):
    """A question is always open until the last payoff line (the owner, 2026-12-30)."""
    if not any(MARK.search(line) for _, line, _ in beats):
        return add("WARN", "LOOPS", "none marked: a new video needs [open name] and [close name]")
    last = max((i for i, (tag, _, _) in enumerate(beats) if tag == "PAYOFF"), default=len(beats) - 1)
    is_open, seen, bad = set(), set(), []
    for i, (tag, line, n) in enumerate(beats):
        for what, name in MARK.findall(line):
            if what == "close":
                if name not in is_open:
                    bad.append(f"line {n} closes {name}, which is not open")
                is_open.discard(name)
            elif tag != "NEXT":                       # NEXT stays open on purpose: the next video closes it
                is_open.add(name)
                seen.add(name)
        if i == 1 and not seen:
            bad.append("nothing is open after the first two lines")
        if 1 <= i < last and not is_open:
            bad.append(f"after line {n} no question is open, so there is no reason to stay")
    if is_open:
        bad.append("never closed: " + ", ".join(sorted(is_open)))
    if len(seen) < 2:
        bad.append("one loop is not enough: open the next one before you close the last")
    add("FAIL" if bad else "PASS", "LOOPS", "; ".join(bad) or f"{len(seen)} loops, one always open")


def check(text):
    beats = parse(text)
    out = []
    add = lambda level, name, msg: out.append((level, name, msg))
    loops([b for b in beats if b[0] != "?"], add)
    beats = [(tag, MARK.sub("", line), n) for tag, line, n in beats]
    for tag, line, n in beats:
        if tag == "?":
            add("FAIL", "TAGS", f"line {n} has no beat tag (STAKES, QUESTION, FAKE, REHOOK, PAYOFF): {line[:40]}")
    tags = [t for t, _, _ in beats if t != "?"]
    first = []
    for t in tags:
        if t not in first:
            first.append(t)
    missing = [t for t in ORDER if t not in first]
    order = ORDER + ["NEXT"]
    if missing:
        add("FAIL", "BEATS", "missing: " + ", ".join(missing))
    else:
        add("PASS", "BEATS", "all five present")
    present = [t for t in order if t in first]
    if first == present and all(tags[i] == tags[i + 1] or order.index(tags[i]) < order.index(tags[i + 1]) for i in range(len(tags) - 1)):
        add("PASS", "ORDER", " > ".join(first))
    else:
        add("FAIL", "ORDER", "beats out of order: " + " > ".join(tags))
    text_of = lambda t: " ".join(line for tag, line, _ in beats if tag == t)
    stakes = text_of("STAKES")
    if stakes:
        words = len(stakes.split())
        if words > 9:
            add("FAIL", "STAKES", f"{words} words; land it in nine or fewer")
        elif not CONCRETE.search(stakes):
            add("FAIL", "STAKES", "nothing concrete: name a price, a service or a number")
        else:
            add("PASS", "STAKES", f"{words} words, concrete")
    qs = [line for tag, line, _ in beats if tag == "QUESTION"]
    if qs:
        if all(q.rstrip().endswith("?") for q in qs):
            add("PASS", "QUESTION", "asked")
        else:
            add("FAIL", "QUESTION", "a QUESTION line does not end with ?")
    fake = text_of("FAKE")
    if fake:
        add("PASS" if TURN.search(fake) else "WARN", "FAKE", "turns" if TURN.search(fake) else "no turn word: does the expected answer really flip?")
    early = [tag for tag, line, _ in beats if tag not in ("PAYOFF", "NEXT", "?") and re.search(r"\btrimio\b", line, re.I)]
    if early:
        add("FAIL", "APP LAST", "Trimio is named before the payoff, in " + ", ".join(sorted(set(early))))
    else:
        add("PASS", "APP LAST", "Trimio only in the payoff")
    dashed = [n for _, line, n in beats if DASH.search(line)]
    add("FAIL" if dashed else "PASS", "DASH", f"dash as punctuation on line(s) {dashed}" if dashed else "none")
    words = sum(len(line.split()) for _, line, _ in beats)
    secs = round(words * HOLD + AIR * len(first), 1)
    add("PASS" if 10 <= secs <= 30 else "WARN", "LENGTH", f"about {secs} s of text at {HOLD} s a word")
    return out


def main(argv):
    if len(argv) != 1:
        print(__doc__)
        return 2
    with open(argv[0], encoding="utf-8") as f:
        results = check(f.read())
    for level, name, msg in results:
        print(f"  {level:<5} {name:<10} {msg}")
    failed = any(level == "FAIL" for level, _, _ in results)
    print("  VERDICT", "FIX" if failed else "READY")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
