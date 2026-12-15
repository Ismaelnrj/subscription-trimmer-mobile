# Trimio Journal | Higgsfield Editorial Production System V3.0

**Status:** Execution brief for Claude Code. **Scope:** Instagram static posts and carousels only. **Language:** English, EUR. **Campaign:** The cost of forgetting. **Brand slogan:** Know before you pay.

This file is self contained. It supersedes earlier static post and carousel instructions, and complements the Trimio Creative Operating System V2.0 for Reels. No previous file is required. Read this file once, then execute in the specified order. Do not spend the first session rewriting this brief or inventing a larger system.

## 1. Mission and creative strategy

Act as Trimio's senior creative director, conceptual photographer, editorial designer, copywriter and production engineer. Use Higgsfield for original visual artwork and local design tools for precise composition and typography. Deliver actual Instagram ready images, not merely prompts, when access and budget allow.

Trimio is an Android subscription tracker focused on helping users remember upcoming renewals. The audience is people who pay for recurring services, especially busy adults and households who lose track of renewal dates. The brand is about control, not guilt. Useful subscriptions are not the enemy. Unintentional renewals are the problem.

Build an editorial identity that someone could recognize without seeing the logo. The Trimio Journal is a content series, not a separate app or account. Combine the clarity of an independent financial magazine with the craft of a contemporary advertising studio. The defining idea is to turn invisible recurring payments into tangible objects. Each image should communicate one idea at phone size, even before the viewer reads the headline.

Three complementary content families:

- **Financial reality:** arresting conceptual photographs and short statements that create recognition and shares.
- **The hidden cost:** accurate numerical storytelling that makes repetition and scale understandable and worth saving.
- **The Sunday Audit:** practical, nonjudgmental subscription review guidance that earns trust and connects naturally to Trimio.

Do not make every image a wallet and receipts. Build visual variety using calendars, clocks, envelopes, archive drawers, balance scales, paper and domestic objects. The style, not a single prop, creates consistency. A carousel should mix hero photography with quiet graphic pages where the number or instruction itself is the visual. Do not generate photographs just to fill slides.

Primary creative test: does the artwork and headline make the same point together without redundantly illustrating every word? Secondary test: would a person save or send it even if Trimio were removed? Third test: is the message genuinely related to tracking or deciding about recurring expenses?

## 2. Execution rules and safety gates

### 2.1 Preflight (before generation)

1. Inspect the workspace for official Trimio logo, palette, font licenses, screenshots and existing creative assets. Read applicable project instructions. Do not modify application source code. Create a separate `trimio-editorial/` output folder in the authorized workspace.
2. Discover the Higgsfield integration that Claude Code actually has access to (MCP, supported API, or existing project tooling). Inspect the real tool schema, model availability, reference image support, output formats, account permissions and credit costs. Do not invent endpoints, tool names, flags or credentials. A connected ChatGPT plugin does not establish access inside Claude Code.
3. Prefer a reference capable image model with portrait output and credible photographic still life. Select based on available quality and cost, not model hype. Record model, settings, asset ID and reference IDs. Do not assume every tool supports negative prompts, seeds or batch generation.
4. Check whether a local renderer is already installed. Prefer existing HTML/CSS and Playwright/Chromium, or an equivalent installed renderer capable of exact PNG output. Do not create a web application, database, dashboard or service. If no renderer is available, make a minimal local solution only if permitted; otherwise deliver layout specs and report the blocker.
5. Locate the official brand assets. Use the actual logo only, never ask a model to redraw it. If missing, use a plain text `Trimio` label in a neutral licensed font and note the missing asset. If the existing brand palette differs, retain its official logo and reconcile the proposed editorial palette rather than rebranding the application.
6. State the actual cost and production limits before starting any billable or credit consuming operation. This file authorizes no new purchases, subscriptions, API spending or unapproved credit use. If no approved credit budget exists or costs cannot be established, complete all local copy, layouts and prompt files without generation and report exactly what authorization or connection is needed. Never bypass authentication or use browser automation without permission.

### 2.2 Generation order and budget

Use staged production. The full catalog is specified below, but do not generate it all upfront.

- **Stage A: style calibration.** S01, S03 and C01 slide 01. At most three initial candidate images, only within an explicitly approved credit budget. If C01/01 is generated, derive S01 from it when suitable rather than paying for a duplicate. Compare images and select one approved visual reference. The reference guides lighting, palette, lens feel and materials, not identical composition.
- **Stage B: pilot release pack.** Finish S01, S02 and C01 (six slides). C01/02 and C01/04 are typography only and require no image generation. Reuse an approved hero image only where the crop and message make sense. Finish exports, captions and QA before increasing scope.
- **Stage C: remaining catalog.** S03 through S05 and C02 (six slides). Unlock after the pilot is visually approved and any additional credits authorized. Organic performance can inform the release order; do not pretend you have measured performance if none was supplied.

