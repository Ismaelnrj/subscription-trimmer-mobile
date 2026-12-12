# Videos made in code (three.js), not generated (2026-12-03)

A test, at the owner's "Do you think that we could create the videos without
Higgsfield using three.js and python?". What code can draw: the real app's
screens on a 3D phone, numbers that count, type that moves. What it cannot: the
couple, or any realistic person talking. Headless Chromium here renders WebGL
through SwiftShader, so a 16 s Short renders in about a minute, free.

```
npm i three@0.170.0 --prefix <scratch>           # outside the app: no lockfile change
# the screen: a 1170x2532 crop of a real still (tools/reels/howto/shoot-extras.js)
node tools/reels/motion/render.js tools/reels/motion/total.html <scratch>/node_modules/three <screen.png> <body.mp4>
# then a make-cut spec: {"type": "clip"} the body + {"type": "endcard"}
```

`total.html` is one scene, drawn by `window.render(t)` so every frame is exact.
The rows and prices are the demo account's, at the catalogue's checked DACH
prices; the payoff (€767.40 a year) is the figure the app prints on the screen
the phone shows. First render: the price rows wrapped and the payoff broke over
two lines; fixed with nowrap and smaller type, checked on a 7 frame sheet.

Post copy (check_copy clean), not posted: the owner says when.

YouTube title: What do 5 subscriptions cost you in a year?

What do 5 subscriptions cost you in a year? YouTube Premium, Disney+, Netflix Standard, Spotify Premium and Amazon Prime at their German prices: €63.95 a month, €767.40 a year.
Trimio is a subscription tracker for Android: it adds up what you pay in a year and reminds you before every renewal. No bank login. Free on Google Play, link on the channel page.
#subscriptions #savemoney #subscriptiontracker

5 subscriptions, one year: €767.40. YouTube Premium, Disney+, Netflix, Spotify and Amazon Prime at their German prices.
Trimio is a subscription tracker that adds up your year and reminds you before every renewal. No bank login. Free on Google Play, link in bio.
What is your yearly total? Tell us in the comments.
#subscriptions #savemoney #subscriptiontracker #moneytips #personalfinance

## Two cuts of one scene (2026-12-05)

The owner, on the first render: "Look more as an ad than a normal video". It
did: the phone from the first second and the brand end card. So the scene has
two cuts. Default, the AD CUT (kept private, for a paid placement). `v=native`,
the NORMAL POST: the question alone on the first frame, the count, the phone
only as the payoff, a plain last line instead of the end card, no make-cut
step. Render it with the query as the fifth argument:

```
node tools/reels/motion/render.js tools/reels/motion/total.html <three> <screen.png> <out.mp4> v=native
```

## Episode 2, "Your free trial ends in 3 days" (2026-12-06)

`trial.html`, from `total.html`'s phone and ground: a desk calendar flips 3, 2,
1 while the year counts to €179.88 (YouTube Premium's checked DACH price, 14.99
x 12), then the phone rises with the real dashboard's "Trial ending soon" card.
The screen is the top 1170x2532 of `shoot-extras.js`'s dashboard still.

```
node tools/reels/motion/render.js tools/reels/motion/trial.html <three> <dashboard crop.png> <out.mp4>
```

Episode 3, `price.html` (2026-12-06): "Netflix went up $2 this year", a price
tag flipping $17.99 to $19.99 (US Standard, 2026-03-26, Tom's Guide and CBS
News) while the year counts $24.00 more; the payoff is the real Insights card
of a USD account still tracking $17.99 ("may have gone up in price"). The
still comes from a demo account made by a script like `howto/demo-account.js`,
in USD:

```
node tools/reels/motion/render.js tools/reels/motion/price.html <three> <insights.png> <out.mp4>
```

## Episode 4, "Your 2026 in subscriptions" (2026-12-08)

