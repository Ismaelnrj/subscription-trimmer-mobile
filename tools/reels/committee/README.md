# The Renewal Committee

A short comedy series about the money you forget you spend. Inside an ordinary
wallet, a committee of recurring payments meets every month to make sure nobody
gets cancelled. Every episode is one recognisable subscription habit, complete
on its own; Trimio is the quiet ally at the end, never the subject.

Built from the owner's creative playbook (2026-12-13, "Subscription Mafia").
What changed from it, and why, is at the bottom.

## Rules that hold for every episode

- Fictional subscriptions and fictional prices only. No real brand, logo or
  product on any character, prop or line. Prices read as illustrative.
- The owner decides what is worth keeping. Nobody is shamed for paying; the
  joke is forgetting, and the absurdity of renewal.
- The Reminder (the bell) warns. It never cancels anything.
- Every script passes `story_loop.py`; every video passes `has_audio.py` and
  `safe_zone.py` (all in `.claude/skills/trimio-social/scripts/`).
- Text stays inside 288 to 1248 px down and 65 to 888 px across, so overlays
  centre on x 500, not 540.
- No AI generated text or UI. Every word on screen is typeset in code.
- The closing card ends on the ask, "Free on Google Play. Link in bio.",
  shown with the Trimio lockup (`signature.js`, 2026-12-17).

## The cast (`cast.js`, `world.js`)

| Character | Look | Voice (an instrument, `sound.py`) | Device |
|---|---|---|---|
| The Trial | Ivory ticket, red double border, dog ear, red "7 DAYS" stamp, a red FREE label over its printed price | clarinet, high and quick, polite; voiced by Alice (British) | Peels FREE off: €19.99 PER MONTH was printed underneath all along. The fine print shows below the label the whole time |
| The Streamer | Slim burgundy cinema ticket, ADMIT ONE, SEASON 2, half lidded | cello, smooth glides; voiced by Daniel (British) | Always one more season. `makeStreamer({ profiles: true })` puts two profiles on its front (episode 6): YOU, asleep, and profile 2, awake with popcorn, "?" until the room names it |
| The Gym | Charcoal membership card, yellow stripe, stooped, eye bags, "LAST VISIT: MARCH" | tuba, low, sagging; voiced by Brian (American) | Has not seen the owner in months |
| The Wallet | Cognac leather coin purse, brass kiss lock (its knobs part on each syllable), stitched seam | bassoon, tired; voiced by Lily (British) | Chairs the meeting, knows what left the account. "Of course you did." |
| The Reminder | Brass desk bell on walnut, teal light ring, dusty, a cobweb | its own ring | The room freezes when it rings |
| The Annual | A gilt edged ivory card, "ANNUAL MEMBERSHIP", €89.99, "ONCE A YEAR · RENEWS 9 JAN" (`makeAnnual` in `cast.js`, built 2026-12-25 for episode 5) | Bill, `pqHfZKP75CvOlQylNhV4` | Minuted "Absent: see you next year" since episode 1; in episode 5 it walks in and nobody remembers it |
| The Cloud | Not built yet | | Episode 3 went to the Streamer instead (2026-12-18); still unbuilt |

Eyes are cut paper whites with ink pupils; the upper lid is the character's own
material, so a lid level and tilt make every expression. A speaker bobs on each
syllable: in stop motion that is how you know who talks.

## Look

A handcrafted miniature: walnut, ivory paper, aged brass, cognac leather, a
warm practical lamp, a cool teal rim, shallow depth of field, grain and a
vignette. Animated at 12 poses a second with a hair of "boil" per pose, the way
a hand moves a puppet. Series palette: ink `#171D1B`, walnut `#47342B`, paper
`#EEE3CF`, brass `#B99B62`, teal `#527D73`, burgundy `#803B42`. Trimio's own
colours appear only on the real icon at the end.