For each new photograph, generate one candidate first. Retry at most once per failed image within the authorized budget. If the second attempt fails, simplify the composition or use a local typography alternative, mark the substitution and move on. Do not silently downgrade an entire campaign. Do not batch spend simply because a model supports it. Record actual credits if known; otherwise mark unknown and stop before additional costs.

Default release goal: five static posts, two six slide carousels, 17 final feed images, seven captions, seven alt text groups, a manifest and one QA report. A smaller approved pilot is a valid partial completion, not a finished full catalog.

### 2.3 Output and permissions

Do not publish to Instagram, access customer data, collect credentials, change the app, purchase services or use unlicensed assets. Use only owned or authorized references. No fabricated reviews, personal transaction data, user stories, bank statements, screenshots, savings claims or invented functionality. Do not promise automatic cancellation, account scanning or guaranteed savings. Check current product assets before making any additional feature claims. Review current platform disclosure requirements for synthetic media before publishing; do not conceal required labels.

## 3. Art direction and layout system

### 3.1 Proposed editorial palette

| Role | Hex | Use |
|---|---|---|
| Forest | #20372D | Primary dark field, brand resolution |
| Ivory | #EDEBE1 | Primary light field, paper, warm space |
| Charcoal | #252822 | Text, backgrounds, contrast |
| Terracotta | #A4493B | One focal number or warning on light backgrounds |
| Soft sage | #C4D0B9 | Optional light text and secondary graphic marks on dark backgrounds |

Use a dominant colour and a supporting neutral. Terracotta is an accent, not a default text colour; verify contrast. Avoid bright fintech gradients, glassmorphism, gratuitous shadows and excessive greens. Photographic tones can vary naturally. Do not recolour the official logo without permission.

### 3.2 Photography rules

Premium practical set design, believable materials, subtle surface imperfections, controlled studio shadows, restrained cinematic contrast, elegant asymmetry, intentional negative space. Directional soft light from upper left is the default, with a consistent warm neutral white balance. Choose realistic perspective and plausible contact shadows. Prefer simple striking silhouettes. No people are needed for this initial catalog. No pseudo readable receipt text, fake brands, made up UI, bank logos, stock photo clichés, coins flying through space, crypto icons, oversaturated colours, glossy plastic objects, or generic motivational art.

Use at least three different compositions across the grid: architectural scale, intimate close up and overhead editorial still life. Change framing deliberately, not the underlying visual identity. Photos should look like photographed physical sets rather than plastic computer renders. No claim that generated scenes are actual photographs or customer evidence.

### 3.3 Canvas and typography

- Final canvas: 1080 x 1350 pixels, portrait 4:5, sRGB PNG. If the generator cannot output 4:5, use the nearest suitable portrait ratio and crop intentionally. Never stretch. Generate at sufficient resolution for the final artwork.
- Base safe margins: 88 px left/right, 104 px top, 100 px bottom. Keep critical headline and brand inside x=88..992, y=104..1250. Check any current profile grid crop separately; keep essential cover message central enough to survive a narrower crop.
- Use official fonts if available. Proposed fallback: Manrope for headlines and DM Sans for support, subject to availability and license. Otherwise choose a locally installed, licensed sans serif and record it. Do not download fonts without authorization where required.
- Headline 88 to 112 px, bold, line height around 1.02 to 1.10. Financial numbers 132 to 176 px where they fit; use tabular figures if available. Support 42 to 52 px, line height around 1.2. Labels and footnotes at least 32 px, strong contrast. Adjust only when necessary; rewrite copy rather than shrinking it excessively.
- Use actual text layers rendered locally. Preserve curly apostrophes, euro signs, commas and the approved decimal formatting. Do not use dashes as sentence breaks in audience copy. Do not add a period to numerical values unless required by the sentence.
- Use a single strong alignment per layout. Give the subject or headline enough breathing room. Maximum two primary text groups per slide, excluding a small footer/slide count and essential assumptions.
- Target WCAG 4.5:1 contrast for body and small text as an internal readability benchmark. Avoid text directly over detailed photography. Use a reserved solid field or subtle local scrim if necessary, not a giant gradient. Inspect at 360 px width.
- Footer: small official Trimio logo or approved text label, plus subtle series label or slide count as appropriate. Never place a CTA, logo or footnote outside safe margins. Only the closing conversion slide needs a prominent brand mark.

### 3.4 Layout templates (coordinates in final pixels)

