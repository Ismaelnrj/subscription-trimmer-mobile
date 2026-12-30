# The story loop: every video script, four beats then the payoff

The owner's rule, 2026-12-07, from a reel about storytelling ("I need the videos
to have and be like this. Not the style but what it says"). Every video script
carries these four beats, in this order, and then the payoff. It is what the
viewer keeps watching FOR; the look is still ours.

| Beat | What it does | Trimio's rule |
|---|---|---|
| STAKES | What the viewer loses, in the first two to three seconds | Concrete: a price, a service, a number. Nine words or fewer |
| QUESTION | The open question the video promises to answer | A real question, ending "?". Not answered until the payoff |
| FAKE | The answer the viewer expects turns out wrong | A turn ("but", "not", "actually"...) and still true: only claims we can source |
| REHOOK | A new tension just before the end, so they stay and the video loops | Points forward: "and it wasn't the only one" |
| PAYOFF | The answer, and the app as the last beat | The only beat that may name Trimio, and only what the app really does |

What this does NOT promise: "scientifically impossible to skip" is the reel's
marketing. The loop holds attention by leaving a question open; the measure is
still ours, the share who keep watching against episode 1, and the comment
keyword DMs for installs.

Write the script one beat per line, tagged, then run the checker:

```
STAKES: Netflix now takes $24 more a year from you.
QUESTION: Did anyone ask you?
FAKE: You'd notice a $2 change, right?
FAKE: But it came as one line on your next bill.
REHOOK: And Netflix was not the only one.
PAYOFF: Trimio flags a price that went up.
```

```
python3 .claude/skills/trimio-social/scripts/story_loop.py script.txt
```

It fails a missing or out of order beat, stakes that are vague or longer than
nine words, a question without "?", Trimio named before the payoff, and a dash
used as punctuation. It warns on a head fake with no turn word and on a running
time outside 10 to 30 seconds (two fifths of a second a word, make-cut's hold
rule, plus a beat of air each). A warning is judgement, a failure is not.

## Open and closed loops, inside the four beats

The owner's rule, 2026-12-30: "Create the new videos with a close and open
loop!", and the same day "It should be catchy and make the people want to have
more !" What it is for, read off our own best anime Short that day (Chess.com,
`wVUz-eqvAyc`, 308 views): 74% were still watching when the last cancel step
appeared, 38% when the app card started, 19% at the end. People leave the moment
their question is answered, and the app came after the answer.

1. A question is always open. Open the next one BEFORE you close the last.
2. The app closes a question in the middle, while another one still hangs. It is
   never what comes after the last answer. It still names Trimio in PAYOFF only.
3. The last step, the last joke and the result land together, at the end.
4. The last two seconds open the next video (NEXT): a flash of its best moment
   and its name. Only promise a video that exists, and post them in that order.
5. The last frame runs into the first: the music wraps, nothing fades out.

```
STAKES: Cancel Canva Pro: 3 steps. 1 trap. [open steps]
QUESTION: Which trap still bills your free trial? [open trap]
FAKE: She paints a lake, but he didn't come from her brush.
REHOOK: May I keep the frame? [open frame]
PAYOFF: The trap: the last day can be too late. Trimio reminds you the day before. [close trap]
PAYOFF: No. Cancel plan. $0.00 charged. [close frame] [close steps]
NEXT: Next trap: Amazon Prime. [open prime]
```

The checker fails a loop that never closes, a line before the last payoff with
nothing open, and fewer than two loops. It only warns when no loop is marked,
because older scripts have none.
