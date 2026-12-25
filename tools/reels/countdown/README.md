# Countdown reels

A numbered countdown told inside one small illustrated world, with a comment
keyword in the caption. Taken from a format the owner sent on 2026-12-21 (a
cardinal.io reel counting down AI tools: 12.7K saves, 2,061 shares, 4,215
comments on "comment STACK"). What we take is the shape: the countdown, one
world with one metaphor, the keyword. Not their look, characters or train:
ours is Trimio's palette and our own world. The owner: do not park it, make it
now. Instagram only: YouTube is the anime chat's (owner, 2026-12-21).

## C01, "4 places your subscriptions hide"

Script `c01-script.txt` (`story_loop.py` READY, `beats.py` about 25 s spoken,
every beat under 4 s, loops on "hide"). Caption `c01-caption.txt`
(`caption.py` READY with "subscription tracker", `check_copy.py` clean). The
four places come from the checked carousel `DgnniGSFOEW`
(`tools/reels/carousel/find-subscriptions.html`): Google Play's path was read
from its help pages on 2026-12-06. The DM for LIST sends all six places and the
tagged Play link (`marketing-links.md`): a DM link is tappable, a caption is
not. DMs are the owner's.

THE WORLD: a miniature isometric town in soft clay, Trimio's navy `#142B3A`,
mint `#55C6A3` and deep mint `#1F7A62` on the warm ground `#F3F5F6`, gold coins
the only warm colour. Every place leaks coins into a drain: money leaving
quietly. No text, no logos, no screens and no people in any generated frame;
numbers and words are drawn in code, Montserrat, inside the safe zone.

| Shot | Lines | s | What the clip shows |
|---|---|---|---|
| S1 | stakes, question, fake | 8 | The whole town from above, slow orbit: a phone mast, a mailbox, a small shop kiosk with shelves of coloured blocks, a bank with a round vault door; a thin trickle of coins rolls from each into a drain |
| S2 | number 4 | 4 | Close on the mast: a paper bill unrolls from its foot and coins drip off its end |
| S3 | number 3 | 4 | The mailbox overflows; envelopes sealed with a coin slide out one by one |
| S4 | number 2 | 4 | The kiosk: coloured app blocks, each with a tiny coin tag, coins sliding off the shelf. No logo |
| S5 | rehook, number 1 | 6 | A long paper statement unrolls across twelve calendar tiles; the camera tracks along the year; under the last tile one big coin is revealed |
| card | payoff | 3 | Code: a real Trimio screenshot from `backend/site/`, then "Free on Google Play. Link in bio." |

MODEL: Muse Video 2.0 on Higgsfield (`muse_video_2_0`), the owner's "best and
cheapest" rule: 1 credit a second at 720p with native sound, 27 s of clips is
about 27 credits. One style still first (Nano Banana 3, 0.75) passed to every
clip as `image_references` (Muse takes references, not a start frame). Quote
each clip before it runs; at most one retake per shot; stop at 36 credits.
Read December's spend from the transaction log before the first clip (about
46 of 145 on 2026-12-15; the balance read 954.05 on 2026-12-18 and 2026-12-21).

VOICES: two narrators alternating, George and Lily
(`committee/voices/VOICES.md`), one vidIQ dialogue, 5 credits. MUSIC:
made in code, as the committee's `sound.py`. AI LABEL: on (generated footage
and voices).