| Template | Layout |
|---|---|
| HERO | Headline x88..992 y160..450; image subject mainly y530..1130; footer y1180..1250. Keep photo negative space in upper third. |
| SIDE | Headline x88..520 y230..760; photo subject x570..980 y350..1080; footer y1180..1250. Use only when text fits. |
| NUMBER | Solid ivory or forest; number x88..992 y420..690; context y280..400; supporting copy y735..980; footer y1180..1250. No generated art. |
| AUDIT | Headline x88..992 y150..350; practical instruction x88..992 y390..620; photograph or graphic y680..1120; footer y1180..1250. |
| CLOSE | Brand promise x88..992 y210..600; minimal photograph or graphic y680..1060; CTA/footer y1130..1250. |

These are working bounds, not mandatory fixed text positions when the actual approved image requires adaptation. Maintain margins and readability. Use no generated art text. Negative space must be described as a real empty region, not merely requested in abstract terms.

## 4. Higgsfield prompt assembly

For each asset marked PHOTO, concatenate the BASE prompt and that asset's specific scene prompt below. Add the negative instruction at the end if the tool lacks a dedicated negative prompt field. If a selected style reference exists and the actual tool supports references, attach it and add: `Reference is for material palette, lighting and photographic treatment only; create the new composition described here.` Do not attach confidential or third party assets without permission.

**BASE PROMPT (copy exactly, then append the scene):**

> Original portrait 4:5 conceptual advertising photograph for a sophisticated financial editorial campaign. A real, carefully art directed physical studio set, tactile paper and believable everyday materials, subtle imperfections, directional soft key light from upper left, physically plausible contact shadows, refined warm neutral colour grading, restrained contrast and delicate photographic grain. Deep forest green, warm ivory, charcoal and occasional muted terracotta accents. Minimal composition, strong silhouette, one immediately legible visual metaphor, natural perspective and precise negative space for later editorial type. Premium independent magazine art direction, not a generic fintech ad. The image is the art layer only. Do not typeset anything. No lettering, numbers, watermarks, logos, interface screens or legible receipt printing. Keep the specified text zone quiet and empty. All important objects inside the intended portrait crop.

**NEGATIVE INSTRUCTIONS:**

> Avoid synthetic plastic textures, overly glossy rendering, corporate stock photography, cartoons, generic AI finance graphics, visual clutter, repeated accidental objects, physically impossible shadows, fake brand logos, random glyphs, excessive depth of field blur, oversaturated gradients, crypto symbols, flying money, luxury cars, people, hands and decorative filler.

Use exact prompts as a starting point, not a reason to ignore quality. Revise scene details only when needed and record what changed. For art with paper, prefer blank paper strips or subtle nonlettered marks, not fabricated transaction records.

## 5. Static posts: complete production catalog

All copy below is final English draft copy. Text in quotation marks is literal overlay copy; quotation marks are not part of the output. Use the actual line breaks given, unless readability needs a minor adjustment. Each static post has one purpose and one primary action.

### S01 | The Price of Forgetting

- Objective: recognition and shares. Layout: HERO. Background: ivory. PHOTO (reuse C01/01 only if suitable).
- Scene prompt: A small closed black leather wallet compressed underneath a monumental vertical stack of neatly layered blank ivory receipt strips, the stack slightly off centre toward the right. Camera at low tabletop level, architectural sense of scale, convincing contact and compression, sparse matte ivory studio background. Keep top 30 percent clean and empty; stack starts below the text zone. Let the exaggerated mass, not flying clutter, communicate pressure.
- Overlay headline: `It’s only €9.99.`
- Supporting line: `Until it keeps renewing.`
- Footer: `Trimio` / `FINANCIAL REALITY 01`.
- Caption: “One small monthly payment can be perfectly reasonable. The problem is when it keeps going after you stop using what you pay for. Before your next renewal, ask whether it still deserves a place in your budget. Know before you pay.”
- Primary CTA: Send this to someone you share subscriptions with. Use in caption if a CTA is needed, not as an additional overlay.
- Alt text: A small black wallet sits under an oversized stack of pale paper receipts. The headline reads “It’s only €9.99.”

### S02 | The Free Trial Trap

- Objective: relatable dry humour and shares. Layout: HERO. Background: forest. PHOTO.
- Scene prompt: An elegant brass mousetrap on a matte warm ivory stone slab, holding one blank pale paper ticket rather than bait. Side view at a slight angle, believable mechanical construction, dark forest studio background, soft directional light catching metal edges. Lower half composition, upper 35 percent empty dark green field. No animals, hands or readable labels. The trap is a metaphor, not an instruction.
- Overlay headline: `Free.` / `Until you forget.`
- Supporting line: none.
- Footer: `Trimio` / `FINANCIAL REALITY 02`.
- Caption: “A trial can be worth trying. An unexpected renewal is a different story. Check whether it renews automatically and put the decision date somewhere you will actually see it. Know before you pay.”
- Primary CTA: Save as a reminder before starting your next trial.
- Alt text: A brass mousetrap holds a blank paper ticket against a dark green background. The headline reads “Free. Until you forget.”

