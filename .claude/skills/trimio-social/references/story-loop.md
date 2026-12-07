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
