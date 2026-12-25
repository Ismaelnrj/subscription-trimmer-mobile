# Instagram reels from the real app

Three reels, each in English and German, 1080x1920, 8 to 11 seconds, silent:

| Reel | Beat 1 (the hook, first frame) | Beat 2 | Beat 3 |
|---|---|---|---|
| cancel | Netflix guide, steps 1 and 2 | steps 3 and 4 plus the button | "Over 30 guides. Free in Trimio." |
| trial | the dashboard's trial card, "4 days left" | the reminder settings | (none) |
| paste | a receipt pasted, the parser's "Detected" line | name, price and cycle filled | "No bank login. Read on your phone." |

Each ends on the brand end card. Made 2026-11-13. The Instagram baseline in
CLAUDE.md is why they lead with the app on screen: earlier reels opened on a
text card and lost 57 to 87% of viewers before the point arrived.

## The rule these exist under

Every pixel of app UI is the REAL app, rendered by react-native-web against the
real backend on a local PostgreSQL (the recipe is in docs/history.md, "A SANDBOX CAN
NOW INSTALL, TYPECHECK, RUN JEST AND SEE THE APP"). Generated video never
touches the UI: every model smears the text, and the screen is the product.
Android only: no iPhone frame, no App Store badge, and the crops stay clear of
the Netflix note that names Apple.

## Making them

1. Demo accounts: `tools/store-screenshots/demo-accounts.js <lang> <token file>`,
   then mark them verified in the local database
   (`update users set is_verified = true where id in (...)`), or the dashboard
   leads with the verify banner.
2. `node tools/reels/shoot.js <lang> <token file> build/reels/<lang>` for `de`
   and `en`. Six raw screens each at 390x844, 3x.
3. `python3 tools/reels/make-specs.py build/reels`, then
   `for f in build/reels/cuts/*.json; do python3 tools/make-cut.py $f; done`.
   The reels land in `build/reels/out/`. make-cut needs
   `pip install imageio-ffmpeg pillow`.
4. LOOK at frames before sending anything: extract one per beat with ffmpeg
   and put them on a sheet. make-cut checks the caption rules (dashes, Apple,
   German decimals, hold time, contrast, the 25 to 75% band) and cannot see a
   crop that cuts a word. The first render here clipped "select" off an
   English step and the field labels off the paste form.

## When a screen changes

The crops in `make-specs.py` are element positions read off the DOM
(`getBoundingClientRect`, CSS px, times 3) for the layout of 2026-11-13. A
redesign moves them. Measure again rather than nudging numbers by eye, and
re-check every caption against the code: each one is a claim.

## Posting

Captions for the post itself are drafted per reel in the session that made
them; run them through `check_copy.py` like any other copy. EVERY POST NEEDS
THE OWNER'S YES, per post (trimio-social, and docs/history.md, the vidIQ entry). Instagram's own music
library is only reachable from the app, so a reel published through vidIQ goes
out silent; adding a track in the Instagram app when posting is the owner's
call.

## The second method (2026-11-14): Higgsfield for the person, the real app full screen

The six reels above were rejected ("not good enough"): stills in a small box
on navy, a 4% push as the only motion. The pilot that replaced them:

1. **The person** is generated with Higgsfield (Seedance 2.5, 9:16, no audio),
   a 4 s draft first (12 credits), finalised at 1080p only once it passes (64).
   The phone's SCREEN is never in shot, and the prompt asks for "a plain matte
   black protective case, completely blank back, no logo". Without that the
   model drew an iPhone (Trimio is Android only), and then a real phone
   brand's logo; both drafts were thrown away. Keep a second shot consistent
   by passing the first as `video_references` in `omni_reference` mode.
   Finalising needs the same prompt sent again with `draft_job_id`.
2. **The app** is recorded with `record-guide.js`: real taps with a touch dot,
   Chrome's screencast at 1170x2079, encoded with
   `ffmpeg -f concat -safe 0 -i <frames>/list.txt -vf scale=1080:1920,fps=30`.
3. **The cut** is `tools/make-cut.py` with `footage` scenes (full frame,
   caption plate, `anchor` inside 0.25 to 0.75, clear of the face) and `clip`
   scenes for uncaptioned app footage. Two `clip` scenes from one recording
   make an invisible jump cut over a still stretch.

THE NETFLIX GUIDE IS NOT USED: it opens on a note naming Apple, and in English
the page is too short to scroll it out of view. The Amazon Prime guide carries
no such note (checked across the five verified guides: only Amazon).
Downloading Higgsfield output needs `d8j0ntlcm91z4.cloudfront.net` allowed in
the environment (added to the owner's Default, 2026-11-14) and the owner's yes.

## Dialogue scenes (2026-11-15): what the first test settled

The story reel ("We only pay for Netflix") needs two people talking. Two cheap
480p Seedance 2.5 drafts of the opening shot (15 and 18 credits, jobs
`fd090e01-8db6-45e6-a450-3fa5100e4298` and
`860b8934-1247-486d-acfd-885f0cf4ed2c`) settled four things:

1. **The woman carries over.** Passing the pilot's happy shot
   (`2bdcac58-...`) as `video_references` in `omni_reference` mode gives the
   same face, hair and sweater, so the reels read as one series.
2. **An `audio_references` clip does NOT fix the voice.** Fixed voices were
   made first (ElevenLabs v4 dialogue, 0.23 credits, job
   `548718f2-8903-4134-a592-dc7a3ddea1f4`) and passed in. Measured by median
   pitch: the made male voice sits at 182 Hz, the drafts' man at 130 and
   119 Hz, so the model invents its own. Separate shots can therefore give him
   a different voice each time. Answer: generate the whole conversation as ONE
   continuous take (up to 30 s) and cut the app shots in over it.
3. **The image model will not take a video job as a reference**
   (`gpt_image_2_6` with a video job id failed, not charged). A still of the
   woman needs uploading, and the sandbox refused the upload: the Default
   environment now allows `upload.higgsfield.ai` (owner approved 2026-11-15)
   but the session's safety check still blocked the PUT. So Higgsfield Intone,
   which lip syncs to supplied audio but needs character IMAGES, was not tried.
4. **Framing has to be stated.** "Upper half of the frame" gave cropped heads;
   "medium two shot, camera two metres back, both heads fully in frame" fixed
   him and pushed her to the edge. Ask for both centred.

Costs read off `get_cost`: Seedance 2.5 is 3 credits a second as a 480p
draft, 7 a second at 720p and 16 a second at 1080p, audio included. A full
18 s scene: 54 draft, 126 final at 720p, 288 at 1080p. Keep any TV out of
shot, or the model may draw a streaming service's logo on it.

### What "really weird" was, and the fix (2026-11-15, same day)

The owner judged the one 18 s take of the whole sofa scene (`669ce784-...`)
"nice but really weird", with the last line cut off. Read frame by frame:
a hidden jump cut at 9 s (the camera moved in and the phone appeared in her
hand), five seconds of her pouting (from the word "deadpan" in the prompt),
and a waved hand instead of counting fingers. All from cramming six beats
and nine lines into one generation.

5. **A previous take as `video_references` gets COPIED, not just its
   faces.** Passing that 18 s take back in to fix it (job
   `89069cf5-1a4d-4fdd-9fd6-1c336baa371c`, 30 credits, discarded) returned
   the same timing, the same pout, the same hands and the same audio, pitch
   for pitch, whatever the new prompt said. Reference only a clip whose
   ACTION differs (the pilot's happy shot works for her face), and describe
   anyone else in words.
6. **Split the scene, then extend.** Take one (`02365117-7e9c-4856-aceb-1e4d134dc076`,
   10 s, her face from the pilot, him in words) carries one beat; take two
   is `mode: "video_extension"`, `extension_mode: "forward"` on take one
   (`36464a27-c7f6-4582-ab6f-63405d963d98`, 11 s, 33 credits as a draft).
   The extension keeps the same people (while their faces stay in view, see
   20), room and voices (his 77 to 127 Hz,
   hers 186 to 222 Hz across both), and the seam measured 1.6/255. It returns
   only the NEW seconds, so the scene is take one then take two, concatenated.
7. **Direct the acting in plain words**: "understated, natural acting like a
   real couple at home, small believable reactions, no exaggerated
   expressions, no pouting", "locked-off static camera, the framing never
   changes, no zoom, no cuts", and at most about five short lines per 10 s.
   A prop the person will use goes in the opening frame ("her phone lies
   face down on the sofa beside her") so it does not appear from nowhere.

### The whole story reel (2026-11-15)

The approved dialogue (version 3) is take A `f6b34188-1b64-4218-b2da-70d6a6028b6a`
(10 s) and its forward extension, take B `2328bdcc-d934-469e-9c78-75e52f7284a5`
(11 s). `story/` builds the reel from them plus the real app:

```
node tools/reels/story/make-demo-account.js en /tmp/tokens      # local backend
node tools/reels/story/record-app.js /tmp/rec /tmp/tokens        # web preview
python3 tools/reels/story/assemble.py A.mp4 B.mp4 app.mp4 build/
python3 tools/brand-video.py build/story-captioned.mp4 --out build/story-en.mp4 --lang en --no-bug
```

A clean rerun of the committed script matched the reel sent for review
frame for frame and sample for sample (framemd5 of both).

8. **Finishing a draft costs more than the price table says.** `get_cost`
   with `draft_job_id` answered 16 credits a second at 720p AND at 1080p
   (take A 160, take B 176), not the 7 a second a fresh 720p generation
   costs. I quoted 147 to the owner from the table before checking; the
   real figure was 336. Ask `get_cost` with the `draft_job_id` before
   quoting a finish.
9. **`ip_detected` is the likeness filter.** A job that ends in that status
   was refused because a person looked too much like someone real (here a
   clean shaven man in a navy t-shirt). It is not charged. Describing a
   more ordinary, specific person (short brown beard, grey hoodie, round
   face) passed.
10. **Cut the app in where the hand goes to the phone, and come back on the
   reaction.** Take A ends as she lifts the phone; the insert is the app
   (form to list at 1.5x, the dashboard at real speed, held 1.3 s); the cut
   returns to take B at 2.2 s, mid lean, so "A year?" lands 0.9 s later.
   Cutting away hides any trim of take B, so its slow lean can be shortened.
11. **Never let the room go silent under an insert.** The sound under the app
   is take A's real tail, then room tone looped from a quiet stretch of take
   B (her phone taps included, which fits), then take B's real start, joined
   with 0.15 s crossfades. Digital silence there reads as a dropout.
12. **Captions under the speaker.** His on the left, hers ending at the 85%
   line, at 0.66 of the height (over the sweaters, clear of faces and of the
   platform's bottom strip), timed to the measured speech at no more than
   17.5 characters a second. make-cut's 0.4 s a word rule is for cards and
   cannot fit dialogue; a break chosen by sense ("And Disney. / The gym.
   Your Xbox.") beats a balanced wrap.
13. **Match the app to the scene.** The dashboard greets by the local hour,
   so the first recording said "Good afternoon" over an evening room.
   `record-app.js` sets a time zone where it is evening.
14. **Silent reactions get overacted.** "He opens his mouth to answer, then
   closes it" came out as a wide jaw drop and a half wink right before the
   end card, and the owner called it weird. Fixed for free by ending the
   scene on the frame before it (her knowing look, him staring ahead) and
   holding that frame 0.6 s, which also gives the last caption time to be
   read. When writing a take, end on a line or describe stillness ("says
   nothing, keeps looking ahead"), never a gesture of almost speaking.

### Part 2, "he cancels the gym" (2026-11-15)

The third reel continues the story reel's sofa scene for 78 credits of drafts,
against about 290 for the first one, because nothing had to be found again:

```
node tools/reels/story/record-cancel.js /tmp/rec /tmp/tokens en   # fresh tokens, Gym reset first
python3 tools/reels/story/assemble-part2.py ext1.mp4 ext2.mp4 app-cancel.mp4 build/
python3 tools/brand-video.py build/part2-captioned.mp4 --out build/part2-en.mp4 --lang en --no-bug
```

15. **Extend the last approved take instead of starting a new scene.** Both
    shots are `video_extension` forward: ext1 on take B, ext2 on ext1. Same
    room and voices at 3 credits a second as a 480p draft, with no
    reference hunting. A new reel in the same series is a new script, not a
    new cast. BUT THE FACE ONLY CARRIES OVER WHILE IT STAYS IN VIEW: see 20.
16. **"Surprised" comes out as a scowl, and "smile" as a look into the
    camera.** The first ext2 (`bc514b40-...`) had her frowning hard on "359
    euros?" and saying "Lisbon?" straight to camera. The retake asked for
    "eyebrows rise slightly in mild, quiet surprise", "no frowning, no
    scowling, no grimaces" and "Nobody ever looks at the camera"; the ending
    was fixed, the frown only softened.
17. **Hide a bad face with the sound running ahead of the picture.** The
    remaining frown sits on her one line, so the app's card stays on screen
    while "Done." and "359 euros?" play, and the picture returns to the sofa
    on "A year." Free, and the card is the thing worth looking at anyway.
18. **Check the words, not just the timing.** Whisper tiny.en runs offline
    through sherpa-onnx (`pip install sherpa-onnx`; the model is a GitHub
    release asset of k2-fsa/sherpa-onnx, `asr-models/sherpa-onnx-whisper-tiny.en`,
    reachable from a sandbox where Hugging Face is not). It caught a stray
    early "Done." in ext1 and a "Yeah." at the start of ext2, both cut. It
    misheard "A year?" as "Is that you?" once, so it confirms lines, it does
    not replace listening.
19. **The web preview cannot show Android's dialog.** "I cancelled it" is
    pressed from the recorded `window.__alerts`, so the footage goes from the
    Delete tap straight to the card, whose own text says "Gym marked as
    cancelled". Refresh tokens rotate on use: log in again before each
    recording run, or the second run lands on the sign in screen.
20. **A face that leaves the frame comes back as somebody else.** The owner
    caught it: Part 2's man is not Part 1's. Measured on frames, not argued:
    ext1 at 0.0 s is take B's man exactly; at 0.4 s he slumps forward and his
    head drops out of shot; at 0.9 to 1.4 s he comes back up with a longer,
    narrower face, a sparser beard and a different hairline, and ext2
    inherits him. The extension continues pixels, not a person, so once the
    face is gone it is redrawn. Direct it out ("he stays sitting upright,
    his face fully visible and facing the camera the whole time, he never
    leans forward or ducks his head"), and before cutting, put face crops of
    every new take beside the previous reel's on one sheet and look. Take A
    to take B kept him because his face never left the frame.
    THE REDO WORKED (2026-11-16, ext1 `b9ac2713-...`, ext2 `7e6a14bd-...`, 54
    credits): that direction plus his description from take A ("early
    thirties, short brown beard, slightly messy short brown hair, friendly
    round face, grey hoodie") kept him in every frame. When a new shot turns
    a face, compare it against the SAME pose in the earlier reel (take B
    turns to her at 1.5 s), not against a frontal frame: a three-quarter
    view reads narrower on anybody. Check words with Whisper base.en
    (`sherpa-onnx-whisper-base.en`, same GitHub release as tiny.en, 208 MB):
    tiny.en heard "Thank you" in a phone rustle and in a small laugh, base.en
    heard neither, and its whole-take transcripts matched the script exactly.

### Part 3, "the trial in the kitchen" (2026-11-17)

Same couple, a new place (their kitchen, the next morning), a new script: her
Trimio says his YouTube Premium trial ends tomorrow, he says cancel it, the
real app shows the trial card and the cancel steps, and "How did it know?" /
"I added it when you signed up." keeps the claim honest (Trimio knows what you
add, nothing more). 81.5 credits, of which 27 were wasted (see 22):

```
node tools/reels/story/record-trial.js /tmp/rec /tmp/tokens          # fresh tokens first
node tools/reels/story/stills-part3.js /tmp/stills /tmp/tokens       # fresh tokens again
python3 tools/reels/story/assemble-part3.py takeA.mp4 takeB.mp4 /tmp/rec/guide-* /tmp/stills build/
python3 tools/brand-video.py build/part3-captioned.mp4 --out build/part3-en.mp4 --lang en --no-bug
```

21. **A new place keeps the cast when the references are the series' own.**
    Start frame: `gpt_image_2_6` (0.5 credits) from uploaded Part 1 stills of
    both faces, described into the new room; checked side by side against
    Part 1 before any video. Take A (`60f6142d-...`, 10 s, 30 credits) is
    `seedance_2_5` `omni_reference` with that start image, the two face stills
    as `image_references`, and a clip of each of THEIR OWN Part 2 lines as
    `audio_references`. Measured with speaker embeddings (23): his lines sit
    at 0.74 to 0.84 against his reference, hers at 0.70 to 0.78 against hers
    (one near tie, see 23).
    Item 2's made ElevenLabs voices were a different voice to the one the
    model already gave him; a clip of the model's own earlier take is not.
    Take B (`811384b9-...`, 8 s, 24 credits) extends take A forward.
22. **Pitch cannot tell who spoke a short line.** An autocorrelation pitch
    check read his "What trial?" and "Cancel it." as a woman's voice (Part 2's
    "Done." reads 291 Hz the same way), so take A was redone (`A2`, 27
    credits) for nothing: the redo was worse and take A was right all along.
    Use 23 instead, and never spend credits on a pitch reading alone.
23. **Who speaks: speaker embeddings.** `who-speaks.py him.wav her.wav take.mp4
    s e [s e ...]` scores each span against a reference clip of each voice
    with WeSpeaker's ResNet34 (`wespeaker_en_voxceleb_resnet34.onnx`, a
    release asset of k2-fsa/sherpa-onnx under `speaker-recongition-models`,
    their spelling) through sherpa-onnx. Checked on Part 2's known lines
    first: all correct. `speech-segments.py take.mp4` splits on silence and
    transcribes each piece with Whisper base.en, so words and speakers are
    checked span by span. A margin under about 0.1 is a tie, not an answer:
    her "Doing it now." scored 0.76 against his 0.73 (and flipped to him on a
    tighter span), and only the mouths settled it, hers moving and his shut.
    So look at the faces on any close score.
24. **Uploading to Higgsfield from a sandbox works with the signed header.**
    `media_upload`, then `curl -X PUT -H "Content-Type: <type>" -H
    "If-None-Match: *" --data-binary @file "<url>"`, then `media_confirm`.
    The header is part of the signature; without it the PUT is refused. An
    audio slot is `audio/mpeg`, so convert a wav to mp3 first.
25. **Held app shots come from 3x screenshots, not the recording.** The web
    preview's screencast delivers 390 px wide frames whatever the scale
    factor, so only the taps stay a recording; `stills-part3.js` shoots the
    dashboard and the guide at 1170 px and `assemble-part3.py` pushes in on
    them slowly, drawn at 2x and reduced so the push never steps a pixel.
26. **What a post may not show is cut out, never painted over.** YouTube's
    guide opens with a note naming Apple and the page ends before it can
    scroll away. So the taps stop one frame before the guide appears and the
    steps are a crop of the still from below the note, placed left of
    centre so the step text ends before the strip the platform's buttons
    cover. The screen itself is unchanged.

### Part 4, "he adds his own" (2026-11-17)

Straight on from Part 3's last line ("Add them yourself."): he asks how, she
says paste the confirmation email, the real app's paste fills in the name,
the price and the cycle, "And no bank login.", "Okay, that was easy." ONE
take, 36 credits, against 81.5 for Part 3:

```
node tools/reels/story/record-paste.js /tmp/rec /tmp/tokens          # fresh tokens first
python3 tools/reels/story/assemble-part4.py take.mp4 /tmp/rec/paste-* /tmp/rec/filled.png build/
python3 tools/brand-video.py build/part4-captioned.mp4 --out build/part4-en.mp4 --lang en --no-bug
```

27. **The cheapest next part is one forward extension and no new frame.**
    Seedance 2.5 `video_extension`, `extension_mode: "forward"`, Part 3's
    take B (`811384b9-...`) as the one `video_references` entry, 12 s,
    `draft: true`: job `75c2b3bd-c64b-489c-9212-0741adc07236`. No start
    image, no face or voice references: the room, the faces and both voices
    carry over from the take it extends. Checked before cutting, as in 23:
    Whisper base.en heard every line as written, and speaker embeddings put
    his three lines at 0.76 to 0.87 against him; her two scored 0.71 and
    0.74 against her, ahead by 0.11 and 0.10, which is the tie line, so the
    mouths were read on a frame sheet. Faces matched Part 3; phones stayed
    blank black cases. The real app (free) carries 3.8 of the 12.4 s.
28. **The pasted email is demo text at a checked price, and nothing is
    saved.** `record-paste.js` pastes four lines naming Amazon Prime at the
    catalogue's verified DACH price (8.99, 2026-09-05), never a copy of a
    real email, and the take ends on the filled form, so the demo account
    is unchanged. The caption over the form sits at 0.30 of the height so
    the detected line, the name, the price and the cycle stay clear.

### Part 5, "Netflix went up" (2026-11-18)

The funny one, at the owner's word ("a bit comedy or funny as well. keep the
people engage!"). Straight on from Part 4's last line: "Netflix went up!" /
"Two euros." (over the real price card) / "It feels personal." (hand on
chest) / "So cancel it." / a frozen beat of mock horror / "I'll just update
the price." (the real tap, the total moves €50.96 to €52.96) / "Coward." ONE
take, 36 credits, the same recipe as item 27 extending Part 4's take
(`75c2b3bd-...`): job `a1bdc176-1677-4857-8b39-2484c00ea02f`.

```
node tools/reels/story/make-demo-account-part5.js /tmp/tokens-part5   # a FRESH account: the tap changes the row
REEL_TZ=Europe/Berlin node tools/reels/story/record-price.js /tmp/rec /tmp/tokens-part5
python3 tools/reels/story/assemble-part5.py take.mp4 /tmp/rec/price-* /tmp/rec/card.png build/
python3 tools/brand-video.py build/part5-captioned.mp4 --out build/part5-en.mp4 --lang en --no-bug
```

29. **Comedy that stays the same couple: direct the timing, cap the faces.**
    The prompt asked for "a light sitcom moment with good comic timing, but
    grounded and natural like a real couple teasing each other", kept every
    rule from item 27 (heads in frame, no grimaces, blank phones), and wrote
    the jokes as stage directions with times: a hand on his chest, a frozen
    beat of mock horror, her deadpan without looking up. One frame of a wide
    mouth gasp came back (1.5 s); it reads as the joke, not as overacting,
    but it is the line to watch, since the owner cut Part 1's jaw drop.
30. **Whisper base.en is too small for one-word lines; small.en settles it.**
    base.en heard "So careful it", "How should I take the price?" and
    "powered" for "So cancel it.", "I'll just update the price." and
    "Coward." small.en (k2-fsa/sherpa-onnx `asr-models`, 636 MB, unpacked at
    `/tmp/asr/small`), run per line with 0.15 s padding, heard all six as
    written. Speaker embeddings were clear on the last two lines and a tie
    on the first four, so the mouths were read on a 5 fps face sheet: his
    move on lines 1 and 3, hers on 2 and 4.
31. **The price card is the real feature, honestly staged.** The demo row is
    Netflix Standard at the character's own older 13.99; the card compares
    it with the checked DACH 15.99 (verified 2026-09-05) and says so with the
    date. The greeting must match the morning kitchen, so `REEL_TZ` picks a
    zone where it is morning when recording. The tap changes the row, so
    every run needs a fresh account.

### Part 6, "the gym paid for the coffee" (2026-11-18)

The same couple in a new place, at the owner's word ("number 6, in another
location same people"): the Lisbon trip Part 2 ended on. "The gym paid for this
trip." / she checks (the real Cancelled screen: €29.90 avoided, 1 charge so
far) / "€29.90 so far." / "So… the coffee." / "The coffee." / "To the gym." x2,
a toast. 33.5 credits: start frame `268123d1-57ab-4963-a673-2568752886d8` (0.5)
and ONE `omni_reference` take, 11 s, `9b6e7df8-e400-47c5-83d9-705d990f53aa`
(33), both made by item 21's recipe with the same five reference ids, no retake.

```
node tools/reels/story/make-demo-account-part6.js /tmp/tokens-part6     # then the two SQL lines in its header
node tools/reels/story/record-cancelled.js /tmp/rec /tmp/tokens-part6
python3 tools/reels/story/assemble-part6.py take.mp4 /tmp/rec/cancelled-*/ /tmp/rec/cancelled.png build/
python3 tools/brand-video.py build/part6-captioned.mp4 --out build/part6-en.mp4 --lang en --no-bug
```

32. **A "saved so far" figure is staged by moving the date, never the number.**
    The Cancelled screen counts a charge only once its billing date has
    passed, so a gym cancelled today shows nothing. The demo account cancels
    the Gym through the API, then backdates `cancelled_at` 33 days and the
    stored billing date to 30 days ago by SQL, which is the story's own
    timeline; the €29.90 and "1 charge so far" are then the server's
    `chargesAvoidedSince`, read back off `subscriptions.cancelled` before
    recording. A cancelled row is never advanced by the list, the alerts or
    the reminder job, so the stored date stays put. Settings shows the
    account's address, so the demo is renamed `mia@example.com`.
33. **Place the insert by the measured lines, not the scripted ones.** The
    prompt gave her a silent beat (2.5 to 4 s) to pick up the phone; the take
    spent it on the pickup and put her number at 4.10 to 4.65. Cutting to the
    app on his last syllable (1.93) and back on her "so far" (4.70) makes the
    number appear on screen and then be said over it, and returns on her
    deadpan for the end of the joke. Whisper small.en heard all six lines as
    written; who-speaks.py was clear on four and within 0.08 on her two short
    ones, whose mouths were read on a sheet (hers move, his are shut).
34. **Take a held still after the tap, not by opening the URL.** Opening
    `/cancelled` directly gives a screen with no back arrow (no history), so
    it would not match the recording that just navigated there.
    `record-cancelled.js` takes its 3x still at the end of the recording.

### Part 7, "still paying for Tinder?" (2026-11-23)

At the owner's word ("the best hook ever and be catchy as well. Also using less
tokens keeping the quality!"). Same terrace, straight on from Part 6's toast:
"You're still paying for Tinder?" / he freezes / "That's from before we met!" /
the real dashboard, Tinder "Due tomorrow" at the top of Upcoming / "It renews
tomorrow." / "I forgot it existed." / "Trimio didn't." The joke stays inside
what the app does: he added the row himself (Part 4 is him learning to), the
€14.99 is his own price, and the reminder is the day before. 27 credits, the
cheapest part yet: ONE Seedance 2.5 forward extension of Part 6's take, 9 s,
`47149e28-3c8b-4f50-8bf4-4307541680ef`, no start frame, no references, no
retake.

```
node tools/reels/story/make-demo-account-part7.js /tmp/tokens-part7     # then the SQL line in its header
node tools/reels/story/shoot-still.js http://127.0.0.1:8091/ "Upcoming" /tmp/rec/dash.png /tmp/tokens-part7 "Upcoming"
python3 tools/reels/story/assemble-part7.py take.mp4 /tmp/rec/dash.png build/
python3 tools/brand-video.py build/part7-captioned.mp4 --out build/part7-en.mp4 --lang en --no-bug
```

35. **The hook is the first thing heard, so trim the head.** A forward
    extension spends its first second settling (here she turns to him and
    her line starts at 0.95 s). `HEAD_S` cuts 0.8 s off picture and sound
    together before anything else, so the question starts at 0.15 s and
    every later time in the assembler is output time. Measure where the
    first word starts with the loudness trace before setting it: a cut
    inside the first syllable reads as a glitch.
36. **The cheapest part is an extension plus a still.** A forward extension
    needs no start frame and no reference uploads, because the take it
    continues already carries the faces, the voices and the place: 3
    credits a second and nothing else. A held still of the real app
    (`shoot-still.js`, any route, any wait text) costs no recording and
    carries the one fact the joke needs. Part 2 cost 132 credits with a
    redo and Part 3 81.5 with a wasted retake; Parts 4 to 7 cost 36, 36,
    33.5 and 27.
37. **A misheard line is read against the script, not rewritten.** Whisper
    small.en heard "It renews tomorrow" as "It's news tomorrow", which is
    the same sounds split differently, so the caption keeps the script. Two
    lines tied on the voice score again (her hook 0.58/0.57, "Trimio didn't."
    0.66/0.64) and were settled on a mouth sheet: hers move, his are shut.

### "The announcement" (2026-11-23)

A standalone reel built to be shared, from a vidIQ outlier search (couple money
skits that broke out this autumn): the couple back on Part 1's sofa, both facing
the camera like a serious announcement, and the news is trivial. "Some hard
news." / "We have something to tell you." / "After three years together…" /
"…we found out we pay for three streaming services." / the real dashboard /
"We watch one." / "So we've decided to take a break." / "From Disney+." / the
real cancel card, €131.88 a year you keep. 36.5 credits: start frame
`cad68708-7312-4a39-bffe-6eb31c5cf71a` (0.5) and ONE `omni_reference` take,
12 s draft, `7060d867-5b90-466d-b4fa-aa8fbfea288e` (36), item 21's recipe with
Part 6's reference ids, no retake.

```
node tools/reels/story/make-demo-account-announce.js /tmp/tokens-ann   # then the SQL line in its header
REEL_TZ=Asia/Bangkok node tools/reels/story/shoot-still.js http://127.0.0.1:8091/ "Upcoming" dash.png /tmp/tokens-ann
# card.png: REEL_ROW='Disney+' record-cancel.js finds the flow; the held still is a 3x screenshot of its end
python3 tools/reels/story/assemble-announce.py take-esr.mp4 dash.png card.png build/
python3 tools/brand-video.py build/announce-captioned.mp4 --out build/announce-en.mp4 --lang en --no-bug
```

38. **The preview needs a server that falls back to the app page.** A plain
    `python3 -m http.server` answers 404 for `/subscriptions`, and the
    recorder then waits 20 s for a label that never draws. Serve `dist-web`
    with a fallback to `index.html`; and the Alert patch must be in the
    bundle (grep it for `__alerts`), or nothing can press "I cancelled it".
39. **Direct address is the format, so the prompt allows it.** Every earlier
    take said "nobody ever looks at the camera"; this one asks for both to
    speak into it, slow and solemn, and the start frame already has them
    facing it. One take, no drift. "After three years together" tied on
    voice (0.60 and 0.60) and was hers on the mouth sheet.
40. **A held screen is raised clear of the caption, not the caption moved.**
    The caption band (25 to 75%) leaves no room below the dashboard's rows,
    so the still is lifted 12%; the gap it leaves at the bottom sits in the
    strip the platform covers anyway.
41. **Higgsfield: the highest quality, then the fewest credits and tokens**
    (the owner, 2026-12-14). Code makes everything it can (0 credits); Higgsfield
    makes only what code cannot. Stills on GPT Image 2.6 (1 credit), two
    variants, and every later still made from the chosen one so the framing
    holds. One clip per idea, opening on the approved still (`start_image`).
    Never ask a model for words: they are drawn in code. Quote before every
    clip. Prices on 2026-12-14 for 8 s vertical: Cinema Studio 3.0 104 at
    1080p, 40 at 720p; Seedance 2.5 128 at 1080p, 24 as a 480p draft; MAGI-2
    20 and Wan 3.0 24 at 1080p. The premium tier is for the one shot a video
    stands on, tried first on its cheap preview; the rest on MAGI-2 or Wan.
    Stay inside the month's allowance (120; 400 for December 2026 only, the
    owner's word on 2026-12-21, up from 145) and ask before passing it.
    BEST AND CHEAPEST, the owner 2026-12-21: "try to use the best and also the
    cheapest one, like muse video 2.0 or similar". Quotes that day, 8 s
    vertical at 720p: Muse Video 2.0 8 (native sound), Grok Imagine 1.5 Lite 8,
    Seedance 2.6 Flash 12, Wan 2.6 15 (10 s), MiniMax H3 16, MAGI-2 20,
    Seedance 2.6 56. So Muse Video 2.0 is the default clip model. It takes
    reference images, not a start frame: a still steers its look rather than
    fixing its first frame. A premium model only where Muse visibly falls short
    on the one shot a video stands on.

### Part 8, "her ex's Netflix" (2026-11-23)

Part 7 is the owner's favourite, so Part 8 is its formula with the roles
reversed, straight on from Part 7's last shot: "You're still paying for your
ex's Netflix?" / she freezes / "He said he'd cancel it!" / "Two years ago?" /
her real dashboard, Netflix due in 3 days / "How do I cancel it?" / "Four
steps." / the real Netflix guide. 30 credits: ONE forward extension of Part 7's
take, 10 s, `b97e6864-6c20-45c5-b32f-726c654e0215`, no retake.

```
node tools/reels/story/make-demo-account-part8.js /tmp/tokens-part8   # then the SQL line in its header
REEL_TZ=Europe/Istanbul node tools/reels/story/shoot-still.js http://127.0.0.1:8091/ "Upcoming" dash.png /tmp/tokens-part8
REEL_TZ=Europe/Istanbul node tools/reels/story/shoot-still.js "http://127.0.0.1:8091/cancel-guide?name=Netflix%20Standard" "Open cancellation page" guide.png /tmp/tokens-part8
python3 tools/reels/story/assemble-part8.py take-esr.mp4 dash.png guide.png build/
python3 tools/brand-video.py build/part8-captioned.mp4 --out build/part8-en.mp4 --lang en --no-bug
```

41. **A loud line can score as the other voice.** "He said he'd cancel it!"
    scored his (0.70 against 0.57) because she shouts it; the mouth sheet
    showed hers moving and his closed. A raised voice moves the embedding,
    so a lopsided score on a shouted line is read on the mouths too.
42. **The greeting follows the clock: pick the zone for the scene.** The
    dashboard says good morning, afternoon or evening by local time, so
    `REEL_TZ` is set to a zone where it is the scene's time of day now
    (Istanbul for an afternoon terrace at 12:00Z, Bangkok for an evening sofa).

### "The friend", one new friend at a time (2026-11-23)

The first reel of the ensemble the owner asked for ("create the one with the new
character!"). The customer's problem is the subject: people think they have
fewer subscriptions than they pay for. On the couple's sofa, a new friend in a
mustard armchair: "I don't have any subscriptions. I'm good with money." /
"Netflix?" "Yes." / "Spotify?" "Yes." / "The gym?" "Yes." / "Audible?" "That's
a book." / the couple look at each other / his real dashboard, "€825.96 a year
for 4 active subscriptions". Start frame `cb5e4539-b567-41dc-884e-a9e0e3bfce81`
(0.5, the series' face stills as references), ONE `omni_reference` take, 12 s
draft, `4a74f737-a3b7-42c9-aed8-fb89b89d24b0` (36), item 21's recipe, plus a
voice change on the take (`a2581123-a753-4f99-a927-e97340db0d3e`, preset
"Benji") used on the friend's lines only.

```
node tools/reels/story/make-demo-account-friend.js /tmp/tokens-friend   # then the SQL line in its header
REEL_TZ=Asia/Bangkok node tools/reels/story/shoot-still.js http://127.0.0.1:8091/ "Upcoming" dash.png /tmp/tokens-friend
# take-fx.mp4: the take with the friend's five spans replaced from the voice change (item 43)
python3 tools/reels/story/assemble-friend.py take-esr.mp4 dash.png build/
python3 tools/brand-video.py build/friend-captioned.mp4 --out build/friend-en.mp4 --lang en --no-bug
```

43. **A new character with no voice reference borrows one.** The prompt asked
    for the friend's "own voice, lighter, younger", but with two
    `audio_references` in the call the model gave him the bearded man's: his
    lines scored 0.79 against the bearded man's lines in the same take, the
    range of one speaker across two takes (his own lines sit at 0.74 to 0.88).
    Every line was still said by the right mouth. The fix that keeps the take:
    `voice_change` on the whole take, then splice only the friend's spans back
    (15 ms fades, gain matched per span, alignment measured at 0 lag). His
    opening line then scored 0.59 against the bearded man. A pitch lift
    (rubberband 1.06 and 1.10, formants kept) made no difference to the score
    and was dropped. Next time, give a new character a voice reference of his
    own in the first call.

### The January series, scripted 2026-11-26 (SUPERSEDED 2026-12-09, see "Rethought" below)

The owner's yes ("Yes, make the January posts") to a fresh start series: the
customer's problem in the week people look at their money. Three reels, the
couple, English. SCRIPTED ONLY: the Higgsfield balance was 0.59 credits on
2026-11-26 (the Plus plan granted 1,000 on 2026-11-14, so the next grant is
expected around 2026-12-14). Each is one `omni_reference` take of about 10 to
12 s at 480p draft (about 36 credits) plus a held still of the real app
(items 21, 36); about 110 credits for all three. Timed with `beats.py`.

1. **"The Christmas trial"**, sofa, Christmas tree lights behind, evening.
    HER: "That free trial for the Christmas movies."
    HIM: "Free. Seven days."
    HER: "When did you start it?"
    HIM: "Christmas Eve."
    HER: "Seven days ago."
   End on his stillness (item 14). App: the dashboard's "Trials ending soon"
   row, "… trial ends in 2 days". Plate: "Know before day eight."
   Title: "Subscription trap: the free trial you started at Christmas"
   (subscription trap ~24,900 / 47, free trial ~6,300 / 45, read 2026-11-26).
   Post: YouTube Wed 30 Dec, Instagram Thu 31 Dec (the day such a trial renews).
2. **"The yearly ones"**, kitchen table, morning, his phone's screen out of shot.
    HIM: "Amazon just took eighty nine euros."
    HER: "Prime. It's yearly."
    HIM: "Since when is it yearly?"
    HER: "Since you signed up. Every January."
    HIM: "What else is yearly?"
    HER: "Do you want the list?"
   App: the calendar in January with the yearly row and its reminder.
   CHECK FIRST: Prime's yearly DE price (89,90 €) against two sources on the
   day; the catalogue only carries the monthly 8.99 € (verified 2026-09-05).
   Title: "Forgotten subscriptions: the yearly one you forgot about"
   (forgotten subscriptions ~5,000 / 44). Post: YouTube Thu 7 Jan, Instagram 8 Jan.
3. **"The January check"**, direct address (item 39), both to camera.
    HER: "New year. We wrote down every subscription we pay for."
    HIM: "Took ten minutes."
    HER: "Eleven of them."
    HIM: "Nine hundred and forty euros a year."
    HER: "We kept six."
   App: the dashboard's "€… a year for 11 active subscriptions", the demo
   account built to about €940 so the line and the screen agree.
   Title: "Subscription audit: how to save money in January"
   (subscription audit ~4,500 / 29, how to save money ~250,000 / 39).
   Post: YouTube Mon 4 Jan (the fresh start Monday), Instagram Tue 5 Jan.

Captions, each READY on `caption.py` and clean on `check_copy.py`:

```
Subscription trap: a 7 day free trial started on Christmas Eve renews on New Year's Eve.

He thought it was free. It was, for seven days. Trimio reminds you before a trial ends, so the first charge is never a surprise.

Link in bio.

#subscriptiontrap #freetrial #savemoney #subscriptions #personalfinance
```
```
Forgotten subscriptions: the yearly ones charge once, so they are the easiest to forget.

Amazon Prime, cloud storage, antivirus. Trimio reminds you before any renewal, monthly or yearly.

Link in bio.

#forgottensubscriptions #savemoney #subscriptions #personalfinance #budgeting
```
```
Subscription audit: how to save money in January in ten minutes.

Write down every subscription you pay for and add up the year. They found eleven, worth about €940 a year, and kept six. Trimio does the adding for you.

Link in bio.

#subscriptionaudit #howtosavemoney #savemoney #budgeting #newyear
```

Searched and dropped: "free trial charged", "annual subscription renewal" and
"new year budget" all under vidIQ's <750 floor.

## How-to videos: one recording, a Short and a long video (2026-12-03)

Made because YouTube's search traffic, not the Shorts feed, brings the viewers
who watch to the end, and the searches are "how to cancel X". No generation
credits: the whole picture is the real app, and every step on screen is the
app's own guide text (`lib/cancellation-guides.ts`), read by the scripts, so a
video changes when the guide does and can never say more than the guide says.

THE CHEAP PATH, which is the point. Once the app runs locally, a new service is
two commands and about a minute, and the checks are text rather than pictures:

```
node tools/reels/howto/record-howto.js <dir> en "Disney+" <token file>      # still + steps measured + tap flow
python3 tools/reels/howto/make-howto.py <dir> disneyplus en short --name "Disney+"
python3 tools/reels/howto/make-howto.py <dir> youtube en long --name "YouTube Premium"   # also wants shoot-extras.js and copy.json
```

Setting the app up the first time (docs/history.md, "A SANDBOX CAN NOW
INSTALL"): a scratch `git archive` copy, `pnpm install --frozen-lockfile`,
`pnpm add react-native-web@0.20.0`, replace `ExpoSecureStore.web.js` by MOVING a
new file over it (it is a hard link into pnpm's store: writing it in place
changes every checkout), `CI=1 npx expo export --platform web --output-dir
dist-web`, serve it on :8091 with a fallback to index.html. The backend:
`npm ci` in a scratch copy, a local PostgreSQL with `ssl=on` (the pool always
asks for TLS when DATABASE_URL is set), `DATABASE_URL`, `JWT_SECRET`, `PORT=3000`.
Then `howto/demo-account.js en|de <token file>` and mark it verified.

WHAT EACH PIECE DOES
- `record-howto.js`: a 3x still of the guide on a 1500 px tall page with every
  step's box measured off the DOM, and the tap flow (scroll, the row's actions,
  the press on "How to cancel") as a screencast.
- `make-howto.py`: writes a `make-cut.py` spec and renders it. The Short is
  the steps card with the current step outlined and the rest veiled, the step
  as the caption, the tap flow, the end card. The long one is 16:9 `side`
  frames (new in make-cut): the screen left, the step large on the right.
- `copy.json`: the long video's lines beyond the steps, written by hand against
  each guide's note. `posts.md`: titles, descriptions, captions.

FOUR THINGS THE FIRST RENDERS GOT WRONG, each now handled in code
- EVERY VERIFIED GUIDE BUT AMAZON'S OPENS ON A NOTE NAMING APPLE. The Short
  crops to the steps card; the tap flow is CUT ON THE PRESS of "How to
  cancel", before the guide draws. The first cut ran 0.3 s later and showed
  the note. Check with the scan below, not by eye.
- The tap happened below the fold: the row is now scrolled into the upper
  third first, and the flow caption sits at 0.33 so it does not cover the
  actions being tapped.
- Long steps (German Netflix) pushed the caption under the platform's buttons;
  make-cut refused it. The Short shows a 760 px window that follows the step,
  and drops to 40 px type over 16 words.
- A whole card held 34 s; the hold is make-cut's own word rule plus 0.3 s.

CHECK AS TEXT, NOT AS PICTURES: one frame a second through
`tools/read-image.py`, grepped for apple, iphone, app store. A contact sheet
at 180 px wide per frame is enough for the layout, about 700 tokens for a
whole video, against about 1,500 for a single full frame.


### The January series, rethought 2026-12-09, and "Keep or cancel"

Rethought at the owner's ask ("rethink it and see if you remain saying the
same"). The three ideas stand; the 26 Nov scripts did not. Written before the
story loop rule, two FAILED `story_loop.py` (no concrete stakes, beats out of
order, a question without "?"), and none had music. Every script below is
READY on `story_loop.py`, every hook was scored with `hookscore.py` and picked
by judgement, every caption is READY on `caption.py` and clean on
`check_copy.py`.

THE RULES EACH ONE CARRIES (the posting skill's gate, written out once):
the customer's problem is the subject and Trimio is named only in the payoff;
the couple are generated (phone screens never in shot, plain black case, no
logo); the app is the REAL app, held as a still from the web preview with a
demo account built so the numbers on screen match the lines; on screen text
six words or fewer, out of the bottom 20% and right 15%; music under the
voices made in code like `motion/year-audio.py`, checked with `has_audio.py`;
standalone, no "Part" numbers (Parts 4 and 5 lost viewers to them);
Instagram's AI label ON, "Uso de IA" set by the owner on YouTube; YouTube
first, Instagram once public; the owner's yes naming the platform.

1. **"The Christmas trial"** (keyword "subscription trap" ~24,900 / 47).
   Sofa, tree lights, New Year's Eve evening.
   HIM, pleased: "Seven days free." HER: "And on day eight, it charges." /
   HER: "When did you start that free trial?" / HIM: "Relax, it's free for a
   whole week." / HER: "But you started it on Christmas Eve." / HER, beat:
   "And today is New Year's Eve." He freezes.
   App: the dashboard's "Trials ending soon" card. Plate: "Know before day 8."
   The service stays unnamed: trial lengths change, so none is claimed.
   Title: Subscription trap: the free trial you started on Christmas Eve. Post: YouTube Wed 30 Dec, Instagram Thu 31 Dec.
2. **"The January check"** (keyword "subscription audit" ~4,500 / 29).
   Kitchen table, morning, a handwritten list.
   HER: "We pay €940 a year. For what?" / HER: "Which ones do we actually
   use?" / HIM: "All of them, obviously." / HER, counting: "Actually, we use
   six." / HIM, reading on: "And the gym renews tomorrow."
   App: the dashboard's "€940.xx a year for 11 active subscriptions" with the
   gym due tomorrow; the demo account is tuned so the total reads €940.
   Plate: "Keep the six." Title: Subscription audit: how to save money in January. Post: YouTube Mon 4 Jan,
   Instagram Tue 5 Jan.
3. **"The yearly ones"** (keyword "forgotten subscriptions" ~5,000 / 44).
   Kitchen, morning coffee.
   HER: "You didn't order anything. Amazon took €89.90." / HIM: "Since when
   is Prime yearly? I'm sure I pay monthly." / HER: "Actually, you switched to
   yearly last January." / HER: "And it's not the only yearly one."
   App: the calendar in January with the yearly row and its reminder.
   GATE: Prime's yearly German price against two sources on the day; the
   catalogue holds only the monthly 8.99. Hook 80.8, the strongest of the five.
   Title: Forgotten subscriptions: the yearly charge you didn't order. Post: YouTube Thu 7 Jan, Instagram Fri 8 Jan.

THE NEW SERIES, "KEEP OR CANCEL": the couple argue about one service people
search how to cancel, at its checked German price, and end on the question.
The real cancel guide in Trimio is the payoff, the caption asks for a one
word comment (KEEP or CANCEL), and the YouTube title is the search phrase.
Why this shape: YouTube search is the only source that brought watchers with
intent (537 views at 81% watched, nearly all "how to cancel X", read
2026-12-03), and the couple are the only format that reached people. Only
services with a guide in `lib/cancellation-guides.ts` and a checked price;
guides whose note names Apple (Netflix, YouTube) are cropped to the steps.

4. **"Keep or cancel: Disney+"** (keyword "how to cancel disney plus" ~7,700 /
   43). Sofa, the TV off frame.
   HIM: "We pay for Disney+. Nobody watches it." / HER: "When did we last
   watch it?" / HIM: "Last week, the new series." / HER: "Actually, that was
   on Netflix." / Both to camera: "€131.88 a year." "Keep or cancel?"
   App: the Disney+ guide, four steps (10.99 x 12, checked 2026-09-05).
   Title: How to cancel Disney Plus: keep or cancel?.
5. **"Keep or cancel: Spotify"** (keyword not measured, vidIQ had no credits;
   the caption carries "cancel subscriptions" ~10,000 / 49).
   Two phones on the table, screens away from the camera.
   HER: "We pay for Spotify twice." / HIM: "Do we really need two?" / HER:
   "Obviously, we like different music." / HIM: "Actually, we play the same
   playlist." / Both: "€311.76 a year." "Keep or cancel?"
   App: the Spotify guide, three steps (12.99 x 2 x 12).
   Title: How to cancel Spotify Premium: do we really need two?.
Next in the series, same recipe: Amazon Prime monthly (8.99), YouTube
Premium (14.99, not the trial, Part 3 did that), Xbox Game Pass Ultimate
(20.99, checked 2026-09-16), each only with its guide and checked price.

Captions, READY and clean:

```
Subscription trap: a 7 day free trial started on Christmas Eve charges on New Year's Eve.
It was free, for seven days. Trimio reminds you the day before a free trial ends, so day 8 is never a surprise. No bank login.
Which free trial got you? Tell us in the comments.
#subscriptiontrap #freetrial #savemoney #subscriptions #personalfinance
```
```
Subscription audit: we pay €940 a year for 11 subscriptions. We use 6.
How to save money in January: write down every subscription, add up the year, keep what you use. Trimio adds up the year and reminds you before each renewal. No bank login.
How many did you count? Comment your number.
#subscriptionaudit #savemoney #subscriptions #personalfinance #budgeting
```
```
Forgotten subscriptions: you didn't order anything, and Amazon took €89.90.
Yearly plans charge once a year, so they are the easiest ones to forget. Trimio reminds you before every renewal, monthly or yearly. No bank login.
Which yearly one did you forget? Tell us in the comments.
#forgottensubscriptions #amazonprime #savemoney #subscriptions #personalfinance
```
```
How to cancel Disney Plus, or keep it? We pay €131.88 a year and nobody watches.
Trimio shows how to cancel Disney+ in four steps, and guides for over 30 other services. No bank login.
Keep or cancel? Comment KEEP or CANCEL.
#disneyplus #cancelsubscriptions #subscriptions #savemoney #subscriptiontracker
```
```
Cancel subscriptions you pay twice: two Spotify Premium accounts, €311.76 a year, one playlist.
Trimio shows how to cancel Spotify Premium in three steps, and guides for over 30 other services. No bank login.
Keep or cancel? Comment KEEP or CANCEL.
#spotify #cancelsubscriptions #subscriptions #savemoney #subscriptiontracker
```

COST AND ORDER. One take of 12 to 15 s each (36 to 45 credits) plus 0.5 for a
new start picture: about 200 to 230 for all five, inside the 400 to spend
before anything is measured. Keep or cancel first (Disney+, then Spotify, the
week the credits land), so the new series has data before the holidays; the
January three on their dates. Stop rule: by 31 Jan, 0 Play installs tagged
youtube or instagram after these five and the next three means the couple
stop and Plus pauses.

## December plan: Claude runs Instagram until 31 December (2026-12-12)

The owner, 2026-12-12: "take semi full control of my trimio Instagram for the
rest of the month", then "Yes" to this plan. HOW IT RUNS: each week Claude
makes the batch and puts it on the review page with platform and time per post;
the owner's "yes, schedule week N" is the consent for exactly those scheduled
posts (CLAUDE.md's scheduling rule, per batch); Claude schedules them in vidIQ,
on both platforms at 18:00 Berlin, in any order (the owner lifted the YouTube
first rule on 2026-12-12). A video post, carousels included (they go out as
reels of their slides, `tools/reels/carousel/to-reel.py`, because an image post
cannot carry sound through the API), always goes to both. The owner keeps comments and DMs (no Instagram DM tool here),
Higgsfield spend above 120 credits, and the cleanup of old posts.

| Week | Videos | Carousel as a reel |
|---|---|---|
| 13 to 19 Dec | Ep 7 (code, after the 15 Dec read) or Keep or cancel: Disney+ (Higgsfield, when credits land) | 5 things before a free trial takes your card (made 2026-12-13) |
| 20 to 26 Dec | Ep 8, a then vs now price (two sources the day) ; Keep or cancel: Spotify | Christmas trials and gifts renew in January |
| 27 to 31 Dec | January trial reel 30 Dec ; Ep 9 year end audit | Your year end subscription audit in 6 steps |

RESEARCH, 2026-12-12 (vidIQ outliers, Instagram, accounts under 200K, 30 days):
a dated actionable reminder (cancel the Black Friday streaming deal, 521K views
from 6.8K followers), a bold list title then a static list (2.6M from 3K), then
vs now prices (1.4M, 210K), relatable one shot budget humour (1,243x median),
an app budget breakdown (531K from 556 followers). Low effort looks, static,
bold text, music; most have a person speaking, which code cannot do.
Instagram reports no online hours below its follower threshold (9 followers):
reach comes from the Reels feed, not followers.

KILL TEST: the 15 Dec read of episodes 4, 5 and 6. All three under 22 views with
no comment means no more code videos; week 2 moves to people on screen.
BY 31 DEC IT WORKED IF: new posts' median views reach 45 (twice the 22
baseline), 3+ shares or saves in total, 5+ link taps, 1 tagged install.

SCOREBOARD, read 2026-12-17 (vidIQ, every reel of the last 30 days, lifetime):
| Kind | Reels | Median views | Median skip | Median watched |
|---|---|---|---|---|
| Characters: story reels with people, the Renewal Committee | 10 | 211 | 52% | 37% |
| Code made text and motion (episodes 1, 3, 4, 5, 6) | 5 | 25 | 77% | 19% |
| Slides as a reel (week 1 checklist) | 1 | 8 | 67% | 17% |
Best: E01 C 222 views, 48% watched; Day Six 212 in its first 4 hours; Part 7
235. Account, 30 days: 2,708 views, 42 saves, 3 shares, 0 comments, 0 clicks,
followers 9 and flat since 12 Dec. The kill test above was missed on 15 Dec and
its literal bar (all three under 22) was not met (25, 47, 81), but against the
character pieces the code videos lose eight to one, so CODE ONLY VIDEOS AND
SLIDES AS REELS ARE PAUSED; December's slots go to character pieces. The bars:
median 45 MET (new posts' median 177), 3+ saves MET (17 since 12 Dec), link
taps and the tagged install UNREAD (Linktree and Play Console are the owner's).
THE LEAK is after the view: nobody follows, comments or taps. That, not reach,
is what the next posts must fix. LINKTREE, lifetime, the owner's read the same
day: 21 views, 2 clicks (9.5%), 0 contacts. So under 1% of 30 days' reel views
ever reach the bio link: the first leak is the reel itself, whose closing card
says "Know before you pay" and the name, and never what to do or that it is
free; the ask lives only in captions most viewers never open.
HIGGSFIELD, "do it properly": one planned take per reel, start frame and script
fixed before paying, no exploratory generations; credits were 0.59 on 2026-12-12.

### How it reaches people (2026-12-12, as content director and sales director)

The owner: "think as a director content creator and sales director that cares
about the product and the people". THE TRUTH FIRST: 9 followers, a median of
22 views, almost no shares. Followers come from a reason to follow, and reach
from shares and saves; Trimio has neither yet. So every post now has to earn
one of three things, and its one caption ask matches it:

- SAVED: a checklist people come back to (the carousel reels). Ask: save it, or
  a DM keyword.
- SHARED: something true about couples, friends, households (Keep or cancel,
  the friend, the ex's Netflix). Ask: tag the person.
- COMMENTED: a vote or a number (Keep or cancel?, "your yearly total?"). Ask:
  the comment.

THREE NAMED SERIES, each with its own fixed look so a returning viewer knows
it, one of each a week plus a carousel reel, four posts a week: TRIAL TRAP (free
trials, episode 6's look), KEEP OR CANCEL? (one subscription, the viewer
votes; Higgsfield when credits land, code until then), THEN VS NOW (a price
across years, two sources the same day). A series is the reason to follow.

THE SALES MOMENT is the DM keyword: a comment becomes a one to one conversation
where the owner sends the Play link. Answered within hours, that is where a
viewer becomes a user, so it matters more than any caption. Caring about people
means the problem first and the app as the last beat, only claims the app
backs, and no pressure: the free tier is the offer.

GERMAN, one a week: the week's best post again in German (the DACH prices are
the app's own, and "Abos kündigen" searches face less competition than the
English ones).

COUNTED WEEKLY, people not views: shares, saves, follows, comments, link taps,
installs, against the 31 Dec bar above.

THE POSTING GATE IS UNCHANGED except for the order: story loop, music made in
code (or licensed), checked prices, no invented UI, no avatar posing as a
customer, a keyword caption with one ask, no dashes, both platforms.


## The Renewal Committee (2026-12-14): a series made in code

From the owner's creative playbook. A miniature comedy: fictional subscriptions
meet in a wallet to make sure nobody gets cancelled. Everything is in
`tools/reels/committee/` (its README is the series bible and the how to): one
world, one cast, the sound engine, and one JSON per episode that the picture and
the sound both read. A new episode reuses all of it and costs no credits.
Episode 1, "Seven Days", is made and on the review page for the owner's yes.

## The founder video (2026-12-17): 3 minutes on YouTube, cut for Instagram

Decided with the owner in one grilling round, 2026-12-17 (history: THE FOUNDER
VIDEO IS PLANNED). Not made yet.

THE DECISIONS
- Audience: people who lose money to subscriptions. Not a build guide for app
  makers (that idea is parked). The app is the last beat, as in every post.
- Platform: one 3 minute video on YouTube, a normal video, not a Short.
  Instagram gets short portions cut from it, each standing on its own and
  ending on the closing card ("Free on Google Play. Link in bio.").
- Language: English, prices in euros.
- The opening (about 30 s): the owner's own reason, "I built Trimio for
  myself", as FIRST PERSON TEXT ON SCREEN, written by the owner, over music
  and the real app. No voice says "I": the owner will not record, and a
  generated voice claiming to be the founder would cost the credibility the
  video exists for.
- Real numbers: the owner sends a screenshot of their own Stats or dashboard
  screen; only the three figures they approve go in (how many subscriptions,
  the yearly total, one they had forgotten). Never invent or round them up.
- The narrator starts at the tips: a NEW calm voice through vidIQ
  (ElevenLabs), not one of the Renewal Committee's cast. The owner approves it
  on the review page with the first minute.
- Tips: only from checked material in the repo (the cancel guides, trial
  reminders, checked catalogue prices, the history's findings). No claim a
  post may not make (`trimio-social`).

PRODUCTION, top quality for the least money
- Code (free): every app screen, from real screenshots, with the existing
  motion kit (`tools/reels/motion`, `committee/` for sound and the closing card).
- Higgsfield: only one to three hero shots of people and everyday moments,
  quoted before generating, never showing the app or a screen.
- Voice: up to about 28 vidIQ credits for the first minute, up to about 84
  more for the rest (vidIQ had 187 on 2026-12-17).
- Checks as for every reel: `story_loop.py` (stakes, question, head fake,
  re-hook, payoff), `has_audio.py`, `safe_zone.py`, `check_copy`, caption.py.

THE GATE: make the first minute first (the opening plus the first tip), post
it on Instagram as the first portion, and read it at 7 days. Finish the other
two minutes only if it beats the character median (211 views) with under 50%
skipping. If it misses, rewrite the opening once; a second miss stops the
format.

THE FULL VIDEO'S BAR (proposed; this channel has no long video baseline yet):
at 28 days, average view duration at least 35%, at least 5 taps on the
description's tagged Play link, and at least 1 Play install tagged `youtube`.

PUBLISHING: YouTube upload private through vidIQ; the owner makes it public
when happy and ticks "altered or synthetic content" (Uso de IA), since the
voice and any Higgsfield shots are generated. Instagram portions carry the AI
label through the draft.

## January: the strategy for followers (2026-12-25)

Nine followers and 13 profile visits in 30 days, whatever the format. The plan,
the numbers behind it and the bars for 2027-01-30 are in
`INSTAGRAM-STRATEGY.md`: one series (the Committee, Fridays), a follow card at
the end, episodes built to be sent to someone, the profile rewritten, the
weaker formats paused.