### S03 | The Quiet Leak

- Objective: surprise and saves. Layout: SIDE, or HERO if headline is too large. Background: ivory. PHOTO.
- Scene prompt: A pristine matte ceramic savings vessel with a small discreet opening near its base. A thin folded strip of ivory paper emerges from that opening, gradually accumulating into a precise small pile on the tabletop. A subtle single terracotta thread within the paper suggests a leak. One object, one metaphor, not a damaged wallet or a chaotic scene. Place hero on right side, reserve clear left half for copy, warm cream field, side lighting and realistic ceramics.
- Overlay headline: `Small payments.` / `Big total.`
- Supporting line: `See them together.`
- Footer: `Trimio` / `FINANCIAL REALITY 03`.
- Caption: “A few small recurring payments can be easy to overlook individually. Add them together and look at the monthly total. Then decide which ones are still worth it. The goal is not to cancel everything. It is to spend intentionally.”
- Primary CTA: Save for your next subscription review.
- Alt text: A paper strip emerges from a ceramic savings vessel and gathers into a small pile, suggesting the accumulation of recurring costs.

### S04 | The Renewal Reminder

- Objective: connect the problem to Trimio's reminder proposition. Layout: HERO. Background: forest. PHOTO.
- Scene prompt: A single small brushed brass desk bell beside a sculptural physical calendar with blank turned pages, on an ivory plinth in a dark forest studio. The pages suggest the next day without printed digits. Calm controlled light, realistic materials, understated arrangement, generous empty upper third. No phone or UI. The scene should communicate anticipation, not emergency.
- Overlay headline: `Tomorrow’s payment.` / `Today’s decision.`
- Supporting line: `Know before you pay.`
- Footer: official Trimio mark or text label.
- Caption: “A reminder before a renewal gives you time to decide whether you still want it. Trimio helps you keep track of upcoming subscription payments. Available on Android. Know before you pay.”
- Primary CTA: Discover Trimio via the verified link in bio. If the link cannot be confirmed, omit the link wording and use “Find Trimio on Google Play” only after listing verification.
- Alt text: A brass desk bell stands next to a blank sculptural calendar. The text says “Tomorrow’s payment. Today’s decision.”

### S05 | The Museum of Forgotten Subscriptions

- Objective: humour and brand recognition. Layout: HERO. Background: charcoal. PHOTO.
- Scene prompt: A slightly dusty, blank membership card displayed upright behind a small glass museum vitrine on a pale stone pedestal. One tiny neatly folded blank receipt rests beside it, like an exhibition artifact. Narrow warm spotlight, realistic glass reflections, deep charcoal room, substantial empty upper area for text. No readable museum placards or real logos. A deadpan museum atmosphere, not a horror scene.
- Overlay headline: `You moved on.` / `Your subscription didn’t.`
- Supporting line: none.
- Footer: `Trimio` / `FINANCIAL REALITY 05`.
- Caption: “That service you loved for three weeks. The membership you meant to use again. The trial you barely remember. If you have stopped using a subscription, check whether you are still paying for it. No judgment. Just a little housekeeping.”
- Primary CTA: Share with someone who would recognize this feeling.
- Alt text: A dusty membership card is displayed like a museum artifact beside a folded receipt. The headline contrasts moving on with continuing to pay.

## 6. Carousel C01 | The Price of Forgetting

Six slides, one narrative: small recurring payments accumulate; reviewing them restores choice. This example assumes five distinct subscriptions at €9.99 each per month, unchanged prices, paid continuously for five years. No claim that these costs are typical or that all spending is waste. The second slide works as an independent hook. Use `01/06` through `06/06` in the footer. Do not combine slides into one generated collage.

### C01/01 | Hook | PHOTO | HERO

- Scene prompt: An architectural tower of blank ivory receipt strips weighs down a tiny black leather wallet on a matte warm ivory platform. The tower looks heavy and physically plausible. Low camera perspective, slightly right of centre, no clutter. Reserve the upper 32 percent for a headline on a quiet ivory field. Make scale immediately understandable. May be the same art source as S01 if both compositions work.
- Headline: `It’s only €9.99.`
- Supporting: `Until the months add up.`
- Alt text: A miniature wallet is compressed under a tall stack of receipt paper, illustrating the accumulation of small payments.

### C01/02 | Independent hook | NUMBER | No generation

- Solid forest field, ivory number. Local graphic: twelve restrained sage tick marks, one for each month, below the number. Do not label months if it makes the composition busy.
- Headline: `€119.88`
- Context: `One €9.99 subscription.`
- Supporting: `Twelve months of payments.`
- Small note: `€9.99 × 12`
- Alt text: €9.99 each month adds up to €119.88 over twelve months.

### C01/03 | Escalation | PHOTO | HERO

