"""Turns two real app screenshots into the app part of the couple's Christmas Short.

  python3 tools/reels/couple-xmas/app-shots.py <workdir>

<workdir> holds dash.png and guide.png from shoot.js (1170x2532, the real app).
Writes app1.mp4 (the dashboard down to the trial, then only the trial lit) and
app2.mp4 (the guide's four steps, lit one after the other). Nothing in a screen
is changed: each is a crop, and the parts not being read are dimmed. Behind it
is room.png, the last frame of the couple's clip, blurred and darkened. Both
carry a silent track, because make.py reads a sound from every clip.
"""
import pathlib, subprocess, sys

W = pathlib.Path(sys.argv[1]).resolve()
LEFT, WIDE = 86, 780          # inside the safe area, x 65 to 888


def page(shot, crop, top, lit=None):
    """crop and lit are (x0, y0, x1, y1) in the phone's own 390 wide points."""
    x0, y0, x1, y1 = crop
    s = WIDE / (x1 - x0)
    h = (y1 - y0) * s
    dim = ""
    if lit:
        a, b = (lit[0] - y0) * s, (lit[1] - y0) * s
        veil = "position:absolute;left:0;width:100%;background:rgba(243,245,246,.72)"
        dim = f'<div style="{veil};top:0;height:{a}px"></div><div style="{veil};top:{b}px;bottom:0"></div>'
    return f'<!DOCTYPE html><meta charset=utf-8><body style="margin:0;width:1080px;height:1920px;overflow:hidden;background:#142B3A">' \
           f'<img src="file://{W}/room.png" style="position:absolute;left:-40px;top:-71px;width:1160px;filter:blur(16px) brightness(.62)">' \
           f'<div style="position:absolute;left:{LEFT}px;top:{top}px;width:{WIDE}px;height:{h}px;overflow:hidden;border-radius:36px;' \
           f'background:#F3F5F6;box-shadow:0 24px 70px rgba(0,0,0,.35)"><img src="file://{W}/{shot}" style="position:absolute;width:{390 * s}px;' \
           f'left:{-x0 * s}px;top:{-y0 * s}px">{dim}</div>'


DASH, GUIDE = (0, 0, 390, 374), (16, 242, 374, 601)
shots = {"app1": [(page("dash.png", DASH, 486), 27), (page("dash.png", DASH, 486, (252, 374)), 48)],
         "app2": [(page("guide.png", GUIDE, 436, r), 29) for r in ((242, 303), (303, 381), (381, 459), (459, 601))]}
names = []
for k, v in shots.items():
    for i, (html, _) in enumerate(v):
        (W / f"{k}-{i}.html").write_text(html); names.append(f"{k}-{i}")
subprocess.run(["node", "-e", """
const {chromium}=require('playwright');const [dir,...n]=process.argv.slice(1);
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:2});
for(const k of n){await p.goto('file://'+dir+'/'+k+'.html');await p.evaluate(()=>{for(const i of document.images)if(!i.naturalWidth)throw new Error('no image')});
await p.screenshot({path:dir+'/'+k+'.png'});}await b.close();})();""", str(W), *names], check=True)
for k, v in shots.items():
    n = sum(f for _, f in v); inp, lab = [], ""
    for i, (_, f) in enumerate(v):
        inp += ["-framerate", "30", "-loop", "1", "-t", f"{f / 30:.4f}", "-i", str(W / f"{k}-{i}.png")]; lab += f"[{i}:v]"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-f", "lavfi", "-t", f"{n / 30:.4f}", "-i", "anullsrc=r=48000:cl=mono", "-filter_complex",
                    f"{lab}concat=n={len(v)}:v=1:a=0,zoompan=z='1+0.012*on/{n}':x='iw/2-iw/zoom/2':y='ih*0.44-ih*0.44/zoom':d=1:s=1080x1920:fps=30[v]",
                    "-map", "[v]", "-map", f"{len(v)}:a", "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-pix_fmt", "yuv420p", "-c:a", "aac",
                    str(W / f"{k}.mp4")], check=True)
    print(k, round(n / 30, 3), "s")