`year.html`, a year in review card deck at the owner's "doesn't look like an
Ad": no phone, no app screen, no logo, no end card, Trimio named once on the
last card. Six cards on the story loop (60 charges, "Noticed a single one?",
"I only have 5.", the 5 x 12 grid counting to €767.40, "1 January. It starts
again.", the payoff). No three.js, so the renderer's three and still arguments
are placeholders. The first code made video with sound: `year-audio.py`
synthesises the bed (pad per card, a tick per month, a hit on "= 60"), so
nothing is licensed; its card times copy `year.html`'s T table.

```
node tools/reels/motion/render.js tools/reels/motion/year.html /nonexistent /nonexistent <body.mp4>
python3 tools/reels/motion/year-audio.py <bed.wav>
ffmpeg -i <bed.wav> -af loudnorm=I=-16:TP=-1.5:LRA=11 <bed-norm.wav>
ffmpeg -i <body.mp4> -i <bed-norm.wav> -c:v copy -c:a aac -b:a 160k -shortest -movflags +faststart <year.mp4>
```

## Episode 5, "I'll cancel it next month" (2026-12-08, for 2026-12-09)

`later.html`, the same family as episode 4 (code, music, no phone) with a
different look, sticky notes, so the two do not read as a template. Netflix
Standard at its checked German price, six renewals: €95.94. No past month is
named, since the price in those months was not checked. The price is on the
first frame, because the first frame is the feed's thumbnail. `later-audio.py`
is `year-audio.py`'s engine with this scene's timings.

```
node tools/reels/motion/render.js tools/reels/motion/later.html /nonexistent /nonexistent <body.mp4>
python3 tools/reels/motion/later-audio.py <bed.wav>
```
then the same loudnorm and mux as episode 4.

## Episode 6, "Free for 7 days. Card required." (2026-12-12)

`trap.html`, on the subscription trap (the search phrase, about 24,900 a
month and growing). The trap is a hierarchy trick: FREE is the biggest thing
on the page and the charge is the smallest, so the re-hook grows the smallest
line out of its own place into the biggest, in coral. Built on the owner's
design references of 2026-12-12 (one thing to look at first, remove what does
not belong, one type family, measured contrast, one brand system): the app's
CURRENT look, ground `#F3F5F6`, white cards, navy, no decorative shapes.
Episodes 4 and 5 still use the old cream `#F7F6F1`; new episodes do not.
The payoff quotes the app's trial reminder word for word (`trialTitle`,
`trialBody`: 9:00 the day before the trial end date) with Spotify Premium at
its checked German price, 12.99. The icon is `assets/icon.png`, passed as the
still, never redrawn. `trap-audio.py`: a key tick per typed digit, a thud as
the charge lands, a notification chime under the payoff.

```
node tools/reels/motion/render.js tools/reels/motion/trap.html /nonexistent assets/icon.png <body.mp4>
python3 tools/reels/motion/trap-audio.py <bed.wav>
```
then the same loudnorm and mux as episode 4. Checked before the owner saw it:
every visible text box inside x 72..918 and y 160..1536 at six moments (two
lines were too wide at first), contrast measured, frames looked at as one
small contact sheet, the re-hook frame read as text.

YouTube title: Subscription trap: why a free trial needs your card

Subscription trap: free for 7 days, card required. Why does a free trial need your card? Read the smallest line on the page: €12.99 every month until you cancel. The €12.99 is Spotify Premium's German price, checked September 2026.
Trimio is a subscription tracker for Android. Add a trial's end date and it reminds you the day before, so the charge never surprises you. No bank login. Free on Google Play, link on the channel page.
#subscriptiontrap #freetrial #subscriptions

Subscription trap: free for 7 days, card required.
The biggest word on the page is FREE. The smallest line is the charge.
Trimio is a subscription tracker for Android: add a trial's end date and it reminds you the day before it charges. No bank login. Free on Google Play.
When did your last free trial turn into a charge? Tell us in the comments.
#subscriptiontrap #freetrial #subscriptions #savemoney #subscriptiontracker

## Whose music it is (2026-12-09)

`year-audio.py` and `later-audio.py` write every sample from sine waves and
filtered noise, with no samples, loops or presets from anywhere else. The
tracks are original and Trimio's: no licence, no credit, nothing a platform's
content matching can claim. Keep it that way: a new bed is a new script in
this style, never an imported file.