- Scene prompt: Five distinct sculptural columns of layered blank receipts arranged on a matte ivory architectural platform, each column similar in height, seen at an elegant slight angle. Precisely five columns, separate silhouettes, no wallet needed. Leave upper third clear for the number and headline. Subtle forest reflections and restrained shadows, realistic scale and texture. If exact object count cannot be verified, replace with a locally drawn five column graphic.
- Headline: `€599.40`
- Supporting: `Five subscriptions. One year.`
- Small note: `5 × €9.99 × 12`
- Alt text: Five paper columns illustrate the combined yearly cost of five subscriptions at €9.99 each month, or €599.40.

### C01/04 | Payoff | NUMBER | No generation

- Solid ivory, oversized charcoal number with terracotta accent if contrast passes. Local graphic: five equal horizontal bars representing five identical annual totals. No misleading axis or unequal bar lengths.
- Headline: `€2,997`
- Context: `Five subscriptions. Five years.`
- Supporting: `That’s €49.95 every month.`
- Small note: `Example assumes unchanged prices and continuous payments.`
- Alt text: Five monthly subscriptions at €9.99 each cost €49.95 per month and €2,997 over five years if prices stay unchanged.

### C01/05 | Useful takeaway | Local typography or PHOTO | AUDIT

- Default: ivory typography page, three empty square checkboxes drawn locally. No image generation required. Optional PHOTO if approved: an overhead composition of one blank receipt and a closed leather folio with a pencil, all confined to the lower third; keep upper two thirds quiet for the checklist. Never let the image compromise readability.
- Headline: `Before the next renewal:`
- Checklist: `Do I still use it?` / `Is it worth the price?` / `Would I buy it again today?`
- Supporting: `Keep the ones that earn their place.`
- Alt text: A checklist asks whether you still use a subscription, whether it is worth its price and whether you would buy it again today.

### C01/06 | Resolution | PHOTO or approved reuse | CLOSE

- Scene prompt: One neatly folded ivory paper strip beside a small brushed brass desk bell, carefully placed on a deep forest matte tabletop. Quiet open upper half, soft directional light, delicate warm reflections. No other objects. The scene expresses relief and control, in contrast to the first slide. May reuse S04 artwork only if it reads clearly without the calendar or can be cropped without visual loss.
- Headline: `Know before you pay.`
- Supporting: `Remember your next renewal with Trimio.`
- CTA: `Available on Android.`
- Footer: official Trimio mark or text label. Verify Google Play listing or approved link before adding a store badge or link instruction.
- Alt text: A brass bell and folded paper sit on a green surface, beside the message “Know before you pay.”

### C01 caption (final draft)

It’s only €9.99.

One subscription at that price costs €119.88 a year. Five subscriptions at the same price cost €599.40 a year, or €2,997 over five years if the prices stay the same.

These are example numbers, not an estimate of what the average person spends. Subscriptions can be worth every cent. The point is to know which ones still are.

Save this for your next subscription review.

Know before you pay.

**Primary CTA:** Save. **Secondary CTA:** None; the closing slide provides brand discovery.

### C01 arithmetic QA

Use integer cents (999 cents) or decimal arithmetic, not unrounded floating point. Verify all numbers in artwork, caption, alt text and metadata:

```
999 × 12 = 11988 cents = €119.88
999 × 5 = 4995 cents = €49.95
999 × 5 × 12 = 59940 cents = €599.40
59940 × 5 = 299700 cents = €2,997.00
```

## 7. Carousel C02 | The Sunday Audit

Six slides, actionable checklist. Five to ten minutes is a proposed starting session, not a promise of a complete audit. No suggestion that checking one app store reveals all recurring payments. Use `01/06` through `06/06` in footer. Default four photos maximum; two text pages keep instructions readable and production cheap.

### C02/01 | Hook | PHOTO | HERO

- Scene prompt: Overhead view of an open dark leather folio, several unmarked ivory paper strips and a single pencil on a softly lit warm stone table. The objects occupy the lower half in an intentional diagonal, upper third empty ivory. A calm Sunday morning ritual, not a generic desk stock photo. Restrained composition, no cup or unnecessary decoration.
- Headline: `Still paying for something you forgot?`
- Supporting: `Your Sunday subscription audit.`
- Alt text: A folio, pencil and paper strips suggest a calm weekly subscription review.

### C02/02 | Find payments | PHOTO | AUDIT

- Scene prompt: Tight close up of neatly layered blank statement sheets emerging from a black leather document folio, one paper strip offset from the stack. Matte ivory studio surface, soft shadows, low position, clear upper half. No fake bank data or legible text.
- Headline: `01. Check your statements.`
- Instruction: `Look through recent bank, card and payment service activity for recurring charges. Check older months for annual renewals.`
- Alt text: Blank statement sheets emerge from a folio, illustrating the instruction to review recurring charges and older transactions.

