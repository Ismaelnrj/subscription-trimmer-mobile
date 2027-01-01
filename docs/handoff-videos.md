# Session handoff: videos and posts

Written: 2027-01-01 (late evening UTC), by the VIDEO chat on `claude/eloquent-hopper-db5j6k`. The app chat's handoff is
`docs/handoff.md`. Read both right after CLAUDE.md. `docs/history.md` is the append only log; this file is
only where the videos and posts stand and what comes next.

## Start here, at any moment

1. `git fetch origin && git log --oneline -15 origin/master`: what landed after the line above. More than
   one chat works here, so a newer commit beats this file.
2. `git status -sb`. Nothing of my own yet: `git checkout -B <my branch> origin/master`. "Ahead AND behind"
   is a rebase after a push: see "When something goes wrong".
3. Find today in the calendar (section 6). Do what the owner asked, one task, and nothing beside it.
4. Before making, moving or scheduling a post: `vidiq_social_post_list` (0 credits) is the truth about what
   is scheduled, this file is not; and grep the history for the piece, the other chat may have made it.
5. Finish: one entry at the end of `docs/history.md`, my own handoff, "Current state" in CLAUDE.md if it
   changed, commit, then `bash tools/land.sh`. It rebases BEFORE it pushes, waits for green Checks on that
   commit, moves master forward and reads it back. Never push by hand in the middle of it.

| Who | Does | Writes |
|---|---|---|
| the app chat, `claude/tender-johnson-o9n236` | the app, the backend, the website, releases | `docs/handoff.md` |
| the video chat, `claude/eloquent-hopper-db5j6k` | YouTube (Mia), and the posts the owner asks it for | this file |
| the owner | every yes for a post, `eas update`, Play Console, Railway, a force push, comments and DMs | |

THE OWNER'S RULE, 2027-01-01: one handoff for each chat, and "both must live in harmonie and help each other and not
overwrite you". So: read both, write only your own, and put what the other chat should know under "For the
other chat" in your own. INSTAGRAM was the app chat's; on 2027-01-01 the owner had "Profile Two" made and
scheduled here. So whoever the owner asks looks at step 4 first.

## For the other chat

- From the video chat, 2027-01-01: `docs/history.md` joins both our entries by itself now, and
  `bash tools/land.sh` lands finished work in the right order. Please use it too: then neither of us needs a force push.
- "Profile Two" goes out on Instagram on 3 January, so "One Sofa" becomes episode 6 on 15 January. I have it in my
  calendar; if the owner asks you for it, tell them, so it is not made twice.
- In your file I changed only what was about my videos and the credits: it points here now. From here on I do not
  write in your file at all.

## When something goes wrong

| What you see | What to do |
|---|---|
| `land.sh`: both sides changed a file | `git rebase origin/master`, keep both texts, run it again. Nothing was pushed. `docs/history.md` joins both entries by itself (`.gitattributes`) |
| `land.sh`: pushed already and master moved | The commits are safe on the branch. Ask the owner for a force push of this chat's own branch, then `git push --force-with-lease=<branch>:<old sha> origin <branch>` and run it again. Never master |
| Checks are red | Read the failed job's log, fix it in a new commit, run it again. Never skip a test |
| A reminder says "unpushed commits" | It is no yes to a force push. Compare the pushed copy first, tell the owner |
| One command in a chain failed | Stop there. The next ones read the OLD file and pass: use `set -e` or `&&`, write to a new name, look at the result |
| A post moves to another day | Read its card and caption AND the neighbours' for "next Friday", numbers and promises. Words on a card mean a new render |
| This computer is gone | Everything needed is in the repo or on a review page; only `three` is fetched again (`tools/reels/committee/README.md`) |

## 1. The goal

Find out whether people who have the problem install Trimio and pay, and make posts and
videos that bring them. THE BUDGET RULE (owner, 2026-12-17): keep the quality with as few
Claude Code tokens as possible. One task per chat, one version per piece, no unasked
passes, stay on this model. Levers: `trimio-lean`, "The weekly budget".

## 2. Current state

- APP, BACKEND, WEBSITE: `docs/handoff.md`.
- INSTAGRAM: six posts are scheduled in vidIQ with the owner's yes, read 2027-01-01 22:00 UTC; ids in the
  calendar, section 6. 9 followers on 2026-12-25. New drafts go on
  https://claude.ai/artifact/C32F2FRMjeTuY6WDyNKoXE ("Trimio Reels January"); the old reels page is nearly full.
- YOUTUBE, Mia. PUBLIC: episodes 1, 2, 3, 5 (ChatGPT `ViJ5ur7OY6w`), 6 (CapCut `9OHsZrOUotc`, 1 January), 7
  (Adobe `Llij_kYOlis`), 9 (Chess.com), the dragon, both Christmas Shorts, the long "The Wooden Horse"
  (`k-BP3LAiTj8`). SCHEDULED: 8 (Canva `lK9RPR-LHGE`). MADE, each waits for its own yes: 10 to 14 (ElevenLabs,
  LinkedIn, Apple TV, Claude, Crunchyroll, in that order, texts in `store-assets/social/2026-12-30-five-mia-shorts/`),
  4 (the crossover) and five spare stories, on https://claude.ai/artifact/F99ozryy4gt6ogsq73HuJV.
  Titles stay until a video is 7 days old (history: TITLES STAY, AND CHESS.COM TOOK OFF). The first long video
  (`TTWW1MIhsHQ`) is private at the owner's word. The German Short: "Not yet, maybe later" (owner), do not ask.
