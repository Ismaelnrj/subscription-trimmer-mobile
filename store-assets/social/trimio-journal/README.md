# Trimio Journal

Static posts and carousels for Instagram, made to `BRIEF.md` (the "Higgsfield Editorial Production System
V3.0" written by ChatGPT, copied here unchanged). The pilot (stages A and B) is S01, S02 and carousel C01.
Nothing here is published; posting follows the gate in `.claude/skills/trimio-social/SKILL.md`.

## Palette: Trimio's own

The owner, 2026-12-15: "Must be branding, so keep it like Trimio". The brief's palette (its section
3.1, forest, ivory, terracotta) is overridden by Trimio's, from `lib/theme.ts` and the
`trimio-design` skill: the grey ground `#F3F5F6` (never cream), Ink Navy `#142B3A`, slate `#52616B`
for quiet text, `#93A3AD` for quiet text on navy, the theme's danger text for a cost (`#B8473D`, on
navy `#F0857A`). Mint means good news only, so it lives in the mark and nowhere else here. Labels are
sentence case. Carousel C01 went out on 2026-12-15 in the old palette and is frozen (`posted` in
`content.json`): the build never renders it again, so its files stay what went live.

Photographs follow: navy and cool grey sets, neutral to slightly cool white balance, no cream, no
green. An approved photo in the old colours is recoloured with a Nano Banana 3 edit (the photo's job
id as the reference, "change only the colours"), 0.75 credits, rather than generated again.

## Make or change a slide

Every word, number and file mapping lives in `copy/content.json`. Field `light` or `dark`. Change it there, then from the repo root:

```bash
J=store-assets/social/trimio-journal
python3 $J/templates/build.py                       # writes templates/journal.html
node tools/reels/carousel/render.js $J/templates/journal.html $J /tmp/jout
python3 $J/templates/build.py --collect /tmp/jout   # moves each slide to its export path
node $J/templates/qa.js                             # contrast of every text layer over its real pixels
```

The renderer refuses a slide whose text runs into the edges. `qa.js` exits 1 under 4.5:1.

Layouts: `HERO` (full bleed photo, type in its empty third), `NUMBER` (solid field, one figure, one honest
graphic), `AUDIT` (checklist), `CLOSE` (photo, promise, logo lockup, "Available on Android."). Optional
record fields: `text_width`, `support_width`, `tick_labels`, `ticks`, `columns`, `bars`, `accent`.

## Where this departs from the brief, and why

| Brief | Here | Why |
|---|---|---|
| folder `trimio-editorial/` | `store-assets/social/trimio-journal/` | beside the other post sets |
| Manrope and DM Sans fallback | Montserrat | the brief says use official fonts first; Montserrat is Trimio's |
| footer at y 1180 to 1250 | a masthead at y 104 (logo, Trimio, label or count) | full bleed photos put a plinth and a table edge under the footer row; the top is clean on every image |
| C01/03 a photo of five columns | a local five column graphic, 12 marks each | concept score 75, and the brief's own fallback: no model can be trusted to draw exactly five |
| C01/02 "do not label months if busy" | J to D under the ticks | without them the twelve marks read as a barcode |
| calibration on S01, S03, C01/01 | on C01/01 and S02 | S01 reuses C01/01 (the brief's instruction), S03 is stage C |
| one model | GPT Image 2.6 and Nano Banana 3 | the owner asked for Nano Banana 3 when it is discounted: it is 0.75 credits at 2k against 2 |
| captions as drafted | plus one line: "Trimio is a subscription tracker for Android that reminds you before each renewal." | Trimio's rule: every caption carries one phrase people search for |

## Models and cost

Nano Banana 3 (`nano_banana_3`, 4:5, 2k, thinking high) is the default: 0.75 credits, and it won the
calibration on structure (an orderly tower where GPT Image made a crumpled pile). GPT Image 2.6 at 2k high
costs 2 and won the mousetrap. Run one candidate first, retry once at most, then simplify or go typographic.
Pilot spend 7.75 credits with the two recolour edits, two of the five first candidates rejected
(`manifest.json`).

A style reference keeps the set consistent: `C01/06` was made with `C01/01`'s job id as `image_references`
and the line "use the reference only for its photographic style".

## The same direction, for videos

The brief is written for stills, but four of its rules carry straight into reels and the committee films:

1. One physical metaphor per idea, photographed rather than rendered: a stack, a trap, a bell, a tap.
2. Trimio's palette (navy, cool grey, white, mint only for good news); upper left soft key light;
   neutral grade, fine grain.
3. Generated frames never carry text; every word and number is set in code (the reels already do this).
4. A still from this set can be the start frame of a Higgsfield clip, so a post and its reel match.

## Start prompt, tightened

The prompt that started this pilot works. Three gaps showed in use: no credit number, nothing about
Trimio's own copy rules, and no definition of done. This version closes them.

> Read `store-assets/social/trimio-journal/BRIEF.md` and `README.md` completely and execute the next stage
> (C unless told otherwise) as creative director, photographer, designer and production engineer.
> Budget: at most N Higgsfield credits; quote before generating; Nano Banana 3 at 2k first, one candidate per
> image, one retry. Set all text locally with `templates/build.py`; generated art never carries text, UI or a
> brand. Use Trimio's palette (README, "Palette"). Apply Trimio's rules: no dash as clause punctuation, Android only, only claims the app backs, one
> searched phrase per caption. Done means: exports at 1080 x 1350, `qa.js` passing, captions through
> `check_copy.py` and `caption.py --keywords`, `manifest.json`, `qa.md`, and a review page section with a
> download per image. Do not publish, schedule or change the app.
