"""Every video Trimio posts has music or audio: the owner's rule, 2026-12-09.

    python3 .claude/skills/trimio-social/scripts/has_audio.py video.mp4 [more.mp4 ...]

Fails a file with no audio stream, a track that is near silence (mean under
-45 dB), or a track that stops well before the picture (under 90% of it).
Exit 1 if any file fails, so it can gate a review page or an upload.
"""
import json
import re
import subprocess
import sys


def check(path):
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,duration:format=duration",
         "-of", "json", path], capture_output=True, text=True)
    if probe.returncode != 0:
        return False, "ffprobe could not read it"
    info = json.loads(probe.stdout or "{}")
    streams = info.get("streams", [])
    audio = [s for s in streams if s.get("codec_type") == "audio"]
    if not audio:
        return False, "no audio stream: silent"
    total = float(info.get("format", {}).get("duration") or 0)
    adur = float(audio[0].get("duration") or total)
    if total and adur < 0.9 * total:
        return False, f"the track stops at {adur:.1f} s of {total:.1f} s"
    vol = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-map", "0:a:0", "-af", "volumedetect",
                          "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.search(r"mean_volume:\s*(-?[\d.]+) dB", vol)
    if not m:
        return False, "could not measure the track"
    mean = float(m.group(1))
    if mean < -45:
        return False, f"near silence (mean {mean:.1f} dB)"
    return True, f"audio for {adur:.1f} s of {total:.1f} s, mean {mean:.1f} dB"


def main(paths):
    if not paths:
        print(__doc__.strip())
        return 2
    bad = 0
    for p in paths:
        ok, why = check(p)
        bad += not ok
        print(f"  {'PASS' if ok else 'FAIL'}  {p}: {why}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
