---
name: trimio-social
description: Use when writing, reviewing or posting anything for Trimio on Instagram or YouTube, including a reel or Short script, a hook, a caption, a carousel, a story, a comment, a reply or a DM, a vidIQ post draft, or a generated image or video meant for a post. Also use before any vidIQ publish call, and before calling a post a success or a failure.
---

# Trimio on Instagram and YouTube

A publish call reaches the public at once and cannot be taken back from here.
So this skill is the gate before anything goes out under Trimio's name, plus
the tools that make a post better. Every rule below exists because something
already went wrong.

Load `trimio-design` too for any caption or on screen text: its copy rules
apply to posts exactly as they apply to the app.

## The gate: nothing is posted until all of these hold

1. **The owner said yes to this exact draft, naming the platform.** A yes that
   names no platform is a yes for none: ask which one. (2026-11-16: "you can
   post it" was read as Instagram and was meant for YouTube.)
2. **Instagram reels go to Instagram only; YouTube is the anime chat's.** The
   owner, 2026-12-21: "From this time, the upload of video to YouTube will be
   from another chat and another style. You keep posting on Instagram!" So
   countdowns, Renewal Committee episodes and every other reel go to Instagram
   only, with no YouTube upload or title. YouTube gets only the anime series
   (Mia), made and uploaded from its own chat, never Instagram. This replaces
   "every video goes to both" (2026-12-12).
3. **YouTube goes only to @gettrimio, `UCfVu2GhQf1cSnq9RsRzkFiA`.** vidIQ also
   lists the owner's personal channel; never post there. Upload private;
   whether it goes public (with "Uso de IA" set) is the owner's call alone, and
   a private upload is never listed as an owner's item or asked about.
4. **Instagram is account `29062187126774065`**, with `isAiGenerated: true`
   whenever a generated person or voice appears. The label cannot be changed
   after posting. Since 2026-12-17 `vidiq_instagram_publish_reel` is gone and
   the draft tool sets the label itself: `vidiq_video_upload` (localFile, then
   the same call with the uploadId), read the stored copy back by sha256,
   `vidiq_social_post_draft_create` with `isAiGenerated` on the Instagram
   destination and no `trialParams` (a regular reel), check the draft echoes
   the label, then `vidiq_social_post_publish` and `vidiq_social_post_status`.
5. **Never publish vidIQ draft `c06ef544-6043-4487-b7dd-84941ebe7eae` whole**:
   it posts a reel that is already live a second time.
6. **Nothing scheduled without asking first**, per CLAUDE.md. While Claude
   runs Instagram (to the 2027-01-30 read, owner 2026-12-25) the owner's weekly "yes, schedule week N" on the review page is
   that ask, for exactly the posts listed there with their platform and time.
7. **After posting, write the link, the ids and the flags at the end of
   `docs/history.md`, and update "Current state" in CLAUDE.md.**
8. **Every video and reel has music or audio**, the owner's rule since
   2026-12-09: "the new videos and posts, must have music or audio".
   NARROWED by the owner 2026-12-15: "The reels needs to have music, post and
   Carrousel doesn't!" So a still post or a carousel goes out as itself, silent;
   never turn one into a reel just to carry sound. `scripts/has_audio.py
   <video>` passes before a video goes on the review page. No track of our own?
   Synthesise one in code, as `tools/reels/motion/year-audio.py` does, so
   nothing is licensed. A carousel MAY also be cut as a reel (`to-reel.py`) when
   that is the point, and then it needs music like any reel. Instagram's
   trending songs are only in the app, never through the API.
   THE MUSIC MUST BE FREE TO USE, the owner, same day: "The music must free
   licensed in order for me to be able to use it." Two kinds qualify. Music
   made in code here (`tools/reels/motion/*-audio.py`): original, built from
   sine waves and noise, no samples, so it is Trimio's and needs no licence.
   Or a track whose licence allows commercial use on every platform it goes
   to, read and written into `docs/history.md` before it is used. Never a song
   from radio or a streaming service. AI music from a paid tool (Higgsfield,
   vidIQ) only after reading that tool's licence for the owner's plan.

9. **Direct it before anyone sees it.** The owner's standing instruction,
   2026-12-15: "Every time you create a post or reel act as a director content
   creator and as a art director." Before a post or reel goes on the review page,
   judge it as all three, out loud: does every generated object physically work
   (a trap whose bait sits under the metal never trips: rejected that day), does
   it read at feed size, is anything a leftover from another format (a slide
   counter in a reel), is it in Trimio's palette, would you stop scrolling for
   it. Fix what fails before showing it; the checkers do not see any of this.

## What a post may show and say

- **The subject is the customer's problem, not the app.** The owner's rule,
  2026-11-23: "The content should be about the customer problems mostly and
  not the app features." The forgotten trial, the ex's Netflix, the price that
  crept up, the cancel flow built to keep you. The app arrives as the last
  beat, a few seconds of the real screen, never the premise. A reel or caption
  that could run as a feature list fails this, however true it is.

- **The app on screen is the real app, recorded.** A generated image or video
  never shows a phone screen, any UI or any wordmark. Generated posts showed an
  invented "DANGO" brand, a fake price reminder and screens Trimio does not
  have; all had to be archived. Generated people are fine, phone screen out of
  shot, plain black case.
- **Only claims the app backs.** Nothing is connected (emails are pasted).
  Nothing watches a provider's price (the price card compares against a
  checked list). There is no forwarding address and no bank login. Android
  only: no iPhone, no App Store badge. "Over 30" cancellation guides. New
  accounts get 14 days of Premium free. Quote the app's real strings, for
  example "Netflix wird in 3 Tagen verlängert".
