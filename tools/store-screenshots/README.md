# Play Store screenshots

`store-assets/screenshots/{en,de}/` holds the six frames per language uploaded
to Play Console, 1080x1920, 24 bit PNG. Made from the REAL app, rendered by
react-native-web against the real backend on a local PostgreSQL, never drawn or
generated. The recipe for that preview is in docs/history.md ("A SANDBOX CAN
NOW INSTALL, TYPECHECK, RUN JEST AND SEE THE APP"). First set 2026-11-12; the third,
2026-12-30, is build 45 (apricot buttons, coral alarm), same captions and order; the
second set, 2026-11-26, is in the look the app now opens with (the navy stage,
its rings and the mint lens), with larger type, a larger phone and the real
reminder notification on the first frame. The WHOLE phone and the app's whole
screen, tab bar included, at the owner's word on 2026-11-27: a phone running
off the bottom of the frame read as cut off.

One SHOT DAY goes to all three scripts, for example `2027-01-04`: early in a month,
so the calendar has its renewals ahead and Stats has a bar in every week.

1. `demo-accounts.js <lang> <work dir>/token-<lang> <shot day>`: one account per language through
   the real API, catalogue prices that carry a `verified` date only (EUR for
   German, USD for English) plus one custom gym row. Netflix renews in exactly
   three days, the default reminder lead, so the first frame's notification
   ("renews in 3 days", sent today) agrees with the dashboard under it. Then
   mark them verified and Premium in the local database (`is_verified=true`,
   `bonus_premium_until` in the future) so no trial or verify banner shows.
2. `shoot.js <work dir> <lang> <shot day> [web port]`: the raw screens at 390x844,
   3x, into `raw-<lang>-light/` and `raw-<lang>-dark/`, all at once in about 15
   seconds. The backend on port 3000, the web export on 8106. It moves the app's
   clock to 19:42 on the shot day. The paste shot taps the real "Paste email"
   button and types a receipt into the real parser. The notification settings are
   left out: in a browser they show "notifications are off", which a phone with
   them on does not.
3. `compose.js <lang> <work dir> <shot day>`: captions, the notification and its wording
   from `captions.json`, a plain Android phone shown whole (punch hole camera,
   gesture bar, never an iPhone notch), sized to the room under the caption, Montserrat from `assets/fonts`, the stage and lens from
   `assets/brand`. The status bar takes the top colour of each raw screen. The
   notification's text is the app's own (`notifications.reminders.renewTitle`
   and `renewBody`), its date the shot day plus three, in the app's format.

Rules the frames follow: every caption is checked by
`.claude/skills/trimio-design/scripts/check_copy.py` (no dash as punctuation),
every claim matches the code (over 30 guides, no bank login, reminders before
renewals and trial ends), every caption colour passes 4.5:1, and the clock
agrees with the app's greeting. Re-shoot whenever a screen in them changes:
store art showing a fixed bug advertises the bug.