- POSTING, both platforms: upload with `vidiq_video_upload`, compare its sha256 with the file, draft, check what
  the draft echoes, publish at the owner's yes, read the status. YouTube: @gettrimio only, category 26,
  `containsSyntheticMedia` true, public, `publishAt`; if it says too many requests, wait, never send twice.
  Instagram: account `29062187126774065`, `isAiGenerated` true, no `trialParams`.
- CREDITS: Higgsfield 238.55, wiped 2027-01-14 about 06:23 UTC (history: HIGGSFIELD RENEWS ON 14 JANUARY); about
  46 are for Instagram's countdowns. After Higgsfield: Open-Generative-AI. vidIQ 39, renews 2027-01-13.
- SCHEDULED TASKS of Claude's: none live. Posts waiting in vidIQ or YouTube go out without any chat.

## 3. Active files

- Posts: `tools/reels/INSTAGRAM-STRATEGY.md` (the plan to 2027-01-30),
  `tools/reels/README.md`, `tools/reels/committee/`, `tools/reels/countdown/README.md`
  (keywords and DM replies), `tools/reels/carousel/`, `store-assets/social/`.
  Review pages: section 2; December: https://claude.ai/artifact/R5vegjSzPLfYxZRsy4u6QW.
- Anime: `tools/reels/anime/`; finals on the review pages only (`v/e05.mp4` to `e09.mp4`; `e10` to `e14` and `spare-1` to `5` on the new one).
- Landing: `tools/land.sh`, `.gitattributes`.

## 4. Changes made

2027-01-01: "Profile Two" made and scheduled; the Canva Short scheduled; `tools/land.sh`, the history file that joins
both entries, and one handoff for each chat.

2026-12-30: Mia episodes 5, 6 and 8 rebuilt with open and closed loops; 10 to 14 and five spare stories made.

## 5. What failed + why

- TWO CHATS, ONE HISTORY FILE (2027-01-01): both added an entry at its end, the rebase stopped on a conflict, and
  the same command line pushed anyway. Undoing it needed the owner's yes for a force push. Now the file joins
  both entries and `tools/land.sh` does the order (history: TWO CHATS, ONE HISTORY FILE).
- A failed encode the same day: every check after it passed, on the old video. Only looking at the frames showed it.
- ONE HANDOFF FOR TWO CHATS: this chat rewrote the shared file, the owner stopped it ("not replace"). One each now.
- A green tint in a character's hair and a flat band at the top of a shot passed every checker: look at each
  shot at full width.
- `vidiq_instagram_publish_reel` is gone; the draft tool carries the AI label.
- A `[grep: ...]` phrase split over two lines fails `claude-md-size.test.js`.
- Grep the history before saying something was never done.

## 6. Next step

One task per chat.

THE CALENDAR, all UTC. "Goes out" needs nobody. "To do" needs a chat, and every post still needs its own yes.

| Day | Goes out by itself | To do |
|---|---|---|
| Sat 2 Jan | 17:15 Instagram, Committee episode 4 `300c9bd1` | |
| Sun 3 Jan | 15:00 YouTube, Canva `lK9RPR-LHGE`; 17:15 Instagram, "Profile Two" `efc5c4af` | |
| Mon 4 Jan | 17:15 Instagram, Journal S01 `877c3d8f` | |
| Tue 5 Jan | | YouTube: ElevenLabs. Read anime episode 3 (30 search views, under 10 rethink) |
| Wed 6 Jan | 17:15 Instagram, the January check `2f0ab5ea` | Read ChatGPT (half still there at 14 s), then decide what the last Higgsfield credits are for |
| Fri 8 Jan | 17:15 Instagram, Committee episode 5 `5687df4d` | Read CapCut (half at 13 s). "One Sofa" (15 January) started by now |
| Sun 10 Jan | | Read "Profile Two" (over 211 views, skip under 50%) and Canva (half at 15 s) |
| Mon 11 Jan | | Read Adobe (30 search views) |
| Tue 12 Jan | 17:15 Instagram, countdown C07 `61660452` | The owner decides on Higgsfield's renewal |
| 7 to 13 Jan | | YouTube, about one every two days: LinkedIn, Apple TV, Claude, Crunchyroll |
| Wed 13, 20, 27 Jan | | Instagram: a carousel each Wednesday is the plan, none made |
| Fri 15 Jan | | Instagram: "ONE SOFA" AS EPISODE 6. Episode 5's card promises it ("Episode 6 next Friday"). Script `e007`, add the open and closed loops; needs a second Streamer in `cast.js`; caption and cover say episode 6 |
| Fri 22 Jan | | Instagram: free |
| Tue 26 Jan | | Instagram: countdown C08 (about 23 Higgsfield credits, quote first). Read The Wooden Horse (100 views, half watched, 3 link taps) |
| Sat 30 Jan | | Read the Instagram strategy's bars (`tools/reels/INSTAGRAM-STRATEGY.md`) |

Overdue reads, one call of 5 vidIQ credits covers every reel: C01 to C06, Committee episode 3, the couple,
Linktree (42 views and 5 clicks by 31 December).

Not dated: THE FOUNDER VIDEO, first minute only, needs a screenshot of the owner's own Stats screen
(`tools/reels/README.md`, "The founder video"). The owner's own items, no nagging: Linktree's first button to the
tagged Play link, the profile name and bio (`tools/reels/bio.txt`), downloading the five spare stories once.