- **Prices** are catalogue prices with a `verified` date, or the person's own.

## Titles and captions start from keywords

The owner's rule, 2026-11-16: search for keywords that actually work BEFORE
writing a title. So, in order:

1. Read `references/keywords.md`. If the post is about something it does not
   cover, run `vidiq_keyword_research` (research mode, then `questions`) and
   add what you measured to that file.
2. Pick one phrase with real volume (not vidIQ's `<750` floor) and
   competition under about 50 that the video truly shows. Never a phrase that
   claims what the app does not do.
3. Put it in the YouTube title and in the caption's first line, worded the
   way a person types it, then the story hook beside it.
4. Two or three supporting phrases go in the body, the YouTube tags and up to
   five hashtags.

## Captions

- Run `check_copy.py` from `trimio-design` on every caption: no dash as clause
  punctuation, "…" not "...", German "15,99 €", „…“ quotes, Testphase, du.
- One phrase people actually search: EN "subscription tracker", "cancel
  subscriptions", "cancel Netflix"; DE "Abo Tracker", "Abos kündigen",
  "Netflix kündigen". Check it with `caption.py --keywords`.
- At most five hashtags. One ask. Captions are not tappable: the link is in
  the bio, and tagged links live in `marketing-links.md`.

## The tools

Run from the repo root, for example
`python3 .claude/skills/trimio-social/scripts/caption.py caption.txt --keywords "Abos kündigen"`.
Origin and local changes: `scripts/UPSTREAM.md`.

| Tool | Use it for | Measured limit |
|---|---|---|
| `story_loop.py` | every video script: the four beats in order, the app only in the payoff | judges structure, not truth: every claim still needs its source |
| `has_audio.py` | every video before review: an audio stream, not near silence, as long as the picture | measures that sound is there, not whether it is good: listen |
| `safe_zone.py` | every vertical video before review: each line of on screen text inside the area Reels and Shorts leave clear | the AD guides, strict for an organic post; reads words only, so a word OCR misses is not checked |
| `caption.py` | feed window, hashtags, one ask, search terms | "hook is concrete" counts capitalised words, so it means nothing in German |
| `beats.py` | timing a spoken script before paying for takes | English pace; German runs longer |
| `hookscore.py` | dropping greetings, preambles and vague hooks | never use it to choose: it ranked the account's best reel last of six. English only |
| `humanize.py`, `detect.py` | stripping stock phrases from English drafts | English lexicon; run `check_copy.py` afterwards |
| `hooks.json` | 26 hook formulas to write from | written for English speech |

## A reel, in order

1. One customer problem, told as a moment people recognise, and one true
   thing that resolves it: a real price, a real guide, a real screen.
2. THE STORY LOOP, the owner's rule since 2026-12-07: write the script as
   STAKES, QUESTION, FAKE, REHOOK, PAYOFF (`references/story-loop.md`) and run
   `scripts/story_loop.py` until it says READY. The hook is the STAKES line:
   three candidates from `hooks.json`, weak ones dropped with `hookscore.py`,
   the pick made by judgement.
3. Script timed with `beats.py`. On screen text written separately, six words
   or fewer, inside 288 to 1248 px down and 65 to 888 px across on 1080x1920,
   where Reels and Shorts both draw nothing over it. `scripts/safe_zone.py
   <video>` passes before review. The old "bottom 20%, right 15%" was looser
   than either platform's guide: Episode 6 met it and has eight lines outside.
4. Footage and sound: the method in `tools/reels/README.md`, and music or
   audio under all of it, checked with `scripts/has_audio.py` (gate item 8).
   THE LAST SECOND SAYS WHAT TO DO, on screen, not only in the caption: "Free
   on Google Play. Link in bio." (German: "Kostenlos bei Google Play. Link in
   der Bio."). The owner's yes, 2026-12-17, after the first scoreboard showed
   under 1% of viewers ever reached the bio link. The committee card,
   `tools/reels/committee/signature.js`, carries it for every episode.
5. Caption through `caption.py` and `check_copy.py`.
6. Show the owner the video (on the review page with a Download button under
   it, never as a bare MP4), the
   caption, the platform and the AI label. Wait for the yes in step 1 of the gate.

Carousels, stories, comments, replies and DMs: `references/formats.md`.

## The thirteen Instagram playbooks, one at a time

The instagram-agent-skill playbooks are in `references/ig/`, unchanged from
upstream. Open the one the task needs, when it needs it, after this file: this
file holds the gate and Trimio's rules, the playbook holds the craft. Where
they differ, `references/ig/README.md` lists what wins and where their scripts
are.

| The task | Open |
|---|---|
| A reel or Short: hooks, script, on screen text, timing | `references/ig/ig-reel.md` |
| A caption, hashtags, search terms | `references/ig/ig-caption.md` |
| Making an English draft sound like a person | `references/ig/ig-human.md` |
| A carousel | `references/ig/ig-carousel.md` |
| Stories and stickers | `references/ig/ig-story.md` |
| Replies under Trimio's own posts | `references/ig/ig-reply.md` |
| A comment on another account's post | `references/ig/ig-comment.md` |
| A DM to someone who engaged | `references/ig/ig-dm.md` |
| The profile: name field, bio, link, pinned posts | `references/ig/ig-profile.md` |
| What to post this week | `references/ig/ig-plan.md` |
| Cutting one long video into several posts | `references/ig/ig-repurpose.md` |
| What works in the niche right now | `references/ig/ig-viral.md` |
| What worked on Trimio's own account | `references/ig/ig-audit.md` |

## The seven Vyral playbooks, for depth on one surface

The vyralcontent/content-skills playbooks are in `references/vyral/`, unchanged
from upstream, as reading. Open one when the `ig/` playbook above is too thin
for the job. `references/vyral/README.md` lists where Trimio's rules win; the
first one is that every playbook ends with an advert for the author's paid
tool, and that section is ignored.

| The task | Open |
|---|---|
| A batch of hooks, or fixing a weak opening | `references/vyral/viral-hooks/PLAYBOOK.md` |
| A Reel: sends, originality, Insights, why one flopped | `references/vyral/viral-instagram-reels/PLAYBOOK.md` |
| A Short: swipe away rate, loops, the retention curve | `references/vyral/viral-youtube-shorts/PLAYBOOK.md` |
| A caption, on screen text, the one ask, a pinned comment | `references/vyral/viral-captions-and-ctas/PLAYBOOK.md` |
| A list of ideas, content pillars, mining comments | `references/vyral/viral-short-form-ideas/PLAYBOOK.md` |
| A whole script, hook to payoff | `references/vyral/viral-short-form/PLAYBOOK.md` |
| TikTok (not a Trimio channel today) | `references/vyral/viral-tiktok-content/PLAYBOOK.md` |

## Reading results

- **Against the account's own median**, never raw views: the reel median was
  22 views on 2026-11-13 and 166 over the 30 days to 2026-12-17, but split in
  two: pieces with characters (people or the committee) median 211 views and
  52% skip, code made text and motion 25 views and 77% skip. Compare a reel
  with its own kind. Shares, saves, follows and taps outweigh views.
- **Trial Reels are not for this account yet**: they need about 1,000
  followers, and at 9 followers every reel already goes to non-followers. A
  trial also stays off the grid, which profile visitors see. Revisit at 1,000.
- **Views are not customers.** The chain is view, profile, link tap, install
  (Play Console, by tagged source), signup, trial, paid (`/api/admin/funnel`).
  Instagram's `profile_links_taps` counts the call, email and address buttons,
  not the bio link; Linktree's own numbers or a tagged link answer that.
- **Success bars**, set 2026-11-13: by 2026-12-13 one reel at 500+ views or
  one share or save, and 5+ link taps in 30 days; on YouTube one install tagged
  `youtube` / `channel` by 2026-12-15.

## Common mistakes

| Mistake | Instead |
|---|---|
| Posting on "post it" with no platform named | Ask which platform |
| Picking the hook with the highest score | Use the score to drop, judgement to pick |
| Running the humanizer or scorers on German | `check_copy.py` and a German reader |
| A generated phone showing an app | Real recording; generated people only |
| Calling a reel good on views alone | Median, shares, saves, link taps |
| A silent video, or a still carousel with no sound | Music or audio on every post: `has_audio.py`, or make the carousel a reel |
| Recommending removing a post that is doing well | Ask what the owner wants it for first |
| Casting a generated voice by its name, pitch or pace | Cast from a list that states the accent (`vidiq_voiceover_list_voices`); the owner's ear has the last word. Higgsfield's list states none, and an Indian English narrator shipped to the review page that way (2026-12-14) |