### C02/03 | Find store subscriptions | Local typography | AUDIT | No generation

- Local graphic: simple three step flow using text and thin rules. No fake app UI, no generated smartphone, no unauthorized Google Play logo. Forest field with ivory text.
- Headline: `02. Check app store subscriptions.`
- Instruction: `On Android, open Google Play and look under Payments & subscriptions. Check each Google account you use.`
- Small note: `Direct subscriptions and other stores may not appear here.`
- Alt text: Instructions to review Google Play subscriptions for each relevant Google account and check subscriptions billed elsewhere separately.
- Accuracy: Confirm current navigation before publishing with the official Google Play Help source in section 12. Do not imply uninstalling an app cancels a subscription.

### C02/04 | Search receipts | PHOTO | AUDIT

- Scene prompt: Close view of a single open warm ivory envelope with folded blank receipt strips emerging in a neat fan. Place on muted charcoal or forest surface, lower half only, soft directional light and substantial empty upper field. Realistic paper fibres, no logos or lettering.
- Headline: `03. Search your email.`
- Instruction: `Try “renewal”, “subscription”, “receipt” and “trial”. Check renewal dates and how to manage each service.`
- Alt text: Folded paper receipts emerge from an envelope, illustrating search terms for subscription emails.

### C02/05 | Decide | Local typography | AUDIT | No generation

- Local layout: three distinct editorial rows with small coloured circles plus words, never colour alone. Ivory background, bold charcoal text.
- Headline: `04. Give each payment a verdict.`
- Rows: `KEEP: Still useful.` / `REVIEW: Not sure yet.` / `CANCEL: No longer needed.`
- Supporting: `Check the provider’s terms and confirm cancellation where required.`
- Alt text: Three choices for each subscription: keep useful ones, review uncertain ones and cancel unwanted ones according to the provider’s terms.

### C02/06 | Turn audit into habit | PHOTO or approved reuse | CLOSE

- Scene prompt: A clean ivory paper strip and a small brushed brass bell next to an orderly blank physical calendar on a forest tabletop. Empty upper half, quiet light, tactile paper, restrained composition. Reuse S04 if it passes the crop and copy check. No numbers or invented interface.
- Headline: `05. Remember what renews next.`
- Supporting: `Record your renewal dates. Set reminders before payments are due.`
- CTA: `Know before you pay. Trimio.`
- Alt text: A calendar and brass bell illustrate recording upcoming renewal dates and setting reminders in advance.

### C02 caption (final draft)

A small Sunday habit: check what you are still paying for.

Look through your statements, app store subscriptions and email receipts. Include annual renewals and payments made directly to providers. Decide what to keep, review or cancel.

Deleting an app is not the same as cancelling a subscription billed through Google Play. Check the subscription itself and follow the provider’s cancellation steps where applicable.

Save this checklist for your next review.

Know before you pay.

**Primary CTA:** Save. No claim that Trimio cancels subscriptions for you.

## 8. Captions, hashtags and accessibility

Use the seven approved captions above. For static posts, append their single primary CTA if appropriate; do not stack actions. Add no more than five relevant hashtags as an editorial default, not a claim about a platform limit. Verify any applicable current platform limit before publishing. Hashtags can be in a separate text field for the first comment if preferred. No emoji, no dashes as sentence breaks, no engagement bait, no unverifiable customer anecdotes, no generic motivational filler.

Suggested hashtag groups (rotate by relevance; no reach guarantees):

| Asset | Tags |
|---|---|
| S01 | #Trimio #SubscriptionTracker #MoneyHabits #PersonalFinance #RecurringPayments |
| S02 | #Trimio #FreeTrial #SubscriptionTracker #MoneyHabits #SmartSpending |
| S03 | #Trimio #MoneyManagement #SubscriptionTracker #Budgeting #MoneyHabits |
| S04 | #Trimio #SubscriptionReminder #SubscriptionTracker #AndroidApps #MoneyManagement |
| S05 | #Trimio #SubscriptionManagement #MoneyHabits #RecurringPayments #PersonalFinance |
| C01 | #Trimio #SubscriptionTracker #PersonalFinance #MoneyHabits #Budgeting |
| C02 | #Trimio #SubscriptionAudit #MoneyManagement #SubscriptionTracker #SmartSpending |

Use the supplied alt text per slide; adjust after generation to describe what actually appears. Include essential visible financial figures and instructions, not merely artistic detail. If German posts are commissioned later, localize decimal separators (9,99 €), currency spacing and language throughout artwork, captions and alt text. Do not mix formats in one English carousel. Do not create a second language edition in the initial pilot without approval.

## 9. Implementation and deliverables

