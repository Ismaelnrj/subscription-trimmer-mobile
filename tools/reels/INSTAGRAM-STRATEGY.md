# Instagram strategy for followers, January 2027

Written 2026-12-25 after the owner asked why Instagram brings no followers, then
said yes to a weekly Committee series with a follow ask and asked for the whole
strategy ("improve the Instagram strategy in order to improve the followers,
content type, what to do"). History: THE INSTAGRAM STRATEGY FOR FOLLOWERS.

## What the account says (read 2026-12-25 from vidIQ, the last 30 days)

| Measure | Value |
|---|---|
| Followers | 9, unchanged in every daily snapshot since 2026-12-12 |
| Views, accounts reached | 2,498 and 1,784 |
| Profile visits | 13, under 1% of accounts reached |
| Comments | 0, on every post, including six that asked for a keyword |
| Shares | 1 (the cancel checklist carousel, 2026-12-05, which also has the only 2 profile visits a post was credited with) |
| Saves | 53, mostly from the 9 followers: an image seen by 6 accounts got 3, reels reaching 138 to 210 got 1 to 5 |

By kind, reels posted in the window:

| Kind | Views | Skip | Average watch | Cost an episode |
|---|---|---|---|---|
| Characters (Committee 1 to 3, The Tap, Part 7) | 178 to 235 | 30% to 51% | 5 to 9 s | Committee: about 3 vidIQ credits for voices, no Higgsfield (the cast is code, the plates are reused) |
| Countdowns C01 to C05 | 74 to 188 | 47% to 71%, better each one | 4 to 9 s | 22.5 to 26.75 Higgsfield and 4 or 5 vidIQ |
| Text and motion made in code | 10 to 81 | 64% to 79% | 3 to 4 s | none |
| Still posts and carousels | 8 to 68 | | | 0.75 a Higgsfield image |

Every reel stops near 200 views: Instagram shows a new reel to a small test
audience and widens it on strong signals, sends above all. One share in a month
never clears that. [medium confidence: the mechanism is Instagram's published
description; the batch size is not published]

## The diagnosis

1. Nobody reaches the profile, so the profile cannot convert anyone. Content is
   the bottleneck before the bio is.
2. Each reel is complete in itself and ends on the app. A viewer has all of it;
   nothing says there is more coming. People follow a series, a character or a
   person, not an app.
3. Six formats in four weeks: a visitor's grid has no single thing to follow.
4. Nothing is built to be sent to someone, and sends are what widen reach.

## The strategy

1. **One flagship: The Renewal Committee, every Friday at 17:15 UTC**: episode
   4 on Saturday 2 January (its line is "It's the second of January"), then
   episodes 5 to 7 on Fridays 8, 15 and 22 January. (Corrected 2026-12-25: the
   first plan called 2, 9, 16 and 23 January Fridays; they are Saturdays.) It is the kind that holds attention best and
   costs least (no Higgsfield). Weekly, not daily: daily countdowns from 22 to
   25 December added no follower, and each episode is a session of work from
   the owner's weekly Claude Code budget. Two a week (Tuesday and Friday) is the
   step up if that budget allows.
2. **Every episode ends on the follow card**, "Episode N next Friday." and
   "Follow so you see it.", through `mountSignature({ ask })` in
   `committee/signature.js`, which already takes the line; no code change. The
   caption's one ask is the same follow. The Play link lives in the bio. This
   replaces the 2026-12-17 "Free on Google Play. Link in bio." card for these
   four episodes only, as a test, at the owner's yes of 2026-12-25.
3. **Built to be sent.** Each episode is a moment a viewer sends to one named
   person: the friend with the January gym, the one paying for an ex, the
   partner on the same sofa. Never "tag a friend": Instagram treats tag asks as
   engagement bait and ranks them down. [medium confidence]
4. **Callbacks reward the people who follow**: the Annual, minuted absent in
   episode 1, arrives in episode 5; the Gym's LAST VISIT: MARCH answers in 6.
5. **The profile, in the Instagram app (the owner; the API cannot edit it):**
   - Name field, now "Ismael": `Trimio | Subscription Tracker` (29 of 30
     characters). The name field is searched; "Ismael" tells a visitor nothing.
     If the founder is meant to show, `Ismael | Trimio` keeps both.
   - Bio, from the first episode's day (`bio.txt` beside this file, 124
     characters, copy check clean):
     ```
     The Renewal Committee: a new episode every Friday.
     Trimio reminds you before a subscription renews.
     Free to start, Android 👇
     ```
   - Pin three: episode 3 ("One Show", the lowest skip), episode 4, and the
     newest episode each week.