Type: EB Garamond (SIL OFL 1.1, `type/OFL-eb-garamond.txt`) for slips, the
ledger and the end card; Montserrat (the app's font) for subtitles.

## Sound

Every sound is synthesised in `sound.py`: no samples, nothing licensed, so it is
Trimio's to use anywhere. Instrument voices on each subtitle line (the words are
on screen, so a German cut only swaps the subtitles), paper and brass foley on
each event, a deadpan pizzicato score that holds its breath for the reveal and
stops dead when the bell rings, room tone under all of it.

Since 2026-12-14 each line is ONE legato phrase: the pitch glides from syllable
to syllable and the vowel morphs, where the first cut struck a note per
syllable and sounded more like beeps than talk. One small wood room (a
synthetic impulse response, about 0.85 s) sits under the voices and the
music; the foley stays close and dry. The episode JSON's `score` key picks the
score (`committee`, `paper`, `receipt`), and a `silence` window cuts every bus,
reverb tails included, to the room tone alone.

## Voices (since 2026-12-14)

The owner asked for the characters to talk, then for British voices. Each line is an ElevenLabs
voice made through vidIQ (A's lines as one acted dialogue, the narrator as one job), in `voices/`,
cleaned and fitted to its slot by `voice_clean.py`; provenance, job ids, the provider's accent
labels and the first, replaced cast are in `voices/VOICES.md`. A line in the episode JSON names its file
(`"voice"`), and its `beats` are the syllables read from that recording, which is what makes the
speaker bob in time. B's whisper (Lily), C's narrator (George) and the shared closing line are `voiceovers`: sound
only, no subtitle, because the supers and the card already carry the words. The instrument voices
remain in `sound.py` for any line without a file (a German cut, or a quick draft).

## The closing signature

`signature.js` (the card) and `signature()` in `sound.py` (two notes rising a
fifth on the headline, a D major chord on the lockup) are shared by every
episode and every experiment pilot, so endings never decide a comparison.
"Know before you pay.", a teal rule, the real Trimio icon and "Subscription
tracker for Android". Plain DOM, so the typographic pilot uses it too.

## Assets and where they came from

`assets/*.jpg` are seven material plates generated once on Higgsfield (GPT
Image 2.6, 2026-12-14, 8 credits): the room inside the wallet (2k, 9:16) and six
flat textures (walnut, ivory card, burgundy card, charcoal card, cognac leather,
ledger paper). No characters, no text. Prompts: `assets/PROMPTS.md`. Because
generated imagery is in the frame, post with the AI label on.

## Making an episode

1. Script through the story loop: `tools/reels/scripts/<date>-committee-eNNN.txt`.
2. Copy `e001-seven-days.json` (shots, lines with syllable counts, murmurs,
   labels, sound events) and `e001-seven-days.html` (one function per shot;
   `reset(t)` puts every prop where it is at time t, so any frame renders alone).
3. Look at moments before rendering the whole thing:
   `AT=4.5 node tools/reels/motion/render.js <scene.html> <three dir> assets/icon.png out.png`
4. Render, sound, mux:

```bash
JOBS=4 FPS=12 node tools/reels/motion/render.js tools/reels/committee/e001-seven-days.html <three dir> assets/icon.png picture.mp4
python3 tools/reels/committee/sound.py tools/reels/committee/e001-seven-days.json sound.wav
ffmpeg -i picture.mp4 -i sound.wav -c:v copy -c:a aac -b:a 192k -af loudnorm=I=-16:TP=-1.5:LRA=11 -shortest new.mp4 && mv new.mp4 e001.mp4   # a failed mux must not leave the old file for the checks
```

`JOBS=4` renders with four browsers side by side: 24 s in two to four minutes, where one
browser needed about 15 minutes. So a shot sets every eye value it changes back: `browL` is the one
`committeeIdle` does not reset. Encode the file to post at `-crf 23` (about 18 MB).

`<three dir>` is three@0.170.0 installed outside the app, as for the motion
scenes. The cover is the same scene with `?cover` (render.js's fifth argument).

## Episode 1, "Seven Days" (20 s)

Hook: "DAY 1" and the Trial's line on frame 0. The Trial moves in (suitcase,
slippers, a framed photo of itself), peels FREE to show €19.99 PER MONTH, the
minutes stamp RENEWED, the committee makes room, and the Streamer admits "We
all said seven days." The dusty bell rings by itself; everyone freezes; the end
card sits over the opening frame so the loop restarts the cycle.

## Episode 3, "One Show" (21.5 s, 2026-12-18)

Outlier pattern C, a yearly price and a verdict, chosen over a faceless list on
the account's own scoreboard. Hook: the Wallet to camera, "€155.88 a year. For
one show." under the slip "€12.99 a month, FICTIONAL EXAMPLE", on frame 0.
"Do we renew it?"; the Streamer: "They watch me every single night."; the Gym,
whose card already says LAST VISIT: MARCH: "Not since the finale in March.";
the Wallet sighs: "And it renews on Friday." The bell rings; the narrator says
the payoff ("Trimio reminds you before it renews.", "Then one show is your
call.") while the year goes into the minutes, stamped REMINDED, never
CANCELLED: the call is the owner's. No Trial, no luggage. The narrator's lines
are voiceovers with subtitles (`sub` in the JSON). The ledger shot is wider than
Day Six's so the amounts clear Instagram's buttons. safe_zone flags only print
on the props (ADMIT ONE, SEASON 2, LAST VISIT: MARCH, RENEWALS), which the
subtitles do not need. Instagram only.

## Experiment E01: pilots B and C live here too

The owner's Creative OS V2 compares three formats on one free trial: A is
episode 1 above, B is `e01-b-tap.html` ("The Tap": generated footage of a
kitchen tap that pours coins, shown frame by frame after
`e01-b-tap-frames.sh` unpacks it; the earlier `e01-b-paper.html` is retired)
and C
is `e01-c-receipt.html` (typography: a receipt that keeps printing). They live
in this folder because `render.js` serves a scene only from its own folder.
B renders at `FPS=24`, C at the default 30. The plan, the scores and the
decisions are in `tools/reels/experiments/E01-free-trial/`.

All three carry the generated texture plates in `assets/` (B the whole set, C
the walnut and paper), so all three post with the AI label on: the same
condition across the comparison.

## What changed from the playbook, and why

- **Title: The Renewal Committee, not The Subscription Mafia.** The playbook's
  own premortem names the brand risk, and "mafia" pulls towards borrowed mob
  tropes it also bans. The meeting is the comic engine; the title says so.
- **Voices are instruments, not text to speech.** Objects, a deadpan tone and
  subtitles carry the words; an instrument works in every language and costs
  nothing per episode. Spoken voices are a one variable test for later.
- **Wallet's line became the Streamer's "We all said seven days."** It turns
  the joke: every member of the committee was a free trial once. Stronger than
  a riff on a film line.
- **Built in code with generated materials, not generated video.** Consistency
  of characters and every printed price is guaranteed, timing is exact, and the
  next episode reuses the whole cast at no cost.
- **Folder: here, beside the other reel tools,** rather than a new
  `marketing/instagram/`, so one skill and one README cover every reel.

## The January series, episodes 4 to 7 (planned 2026-12-25)

Scripts in `tools/reels/scripts/2026-12-25-committee-e00{4,5,6,7}.txt`; why and
when in `tools/reels/INSTAGRAM-STRATEGY.md`. Each ends on the follow card:
`mountSignature({ ask: ['Episode N next Friday.', 'Follow so you see it.'] })`,
in place of the Play line, for these four only. Episode 5 builds the Annual
(the gilt edged card, from the ivory plate); 6 has a second profile on the
Streamer's front (made 2027-01-01); "One Sofa" (script e007, posted as episode 6 on 15
January) needs a second Streamer. "Profile Two" went out early, on 3 January and without a number, so its
card opens the next question with no day in it ("Soon: €311.76 for one sofa."). A card that says "next
Friday" ties the reel to its date: moving one means rendering it again. No new Higgsfield plate.
