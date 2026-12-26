# Instagram carousels from code (2026-12-06)

The owner: "can you actually create content for instagram, that doesn't look
bad, AI Slop, or similar?" A carousel is an HTML page of `.slide`s, each
1080x1350 (Instagram's 4:5), rendered to PNGs with Montserrat from the repo:

```
node tools/reels/carousel/render.js tools/reels/carousel/cancel-checklist.html <image dir> <out dir>
```

WHAT KEEPS IT FROM LOOKING LIKE SLOP: every claim is a fact the app already
holds (the cancel guides, checked against the services' help pages), each slide
names its source, the real app appears once as proof, no generated people, no
gradients, no emoji, no stock phrases (`detect.py` scores the caption), one ask.
Mint is a fill or a rule only; type that must read as mint is #1F7A62.

`cancel-checklist.html`: "Before you cancel subscriptions, check these 6
things", built to be saved. Caption (check_copy clean, caption.py READY with
"cancel subscriptions", detect.py 86.4 human):

Before you cancel subscriptions, check these 6 things. Each one comes from the services' own help pages.
Trimio has step by step cancel guides for over 30 services and reminds you before every renewal. No bank login. Free on Google Play.
Comment CANCEL and we'll send you the app.
#cancelsubscriptions #subscriptions #savemoney #moneytips #personalfinance

`find-subscriptions.html` (2026-12-06): "Found all your subscriptions? Check
these 6 places", nine slides, the same look. Google Play, PayPal and Amazon
paths from each service's help page; the proof on slide 8 is the real dashboard
total (`dashboard-total.png`, cropped below the greeting so the demo name never
shows). Render with `tools/reels/carousel` as the image dir. Ask: Comment LIST.

`january-check.html` (2026-12-26): "The 10 minute subscription check", eight
slides, the first of the Wednesday slot. Today's rules over the December look:
mint only as rules and number circles (no mint type), no arrow on the swipe cue,
no keyword comment ask, the handle @trimio.subscriptiontracker. The proof is the
real dashboard total in euros, `dashboard-total-card.png` (cut from
`dashboard-total.png` above its rounded foot, outlined on the navy slide). Render
with `tools/reels/carousel` as the image dir.