Keep it simple. Use existing tools, create a small static template set and render final image files. If implementing with HTML/CSS and Playwright, use fixed 1080 x 1350 CSS pixels with device scale factor 1 for the final export, load local fonts, await font and image readiness, disable animations, and take an exact canvas screenshot. Check actual output dimensions. Do not install dependencies without permission where required. No runtime network requests for fonts or final artwork; store approved assets locally. Make text selectable in the source HTML even though final PNG is flattened. Avoid secrets in manifests or screenshots.

Recommended structure (adapt only when an existing production workspace already provides an equivalent):

```text
trimio-editorial/
  README.md
  brand/                   # approved assets, source and license notes
  prompts/                 # expanded prompts, one per generated image
  art/                     # original downloaded visual assets
  templates/               # minimal reusable layouts
  copy/                    # final overlay, captions, alt text, hashtags
  exports/
    S01.png
    S02.png
    S03.png
    S04.png
    S05.png
    C01/01.png ... 06.png
    C02/01.png ... 06.png
  previews/                # contact sheets for review, never publish these
  manifest.json
  qa.md
  performance.csv
```

Create `copy/content.json` as the single source of truth for approved text and asset mappings. A minimal record example (adapt as needed):

```json
{
  "id": "C01-02",
  "format": "carousel",
  "slide": 2,
  "slide_count": 6,
  "layout": "NUMBER",
  "art_type": "local_graphic",
  "headline": "€119.88",
  "context": "One €9.99 subscription.",
  "support": "Twelve months of payments.",
  "footnote": "€9.99 × 12",
  "export": "exports/C01/02.png",
  "alt_text": "€9.99 each month adds up to €119.88 over twelve months."
}
```

Include all text fields, not just this example. For each publication store its caption, hashtags and primary CTA once, not repeated across slide records. Manifest records should include asset ID, source prompt path, reference ID if used, provider/model, generation settings, actual credit cost if available, generation status, local art path, license/source notes, export path, resolution, QA status and blocker if any. Record local graphics as such rather than implying Higgsfield generated them. For the pilot and full set, create a contact sheet of final exports to evaluate feed cohesion. Do not substitute the contact sheet for individual publishable images.

## 10. Quality gates and failure handling

### Before generation: concept score

Score 0 to 5 on each criterion, multiply by weight/5 and sum out of 100. This is editorial judgment, not a predicted Instagram score.

| Criterion | Weight |
|---|---:|
| First impression and immediate hook | 25 |
| Clarity and usefulness | 20 |
| Originality and memorability | 20 |
| Share or save relevance | 15 |
| Fit with Trimio | 10 |
| Production efficiency | 10 |

Proceed at 80 or above only, with no criterion below 3/5. Otherwise revise the scene or copy once before spending. A typography alternative is acceptable if stronger. Do not inflate scores to justify a weak design.

### After generation and rendering: mandatory QA

- [ ] Every required PNG exists, opens and has actual 1080 x 1350 dimensions, correct colour appearance and no stretching.
- [ ] Inspect each full resolution image and its 360 px wide preview; verify readability, contrast, line breaks, margins, clipping and punctuation. Check profile thumbnail crop for covers.
- [ ] Check the actual photographs for impossible object intersections, odd shadows, unwanted extra objects, pseudo text, watermarks and unlicensed branding. Review each visual, not only filenames or generation status.
- [ ] Confirm C01 financial calculations with integer cents. Check that the assumptions are visible on slide 04 and stated in its caption. Do not imply savings are guaranteed.
- [ ] Confirm all Android and Trimio product claims against official references and actual approved brand assets. No fabricated interface or feature.
- [ ] Check C01 and C02 slide order, numbering, distinct value on each slide, independent strength of first two slides, consistent margins and overall visual rhythm.
- [ ] Verify captions, single CTA, hashtag selection, alt text and links. Verify final logo is an approved asset or clearly documented plain text fallback.
- [ ] Compare the contact sheet for excessive visual repetition, generic AI aesthetics, colour drift, poor focal points or excessive logo prominence.
- [ ] Record model, source, costs, retries, missing assets and substitutions. Do not mark anything finished if an image or caption is missing.

If a visual fails QA, retry within the authorized limits or use a documented local alternative. If font loading fails, use a verified fallback and rerender. If Higgsfield is inaccessible, produce prompt files, copy, templates and clearly labeled wireframes only. Do not call wireframes finished artwork. If a financial number or product claim is wrong, correct all occurrences before export. If the model cannot preserve composition, simplify the prompt rather than repeatedly spending credits.

## 11. Publishing experiment and business measurement

The goal is relevant audience interest and installs, not follower count alone. The following is an initial experiment, not a promised growth outcome. Assumption: organic publishing and a limited founder time budget. Start with one weekly theme, release the pilot before expanding.