6. **Stop for January**: reels made in code from text and keyword comment asks.
   STILL POSTS AND CAROUSELS ARE BACK IN (owner, 2026-12-26: "We should do static
   posts and static carousels too"), reversing this line's first version. Their job is
   not reach (8 to 68 accounts each, table above) but the share and the save: the
   month's one share and its only credited profile visits came from the cancel
   checklist carousel. Proposed: one carousel every Wednesday 17:15 UTC, made in
   code in Trimio's palette, on the week's reel topic, ending on a real app screen;
   a single image only where the point fits one card. Each needs the owner's yes
   naming Instagram. C07 IS MADE 2026-12-25 (in December, at the owner's "make episode 5 and C07 now"), so only C08 draws on January's credits. THE CLAY COUNTDOWNS STAY (owner, 2026-12-25:
   "stay with the clay one as well, is cute and informative as we need"): one
   every other Tuesday, 12 and 26 January at 17:15 UTC, about 23 Higgsfield
   credits each, so about 46 of January's 120, which the anime chat shares.
   They keep their own end card ("Free on Google Play. Link in bio."), so the
   follow card stays a test of the Committee alone.
7. **Optional, the owner, 10 minutes a day**: real comments on three posts
   from small money saving or personal finance accounts, in the owner's own
   words. Comments are the owner's, never automated, never follow and unfollow.
   [medium confidence: for an account with 9 followers this is the cheapest way
   to be seen by the right people]
8. **After episode 7, if the bars below hold**: invite one small personal
   finance creator to a Collab post of an episode, so it shows on both
   accounts. The owner's DM.

## The four episodes

Scripts in `tools/reels/scripts/2026-12-25-committee-e00{4,5,6,7}.txt`, each
`story_loop.py` READY, the hook scored OK, the last line repeating a hook word
so the loop replays.

| Date | Episode | Hook, on frame 0 | Sent to | New build |
|---|---|---|---|---|
| Sat 2 Jan | 4, "Resolution" | €359.88 a year. For a resolution. | the friend who joined a gym in January | none: the Gym leads |
| Fri 8 Jan | 5, "The Annual" | €89.99 at once. From someone nobody remembers. | anyone with a forgotten yearly charge | the Annual, a gilt edged card from the ivory plate |
| Sun 3 Jan | an extra, no number, "Profile Two" | €155.88 a year. For your ex. | a friend | two profiles on the Streamer's front |
| Fri 15 Jan | 6, "One Sofa" | €311.76 a year. For one sofa. | a partner | a second Streamer (the same model, a cushion between) |

The owner moved "Profile Two" from 15 to 3 January on 2027-01-01, so it goes out without a
number: episode 5 (8 January) ends on "Episode 6 next Friday", which is now "One Sofa" (script
`e007`). 22 January is free.

Every price is fictional and says so on the slip; no real brand; the payoff is
always a reminder, never a cancellation: the call stays the viewer's.

## Reading it

Each Monday: followers, profile visits (`profile_views`), shares, skip and
average watch per episode, against the table above. Installs from Instagram:
Linktree's own numbers and Play Console installs tagged `utm_source=instagram`,
because Instagram's `profile_links_taps` counts only the call and email buttons.

Bars on 2027-01-30, a week after episode 7:

- **Continue** at 40 or more profile visits in 30 days, 10 or more new
  followers and 10 or more shares.
- **Fix the profile, not the content**, if visits rise and follows do not.
- **Move the effort to search and Play** (the cancellation guides, the store
  listing) if visits stay near 13: Instagram is then not where these customers
  are, at this size.

## Open for the owner

- Claude keeps running Instagram through this series and its 30 January read (owner, 2026-12-25: "keep running Instagram"); each post still needs the owner's yes naming Instagram.
- Episode 4 is MADE (2026-12-25) and SCHEDULED in vidIQ for Instagram, Saturday 2 January 17:15 UTC, at the owner's yes. Its price is €29.99 a month (€359.88 a year), the Gym's price in the minutes since episode 1.