CHECKS before the review page: `has_audio.py`, `safe_zone.py`, contrast of the
drawn text, the director's pass (gate 9). BUILD: `python3 tools/reels/countdown/make.py tools/reels/countdown/c01.json
<workdir>`, the workdir holding s1.mp4 to s5.mp4 and voice-tight.wav. C01 was
made 2026-12-21 for 26.75 Higgsfield credits and 5 vidIQ (history: COUNTDOWN
C01 IS MADE). READ at 7 days against the character
median (211 views, skip under 50%) and the comments: 10+ LIST comments means
the keyword works; under 3 means it does not.

## C02, "4 cancel mistakes that keep you paying"

Script `c02-script.txt`, spec `c02.json`, caption `c02-caption.txt` (CANCEL,
answered with the reply below). Made 2026-12-22 after the audit (history: THE
COUNTDOWN AUDIT, AS A RIVAL WOULD): the count starts at 3.5 s, the subscription
is a character (a mint clay creature that survives every mistake), the card is
a readable crop of the real cancel guide. 22.5 Higgsfield credits, 4 vidIQ.
STEPS, the same for any countdown: one style still, five Muse clips with it as
`image_references`, one vidIQ dialogue, then
`python3 tools/reels/countdown/tighten.py voice.mp3 <workdir> <line starts>`
for `voice-tight.wav` and the onsets, then `make.py`. `make.py` refuses a spec
whose number 4 starts after 4 s.

## C03, "4 free trial traps that charge you"

Script `c03-script.txt`, spec `c03.json`, caption `c03-caption.txt` (TRIAL,
answered with the reply below; search phrase "subscription trap", ~24,900 at
47). Made 2026-12-22 with the same creature as C02 (its still passed as the
reference for C03's), now a free trial springing out of a gift box: 4 the
yearly plan, 3 card required, 2 cancelling early, 1 forgetting the day. The
sources: Spotify's early cancel is in `lib/cancellation-guides.ts` ("A free
trial cancelled early ends at once"), the day before reminder is
`lib/notification-scheduler.ts` (trial end minus one day, 09:00), the rest is
the checked carousel `carousel/free-trial-checklist.html`. The card is a crop of
`store-assets/screenshots/en/01-dashboard.png` with its "Trials ending soon"
card. 22.5 Higgsfield credits, 4 vidIQ.

## C04, C05 and C06 (2026-12-22)

Made in one pass at the owner's "Do three more", the same creature (C03's still
as the reference for three new ones), 15 Muse Video 2.0 clips, three George and
Lily dialogues. 71.5 Higgsfield credits (three stills 1.5, clips 70) and 13
vidIQ. Each card is a crop of a real screenshot.

- C04 "4 ways to stop overpaying for subscriptions you keep" (`c04-*`, SAVE):
  go yearly, a lower tier, rotate, check your price. Hedged as the app's own
  tips are ("often cheaper", `locales/en.json` insights; "may have gone up",
  `marketPriceTitle`). The card shows the dashboard's Upcoming prices, not the
  price alert: no screenshot of the alert is stored. A real one would be
  better, from a demo account like `howto/demo-account.js`.
- C05 "4 subscriptions you might pay for twice without knowing" (`c05-*`,
  TWICE): YouTube Premium includes YouTube Music, Microsoft 365 Personal
  includes a terabyte of OneDrive, Prime Video is part of Amazon Prime, and two
  plans in one home. Said as "might": a bundle the service sells itself, never
  a claim about the viewer. Card: the Stats category list.
- C06 "4 signs you're paying for something you don't use" (`c06-*`, KEEP):
  judgement, no prices to go stale. Card: a tight crop of the Stats total so
  "$1,403.40 a year" reads at feed size and matches "in a year".

What this pass changed in the tools: `tighten.py` speeds up only the opening,
pitch kept, when a narrator would land number 4 after 3.9 s (1.18x for C04 and
C05; it refuses past 1.25x, because that sounds rushed: shorten the script
instead). `make.py` puts the card screenshot in a column under the headline,
so a three line headline (C05's first render hid its last word "out." behind
the screenshot) pushes it down, and balances the headline's lines.

## C07 (2026-12-25)

C07 "4 January subscriptions still charging you in December" (`c07-*`, no
keyword: the January strategy asks for the link in the bio), for Tuesday 12
January. The gym contract, the fitness app trial, the language app, and the
yearly plan as number 1, which charges all at once. Made at the owner's "make
episode 5 and C07 now": a new still in a party hat (C06's still as the
reference, nano_banana_3, job `871b25e7`), five Muse Video 2.0 clips (23
seconds), one George and Lily dialogue (4 vidIQ credits, job
`job_11f87fb5-a78c-4d6d-b2b0-b5c2ae16fb18`). 23.5 Higgsfield credits, the
balance 510.55 before and 487.05 after.

The narrators ran long (24.8 s once tightened), so the whole tight track is
sped up 1.04x on top of the opening's 1.11x, which brings every beat under 4 s
and the reel to 25.6 s. The card headline "Trimio reminds you before your
subscriptions renew." crossed the safe area's left edge by 2 px on two lines,
so it is set on three with `<br>` (the card line is not a subtitle, so only the
card changes), and the dashboard crop is cut to 395 px so the screenshot
clears the Trimio wordmark under it: the notification "Netflix Standard renews
in 3 days" and the month's total.

READ THE BALANCE BEFORE THE CLIP BATCH, not the figure from the last entry.
The anime chat spends from the same account in parallel: between C03 and this
pass it spent 121.5, and this batch took December from 386 to 456, past the
owner's cap of 400, because the plan used the 267 recorded after C03.

## The DMs, ready to paste (the audit, 2026-12-22)

A keyword in a caption is a promise, and before this there was nothing written
to keep it: every reply would have been typed by hand, and an install from it
would have reached Play with no tag. These are the replies, each with its own
tagged link from `marketing-links.md`, so Play Console counts which keyword
brought the install (`utm_medium=dm`, campaign `list` or `cancel`). DMs stay
the owner's to send. Each fact comes from the checked carousels
(`carousel/find-subscriptions.html`, `carousel/cancel-checklist.html`).

LIST (C01, and the find subscriptions carousel):

```
Here are all 6 places your subscriptions hide:
1. Your bank app, a full year back: search for amounts that repeat.
2. Google Play: your profile, then Payments and subscriptions, then Subscriptions.
3. PayPal: Settings, then Payments, then Automatic payments.
4. Amazon: Your Memberships and Subscriptions.
5. Your inbox: search for receipt, renewal and free trial.
6. Your phone bill: any line that is not your plan.
Trimio keeps them in one list and reminds you before every renewal. Free on Google Play:
https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dinstagram%26utm_medium%3Ddm%26utm_campaign%3Dlist
```

TRIAL (C03, and the free trial checklist reel):
```
Before a free trial starts, check these 5 things:
1. The day it charges: note the end date, not the start date. A 7 day trial started on the 24th charges on the 31st.
2. Monthly or yearly? A yearly plan charges the whole year at once when the trial ends.
3. Where you pay: started it through Google Play? Cancel it in Google Play, not in the app.
4. Deleting the app does not cancel it. Signing out does not either.
5. Cancelling early can end it at once: Spotify ends a free trial the moment you cancel it.
Trimio reminds you the day before a trial ends. Free on Google Play:
https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dinstagram%26utm_medium%3Ddm%26utm_campaign%3Dtrial
```

SAVE (C04):

```
5 ways to pay less for subscriptions you keep:
1. Go yearly where it is offered: a yearly plan is often cheaper a month. Only for the ones you are sure to keep.
2. A lower tier: a plan with ads, fewer screens or lower quality usually costs less.
3. Rotate: keep one streaming service at a time, and switch when you have watched what you wanted.
4. Share: a family or duo plan can cost less than two single plans, where the service allows it.
5. Check your price: prices go up, and the email is easy to miss. Compare what you pay with what you signed up for.
Trimio tells you when a price may have gone up, and reminds you before every renewal. Free on Google Play:
https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dinstagram%26utm_medium%3Ddm%26utm_campaign%3Dsave
```

TWICE (C05):

```
Subscriptions you might pay for twice, worth a check:
1. YouTube Premium includes YouTube Music Premium. Paying for both? One can go.
2. Microsoft 365 Personal and Family include OneDrive storage, 1 TB a person. A separate cloud storage plan may be a double.
3. Amazon Prime includes Prime Video. A separate Prime Video subscription may be a double.
4. Two people, two plans: a family or duo plan can cover both for less.
5. The same service paid twice: once through Google Play and once on the website. Check Google Play, then your card statement.
Trimio puts every subscription in one list, so a double stands out. Free on Google Play:
https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dinstagram%26utm_medium%3Ddm%26utm_campaign%3Dtwice
```

KEEP (C06):

```
Before you keep a subscription, ask these 5 questions:
1. When did I last open it?
2. Would I sign up again today, at today's price?
3. Am I keeping it just in case? You can usually sign up again later.
4. Did I sign up for one thing that has now ended?
5. What does it cost me in a year? Multiply the monthly price by 12.
Trimio shows what your subscriptions cost you in a year, with cancel guides for over 30 services. Free on Google Play:
https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dinstagram%26utm_medium%3Ddm%26utm_campaign%3Dkeep
```

CANCEL (C02, and the cancel checklist carousel):

```
Before you cancel, check these 6 things:
1. Deleting the app does not cancel. Cancel in your account.
2. Paid through Google Play? Cancel in the Play Store app: your profile, then Payments and subscriptions.
3. You usually keep access until the period ends.
4. Some free trials end the moment you cancel (Spotify's does). Set a reminder for the day before instead.
5. Keep the confirmation email. It is your proof.
6. They may offer a pause first. On YouTube, tap Continue to cancel.
Trimio has step by step cancel guides for over 30 services. Free on Google Play:
https://play.google.com/store/apps/details?id=com.trimio.app&referrer=utm_source%3Dinstagram%26utm_medium%3Ddm%26utm_campaign%3Dcancel
```