| Week | Publication sequence |
|---|---|
| 1 | S01, C01, S02 (theme: small recurring charges and free trials) |
| 2 | S03, C02 (theme: seeing recurring expenses together) |
| 3 | S05, S04 (theme: forgotten services and upcoming renewals) |
| 4 | Repeat or adapt the strongest theme with genuinely new copy and visuals; do not repost identical work just to hit a quota. |

The seven specified publications are the initial editorial pack, not a full monthly Instagram calendar. If the existing Reels program is active, coordinate topics with it. Suggested sustainable combined mix: two carousels, two Reels and one static post per week only if quality, time and budget allow; otherwise three total publications per week. Stories are outside this production brief. Use the same weekly theme across formats without duplicating every headline.

Create a simple CSV (no analytics dashboard):

```csv
post_id,format,theme,published_at,checkpoint,reach,non_follower_reach,saves,shares,comments,profile_visits,link_taps,attributed_installs,production_minutes,credits,notes
```

Capture results at a consistent seven day checkpoint, optionally a 48 hour early check. Only record metrics actually available. Empty fields mean unavailable, not zero. Distinguish account level link taps and installs from verified post level attribution. If store analytics or tracked campaign links are accessible, record the attribution method and limitations. Do not infer direct conversions from unrelated account totals. Never access analytics without authorization.

Calculate shares/reach, saves/reach and attributable profile visits/reach where available. Compare static against static and carousel against carousel. Report denominators alongside percentages. Use existing median per comparable format if there are at least four reasonably comparable publications; otherwise the pilot establishes a baseline. Seven initial publications cannot prove the best format. Avoid drawing conclusions from tiny reach or one viral post.

**Go:** After at least four comparable publications per format, expand a theme when at least two posts beat the format median by 25% or more on its primary metric (static: shares/reach; carousel: saves/reach), without worsening measurable customer relevance or exceeding the production cap. These are working thresholds, not industry benchmarks.

**Pivot:** If three or four posts have weak response with adequate reach relative to the account baseline, revise the first slide, hook or utility before changing the entire aesthetic. If reach is insufficient, report the sample problem instead of concluding the art failed.

**Stop:** After six comparable attempts without positive audience signals or plausible customer relevance, discontinue that expensive treatment. If production time or credit consumption exceeds the approved cap, stop new generations immediately and switch to local typography or a simpler creative direction.

Premortem: technical risk is inconsistent art and missing integration; invalidate with one reference guided generation and local render. Market risk is beautiful but irrelevant art; invalidate with the pilot's saves/shares and profile activity. Execution risk is endless iteration; cap retries and reuse style assets. Financial risk is paying for visuals that do not lead to acquisition; stage credits and track production cost. Opportunity cost is less immediate video production; the editorial system can reveal useful topics for later Reels. These are reversible experiments, not a commitment to a permanent brand redesign.

## 12. References and verification

Official references checked 14 December 2026. Recheck before any version specific implementation or publishing; do not assume live capabilities from this static brief.

- Higgsfield, first generation guidance (prompt/reference and adjustable generation settings): https://higgsfield.ai/creator-hub/help-center/getting-started/how-do-i-create-my-first-generation
- Higgsfield, image generation overview: https://higgsfield.ai/ai-image
- Higgsfield, official image model API catalog, if using authorized API access: https://open.higgsfield.ai/explore/image
- Google Play Help, managing and cancelling subscriptions, including uninstalling an app not cancelling a Play billed subscription: https://support.google.com/googleplay/answer/7018481?hl=en
- Trimio website candidate, supplied in earlier project context: https://subtrimio.com/ . Confirm availability and official store destination before using public CTA links. Do not guess the package ID or Play Store URL.

No specific Higgsfield model, pricing or account quota is prescribed. Available integration, approved credit budget, exact brand assets, installed renderer, verified store link and current account analytics are unknown at authoring time. Resolve these in preflight; local work should continue whenever possible.

## 13. Start command and completion report

The user may paste the following command into Claude Code after placing this file in the project workspace:

> Read `trimio_higgsfield_editorial_production_v3.md` in full. Execute it as the source of truth for Trimio Instagram static posts and carousels. Start with preflight and the Stage A visual calibration, subject to my approved Higgsfield credit budget. Complete the Stage B pilot pack with final artwork, typesetting, captions, alt text, individual PNG exports, manifest and QA. If generation is blocked, finish all local deliverables and identify the exact blocker. Proceed to Stage C only when the conditions in the brief are met. Do not modify the app, publish, spend unapproved credits or build unnecessary software. Do not just summarize this document. Start now.

At the end of each run, report: (1) completed assets and exact local paths, (2) actual versus intended scope, (3) credits used and remaining authorization if known, (4) QA outcomes and fixes, (5) missing brand or tool assets, (6) next smallest useful action. Report a finished pilot separately from unfinished catalog items. Never invent results or claim future background execution.

**End of specification.**
