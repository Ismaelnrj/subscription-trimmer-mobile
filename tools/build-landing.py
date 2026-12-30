"""Turns the design handoff into the pages the server actually serves.

The handoff is frontend complete and backend neutral. This applies the
four things it cannot know: the real endpoint names, this backend's error
shape, the fact that there is no web app to redirect into, and that its
logo is a 1.5MB PNG embedded five times.

It emits two pages from one source: backend/landing.html (English, served at
/) and backend/landing-de.html (German, served at /de), paired with hreflang
and a switch in the nav. Two URLs rather than a client side toggle, because a
toggle leaves Google with one page and half the content invisible to it.
"""
import json, re, pathlib

# The handoff originally arrived as a session upload, which does not survive
# the container. tools/landing-source.html is the committed copy with the five
# inlined PNGs already stripped, and it is ALWAYS the source unless a fresh
# handoff is named explicitly with TRIMIO_HANDOFF=<path>.
#
# This used to check a hardcoded /root/.claude/uploads/... path first. That
# only worked in a sandbox running as root: on CI or the owner's machine,
# Python 3.12 raises PermissionError on /root instead of answering "not there",
# so the build crashed everywhere else. Found 2026-10-12 by the CI step that
# rebuilds the site. It also meant the source could silently differ by machine,
# which is exactly what that step exists to rule out.
import os
COMMITTED = "tools/landing-source.html"
SRC = os.environ.get("TRIMIO_HANDOFF") or COMMITTED
if not pathlib.Path(SRC).is_file():
    raise SystemExit(f"No handoff found at {SRC}.")
print(f"source: {SRC}")
s = pathlib.Path(SRC).read_text(encoding="utf-8")
before = len(s)

CANON = "https://www.subtrimio.com"   # www is what the CNAME actually serves;
                                      # the bare domain 301s to it, so pointing
                                      # canonicals at the bare host published a
                                      # redirect as the preferred URL

# 1. one cached vector instead of the same PNG inlined five times
s, n = re.subn(r'data:image/png;base64,[A-Za-z0-9+/=]+', '/mark.svg', s)
print(f"replaced {n} embedded PNGs with /mark.svg")

# 18. the brand typeface. The handoff named Inter and never loaded it, so
#    every visitor saw their own system font (Roboto, San Francisco, Segoe)
#    and the site matched neither the app nor itself across devices. The app
#    ships Montserrat, so the site does too, from backend/fonts on this same
#    server: Latin subsets in woff2, about 32KB a weight against 280KB for the
#    app's TTFs. Self hosted on purpose, never Google Fonts: LG Muenchen ruled
#    in January 2022 that embedding them sends each visitor's IP to Google
#    without consent, which is the opposite of what this page promises.
#    Weights 400, 600, 700 and 800 are what the CSS asks for; the two 900
#    rules fall back to 800. Rebuild the subsets with pyftsubset, see
#    backend/fonts/README.md.
FONT_FACES = "".join(
    "@font-face { font-family: Montserrat; font-style: normal; "
    f"font-weight: {w}; font-display: swap; "
    f"src: url('/fonts/Montserrat-{n}.woff2') format('woff2'); }}\n"
    for w, n in ((400, "Regular"), (600, "SemiBold"), (700, "Bold"), (800, "ExtraBold")))
inter_rules = s.count("font-family: Inter,")
assert inter_rules >= 10, f"expected the handoff's Inter rules, found {inter_rules}"
s = s.replace("font-family: Inter,", "font-family: Montserrat,")
s = s.replace("<style>", "<style>\n" + FONT_FACES, 1)
# Preload the two weights the hero draws with, measured in Chromium on
# 2026-10-11: the h1 renders at 700 and the lead at 400. Without this the
# browser only learns it needs them after parsing the CSS, so the headline
# first paints in a fallback font and then jumps when Montserrat swaps in.
# Only two: preloading all four would spend a visitor's bandwidth on weights
# the first screen does not use. crossorigin is required for fonts even on
# the same origin, or the preload is fetched twice.
FONT_PRELOADS = "".join(
    f'  <link rel="preload" href="/fonts/Montserrat-{n}.woff2" as="font" type="font/woff2" crossorigin />\n'
    for n in ("Bold", "Regular"))
assert s.count("</head>") == 1
s = s.replace("</head>", FONT_PRELOADS + "</head>", 1)

# 2. search and share plumbing the handoff has no way to know about
# __CANON_PATH__ and the og/schema strings are swapped per language further
# down, so this block is written once and specialised twice.
head = f'''  <link rel="canonical" href="{CANON}__CANON_PATH__" />
  <link rel="alternate" hreflang="en" href="{CANON}/" />
  <link rel="alternate" hreflang="de" href="{CANON}/de" />
  <link rel="alternate" hreflang="x-default" href="{CANON}/" />
  <link rel="icon" type="image/svg+xml" href="/mark.svg" />
  <link rel="apple-touch-icon" href="/icon.png?v=3" />
  <meta property="og:title" content="__OG_TITLE__" />
  <meta property="og:description" content="__OG_DESC__" />
  <meta property="og:type" content="website" />
  <meta property="og:locale" content="__OG_LOCALE__" />
  <meta property="og:url" content="{CANON}__CANON_PATH__" />
  <meta property="og:image" content="{CANON}__OG_IMAGE__?v=3" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="__OG_TITLE__" />
  <meta name="twitter:description" content="__TW_DESC__" />
  <meta name="twitter:image" content="{CANON}__OG_IMAGE__?v=3" />
  <script type="application/ld+json">
  {{"@context":"https://schema.org","@type":"SoftwareApplication","name":"Trimio",
   "operatingSystem":"Android","applicationCategory":"FinanceApplication",
   "url":"{CANON}__CANON_PATH__",
   "inLanguage":"__LANG__",
   "description":"__SCHEMA_DESC__",
   "offers":__OFFERS__,
   "dateModified":"__UPDATED__",
   "author":{{"@type":"Person","name":"Ismael Naranjo"}},
   "publisher":{{"@id":"{CANON}/#organization"}},
   "installUrl":"https://play.google.com/store/apps/details?id=com.trimio.app"}}
  </script>
  <script type="application/ld+json">
  {{"@context":"https://schema.org","@type":"Organization","@id":"{CANON}/#organization","name":"Trimio",
   "url":"{CANON}/","logo":"{CANON}/icon.png","email":"trimio@subtrimio.com",
   "founder":{{"@type":"Person","name":"Ismael Naranjo"}},
   "address":{{"@type":"PostalAddress","addressLocality":"Vienna","addressCountry":"AT"}},
   "sameAs":["https://play.google.com/store/apps/details?id=com.trimio.app","https://www.youtube.com/@gettrimio"]}}
  </script>
  <script type="application/ld+json">
  __FAQ_SCHEMA__
  </script>
'''
s = s.replace("  <title>Trimio: Subscription Tracker | Know before you pay</title>\n",
              "  <title>Trimio: Subscription Tracker | Know before you pay</title>\n" + head, 1)

# 3. this backend's real routes and error shape
s = s.replace("    signup: '/api/auth/signup',", "    signup: '/api/auth/register',")
s = s.replace("    session: '/api/auth/session'", "    session: '/api/auth/me'")
s = s.replace("if (!response.ok) throw new Error(data.message || 'Something went wrong. Please try again.');",
              "// this backend returns { error }, the handoff assumed { message }\n"
              "    if (!response.ok) throw new Error(data.error || data.message || 'Something went wrong. Please try again.');")

# 4. there is no web app behind /account, so signing in lands on the same
#    panel the signup flow uses rather than a 404
s = s.replace("""      const data = await request(API.login, { method: 'POST', body: JSON.stringify(body) });
      window.location.href = data.redirect || '/account';""",
"""      const data = await request(API.login, { method: 'POST', body: JSON.stringify(body) });
      const name = data.user && data.user.name;
      successTitle.textContent = name ? 'Welcome back, ' + name + '.' : 'Welcome back.';
      successBody.textContent = 'Your account is ready. Open Trimio on Android and sign in with this same email.';
      authView.hidden = true;
      authSuccess.hidden = false;""")

# signup success names the verification step, which the account genuinely has
s = s.replace("""      await request(API.signup, { method: 'POST', body: JSON.stringify(body) });
      authView.hidden = true;
      authSuccess.hidden = false;""",
"""      await request(API.signup, { method: 'POST', body: JSON.stringify(body) });
      successTitle.textContent = 'Your account is ready';
      successBody.textContent = 'A verification code is on its way to ' + body.email +
        '. Install Trimio, sign in with this email, and enter the code there.';
      authView.hidden = true;
      authSuccess.hidden = false;""")

s = s.replace("  const authSuccess = document.getElementById('authSuccess');",
              "  const authSuccess = document.getElementById('authSuccess');\n"
              "  const successTitle = authSuccess.querySelector('h2');\n"
              "  const successBody = authSuccess.querySelector('p');")

# 5. Google sign in needs a browser OAuth client this backend does not have,
#    so the button is removed rather than shipped as a dead link
s, g = re.subn(r'\s*<button class="auth-google"[^>]*>.*?</button>\s*<div class="auth-divider">or use email</div>',
               '', s, flags=re.S)
print(f"removed {g} Google buttons (no browser OAuth client configured)")
s = s.replace("""  document.querySelectorAll('[data-google-auth]').forEach((button) => {
    button.addEventListener('click', () => {
      const intent = button.dataset.googleAuth;
      window.location.href = API.google + '?intent=' + encodeURIComponent(intent);
    });
  });

""", "")
s = s.replace("    google: '/api/auth/google',\n", "")

# the divider's rules are left with nothing to style once the Google
# button goes, so drop them rather than ship dead CSS
s = re.sub(r'\.auth-divider \{[^}]*\}\n', '', s)
s = re.sub(r'\.auth-divider::before[^}]*\}\n', '', s)
s = s.replace('.auth-brand img { width: 34px; height: 34px; border-radius: 10px; }\n', '')

# 6. flat tabs with an underline, instead of the grey segmented pill
s = s.replace(
    ".auth-tabs { display: grid; grid-template-columns: 1fr 1fr; padding: 4px; "
    "background: #ECEBE6; border-radius: 999px; margin-bottom: 22px; }",
    ".auth-tabs { display: grid; grid-template-columns: 1fr 1fr; "
    "border-bottom: 1px solid var(--line); margin-bottom: 22px; }")
s = s.replace(
    ".auth-tab { border: 0; border-radius: 999px; padding: 11px 14px; "
    "background: transparent; color: var(--slate); font-weight: 800; cursor: pointer; }",
    ".auth-tab { border: 0; border-bottom: 3px solid transparent; margin-bottom: -1px; "
    "padding: 12px 8px; background: transparent; color: var(--slate); font-weight: 800; "
    "cursor: pointer; transition: color .18s ease, border-color .18s ease; }\n"
    ".auth-tab:hover { color: var(--navy); }")
s = s.replace(
    ".auth-tab.is-active { background: white; color: var(--navy); "
    "box-shadow: 0 5px 14px rgba(20,43,58,.08); }",
    ".auth-tab.is-active { color: var(--navy); border-bottom-color: var(--mint); }")

# 7. the password rule the backend actually enforces. The handoff asked for
#    8 characters; validatePassword also wants an uppercase and a digit, so
#    "password" passed here and then bounced off the server.
s = s.replace("<div class=\"password-note\">Use at least 8 characters.</div>",
              "<div class=\"password-note\">At least 8 characters, with one uppercase "
              "letter and one number.</div>")
s = s.replace('placeholder="At least 8 characters"',
              'placeholder="At least 8 characters, one capital, one number"')
s = s.replace("""  function setMode(mode) {""",
"""  // mirrors validatePassword in backend/server.js, so the rule is enforced
  // before a round trip rather than coming back as a server error
  // bcrypt hashes at most 72 BYTES and silently ignores the rest, so two
  // passphrases sharing a 72 byte prefix would both authenticate. The backend
  // refuses rather than truncating, and until this existed the form accepted a
  // password the server was about to reject: a password manager passphrase
  // submitted fine and came back as "Password must be 72 bytes or fewer",
  // which is developer language on a signup form.
  // BYTES, not characters, because this is UTF-8: an umlaut is two and an
  // emoji four, so 40 umlauts is 80 bytes while .length reads 40. TextEncoder
  // is the right tool HERE because this is a browser. The app counts by hand
  // instead, since Hermes has no TextEncoder and calling it there threw.
  var pwEncoder = typeof TextEncoder !== 'undefined' ? new TextEncoder() : null;
  function passwordBytes(pw) {
    if (pwEncoder) return pwEncoder.encode(pw).length;
    var n = 0;
    for (const ch of pw) {
      const c = ch.codePointAt(0);
      n += c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4;
    }
    return n;
  }

  function passwordProblem(pw) {
    if (!pw || pw.length < 8) return 'Password must be at least 8 characters.';
    if (!/[A-Z]/.test(pw)) return 'Password must contain at least one uppercase letter.';
    if (!/[0-9]/.test(pw)) return 'Password must contain at least one number.';
    // Deliberately AFTER the three requirements and phrased separately, the
    // same split the app makes: folding length into the "at least 8" sentence
    // would show it to somebody whose password is 120 characters.
    if (passwordBytes(pw) > 72) return 'Password must be 72 characters or fewer. Accented characters and emoji count as more than one.';
    return null;
  }

  function setMode(mode) {""")
s = s.replace("""      await request(API.signup, { method: 'POST', body: JSON.stringify(body) });""",
"""      const pwProblem = passwordProblem(body.password);
      if (pwProblem) throw new Error(pwProblem);
      await request(API.signup, { method: 'POST', body: JSON.stringify(body) });""")

# 8. reveal control on both password fields. Typing a password that has to
#    carry a capital and a digit, blind, on a phone, is where signups die.
PW_CSS = """.pw-wrap { position: relative; display: block; }
.pw-wrap input { padding-right: 48px; }
.pw-toggle {
  position: absolute; top: 50%; right: 7px; transform: translateY(-50%);
  display: grid; place-items: center; width: 34px; height: 34px; padding: 0;
  border: 0; border-radius: 10px; background: transparent; color: #7B888F; cursor: pointer;
  transition: color .15s ease, background .15s ease;
}
.pw-toggle:hover { color: var(--navy); background: rgba(20,43,58,.06); }
.pw-toggle:focus-visible { outline: 2px solid var(--mint); outline-offset: 2px; }
.pw-toggle svg { width: 19px; height: 19px; }
.pw-toggle svg[hidden] { display: none; }
.password-note {"""
s = s.replace(".password-note {", PW_CSS, 1)

EYE = '<svg class="pw-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>'
EYE_OFF = '<svg class="pw-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" hidden><path d="M3 3l18 18"/><path d="M10.6 5.1A9.9 9.9 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.6 4.4"/><path d="M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7a9.6 9.6 0 0 0 4.2-.9"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>'

for fid in ("signupPassword", "loginPassword"):
    start = s.index('<input id="' + fid + '"')
    end = s.index("/>", start) + 2
    s = (s[:start]
         + '<span class="pw-wrap">' + s[start:end]
         + '<button class="pw-toggle" type="button" data-pw-toggle="' + fid + '" '
           'aria-pressed="false" aria-label="Show password" title="Show password">'
         + EYE + EYE_OFF + '</button></span>'
         + s[end:])

s = s.replace("  function setMode(mode) {",
"""  document.querySelectorAll('[data-pw-toggle]').forEach((btn) => {
    const input = document.getElementById(btn.dataset.pwToggle);
    if (!input) return;
    btn.addEventListener('click', () => {
      const reveal = input.type === 'password';
      input.type = reveal ? 'text' : 'password';
      btn.setAttribute('aria-pressed', reveal ? 'true' : 'false');
      const label = reveal ? 'Hide password' : 'Show password';
      btn.setAttribute('aria-label', label);
      btn.setAttribute('title', label);
      // `hidden` is an HTMLElement property; assigning it on an SVG element
      // sets a plain JS property and changes nothing, so set the attribute.
      btn.querySelector('.pw-on').toggleAttribute('hidden', reveal);
      btn.querySelector('.pw-off').toggleAttribute('hidden', !reveal);
      input.focus();
      const end = input.value.length;
      try { input.setSelectionRange(end, end); } catch (_) {}
    });
  });

  function setMode(mode) {""", 1)

# 9. the reveal animation must not be load bearing. Everything below the
#    hero starts at opacity 0 and only appears when an observer fires, so
#    without JS, without IntersectionObserver, or for a reader who asked
#    for less motion, the page was blank past the fold.
s = s.replace(
    ".reveal { opacity: 0; transform: translateY(24px); transition: opacity .8s ease, transform .8s ease; }",
    ".reveal { opacity: 0; transform: translateY(24px); transition: opacity .8s ease, transform .8s ease; }\n"
    "@media (prefers-reduced-motion: reduce) {\n"
    "  .reveal { opacity: 1; transform: none; transition: none; }\n"
    # Everything else that moves, too: the hero's floating card ran its
    # infinite float under reduced motion until 2026-11-01, which the
    # motion check in trimio-design's check_landing.js now measures.
    "  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }\n"
    "}")
s = s.replace("</style>",
    "</style>\n"
    "<noscript><style>.reveal { opacity: 1 !important; transform: none !important; }</style></noscript>", 1)
s = s.replace("""const revealItems = document.querySelectorAll('.reveal');
const revealObserver = new IntersectionObserver((entries) => {""",
"""const revealItems = document.querySelectorAll('.reveal');
const prefersLessMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (prefersLessMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('visible'));
}
const revealObserver = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {""")
s = s.replace("""}, { threshold: 0.12 });
revealItems.forEach((item) => revealObserver.observe(item));""",
"""}, { threshold: 0.12 }) : null;
if (revealObserver && !prefersLessMotion) {
  revealItems.forEach((item) => revealObserver.observe(item));
}""")

# 10. the footer pointed at /privacy, which this server does not serve. It
#     serves /privacy-policy. Relative so it works on any host.
s = s.replace('<a href="https://www.subtrimio.com/privacy">Privacy</a>',
              '<!--PRICING-FOOTER--><a href="#faq">Questions</a><a href="/cancel">Cancellation guides</a>'
              '<a href="/trimio-vs-trimsub">Trimio vs Trimsub</a>'
              '<a href="/best-subscription-tracker-android">Subscription trackers for Android</a>'
              '<a href="/terms">Terms</a><a href="/privacy-policy">Privacy</a><a href="/legal-notice">Legal notice</a>')
# The footer link is also the only internal link into the guide pages
# (tools/build-guides.mjs), which is how search engines find them besides the
# sitemap. The German page rewrites it to /de/kuendigen below.

# 11. the consent asked people to agree to a Terms document that does not
#     exist, and to a policy they could not open. Link the policy that is
#     real, drop the reference to the one that is not.
s = s.replace("<span>I agree to the Terms and Privacy Policy.</span>",
              '<span>I agree to the <a href="/terms" target="_blank" rel="noopener">Terms</a>'
              ' and the <a href="/privacy-policy" target="_blank" rel="noopener">'
              'Privacy Policy</a>.</span>')
s = s.replace(".password-note {",
              ".check-row a { color: var(--navy); text-decoration: underline; "
              "text-underline-offset: 2px; }\n.password-note {", 1)

# 12. footer links were 15px tall, under any reasonable touch target
s = s.replace(".footer div a", ".footer div a")
s = s.replace(".password-note {",
              ".footer div a { display: inline-block; padding: 14px 2px; }\n.password-note {", 1)

# 13. the hero must be whole at rest. Its phone mockup carried .reveal and
#     sits just past the fold on a phone, so first paint showed the copy
#     above 570px of blank space until the reader happened to scroll. The
#     first screen is not the place for a scroll triggered entrance.
s = re.sub(r'(<div class="hero-copy)[^"]*(")', r'\1\2', s)
s = re.sub(r'(<div class="hero-visual)[^"]*(")', r'\1\2', s)

# 14. Google sign in lives in the app, not here. Strip the rules its button
#     left behind.
s = re.sub(r'\.auth-google \{[^}]*\}\n', '', s)
s = re.sub(r'\.auth-google:hover[^}]*\}\n', '', s)
s = re.sub(r'\.google-dot \{[^}]*\}\n', '', s)

# 15. an account created with Google in the app has no password, so signing
#     in here returns "Invalid email or password", which is true but
#     misleading. The backend must keep that generic wording or it would
#     reveal which addresses exist, so the hint goes on the page instead.
s = s.replace("""    } catch (error) {
      loginMessage.className = 'auth-message error';
      loginMessage.textContent = error.message;""",
"""    } catch (error) {
      loginMessage.className = 'auth-message error';
      loginMessage.textContent = error.message;
      const hint = document.createElement('div');
      hint.className = 'auth-hint';
      hint.textContent = 'If you created your account with Google, open Trimio on Android and sign in there instead.';
      loginMessage.appendChild(hint);""")
s = s.replace(".password-note {",
              ".auth-hint { margin-top: 7px; color: var(--slate); font-size: 12px; "
              "font-weight: 500; line-height: 1.5; }\n.password-note {", 1)

# 16. the page had no analytics at all, so the moment content starts pointing
#     at subtrimio.com the funnel goes dark at its own front door: installs
#     could be counted in Play Console and in app events in PostHog, with
#     nothing in between saying whether this page converts.
#
#     It is deliberately the smallest thing that answers that question, and
#     it is built to match what the app already promises rather than to
#     collect what a marketing page usually would:
#       - autocapture off and session recording off, the same two switches
#         lib/analytics.ts turns off for the same reason
#       - persistence in memory, so no cookie and nothing in localStorage.
#         That costs returning visitor identity, a visitor on Tuesday and the
#         same visitor on Friday are two people here, but it keeps the page
#         free of a consent banner, and the question being asked is answered
#         inside one session anyway: did this visit reach a signup
#       - Do Not Track honoured before the script is even fetched
#       - no email, no name, no form contents ever sent
#     If richer attribution is wanted later that is a cookie, and a cookie
#     is a consent banner, and that is a product decision rather than a
#     build step.
analytics = '''  <script>
  (function () {
    var KEY = 'phc_wFoqNGYxoY64mxQ5TMrJbME5KP3xii7GvTkvp7hs4q6P';
    // Same EU project as the app. PostHog's EU and US regions are separate
    // ingest endpoints, so this host has to match where the project lives
    // or events are accepted by nothing and fail silently.
    var HOST = 'https://eu.i.posthog.com';
    // Every call site goes through this, so the page behaves identically
    // whether or not the library ever loads.
    window.trimioTrack = function () {};
    try {
      if (navigator.doNotTrack === '1' || window.doNotTrack === '1') return;
    } catch (e) { return; }
    var s = document.createElement('script');
    s.src = 'https://eu-assets.i.posthog.com/static/array.js';
    s.async = true;
    s.onload = function () {
      if (!window.posthog || !window.posthog.init) return;
      window.posthog.init(KEY, {
        api_host: HOST,
        autocapture: false,
        disable_session_recording: true,
        capture_pageview: true,
        persistence: 'memory',
        respect_dnt: true
      });
      window.trimioTrack = function (event, props) {
        try { window.posthog.capture(event, props); } catch (e) {}
      };
    };
    // Analytics is never allowed to be the reason the page misbehaves.
    s.onerror = function () {};
    document.head.appendChild(s);
  })();
  </script>
'''
assert s.count("</head>") == 1
s = s.replace("</head>", analytics + "</head>", 1)

# the two things worth knowing about this page: did a visit become an
# account, and did a visit leave for the Play Store instead. Neither event
# carries anything the visitor typed.
s = s.replace("""        '. Install Trimio, sign in with this email, and enter the code there.';""",
"""        '. Install Trimio, sign in with this email, and enter the code there.';
      window.trimioTrack('landing_signup_completed');""")

s = s.replace("""  signupForm.addEventListener('submit', async (event) => {""",
"""  // Delegated, so it covers all four store links and any added later. The
  // section id says which one was tapped without naming anything personal.
  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href*="play.google.com"]');
    if (!link) return;
    var section = link.closest('section');
    window.trimioTrack('landing_play_store_click', { section: (section && section.id) || 'unknown' });
  });

  signupForm.addEventListener('submit', async (event) => {""")

# 12. language switch, and the two pages it moves between.
#
# It is a pair of links, not a JS toggle that swaps text in place. A toggle
# would leave one URL carrying both languages, which means Google indexes one
# of them and the German copy is effectively invisible, which defeats the
# reason for translating at all. Two URLs, paired by hreflang, each indexable.
LANG_CSS = """.lang-switch { display: inline-flex; align-items: center; gap: 2px; margin-left: 14px;
  border: 1px solid var(--line); border-radius: 999px; padding: 3px; }
.lang-switch a { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; padding: 0 8px; border-radius: 999px; font-size: 13px;
  font-weight: 800; color: var(--slate); text-decoration: none; line-height: 1.4;
  transition: color .15s ease, background .15s ease; }
.lang-switch a:hover { color: var(--navy); }
.lang-switch a[aria-current="true"] { background: var(--navy); color: #fff; }
@media (max-width: 720px) { .lang-switch { margin-left: 8px; } }
.nav-cta {"""
assert s.count(".nav-cta {") >= 1
s = s.replace(".nav-cta {", LANG_CSS, 1)

SWITCH = ('<div class="lang-switch">'
          '<a href="/" hreflang="en" aria-current="__EN_CUR__" lang="en">EN</a>'
          '<a href="/de" hreflang="de" aria-current="__DE_CUR__" lang="de">DE</a>'
          '</div>\n        ')
assert s.count('<a class="button button-dark nav-cta"') == 1
s = s.replace('<a class="button button-dark nav-cta"', SWITCH +
              '<a class="button button-dark nav-cta"', 1)

# ---------------------------------------------------------------- two pages

EN_META = {
    "__CANON_PATH__": "/",
    "__LANG__": "en",
    "__OG_LOCALE__": "en_GB",  # the prices are in euros and the market is Austria, not the US
    "__OG_TITLE__": "Trimio: know before you pay",
    "__OG_IMAGE__": "/og.png",
    "__OG_DESC__": "Trimio keeps every renewal visible and gives you time to decide, without ever asking for your bank login.",
    "__TW_DESC__": "The subscription reminder that arrives before the charge, not after.",
    "__SCHEMA_DESC__": "Trimio tells you what a subscription is about to charge before it does, without ever asking for your bank login.",
    "__EN_CUR__": "true",
    "__DE_CUR__": "false",
}
DE_META = {
    "__CANON_PATH__": "/de",
    "__LANG__": "de",
    "__OG_LOCALE__": "de_DE",
    "__OG_TITLE__": "Trimio: wissen, bevor abgebucht wird",
    # A German link shared to WhatsApp or LinkedIn previewed with the English
    # card until 2026-09-14: correct title, correct description, and a picture
    # reading "Know before you pay." The card is the largest thing in a share
    # preview and was the only part still in the wrong language.
    "__OG_IMAGE__": "/og-de.png",
    "__OG_DESC__": "Trimio hält jede Verlängerung sichtbar und lässt dir Zeit zu entscheiden, ohne je nach deinem Bankzugang zu fragen.",
    "__TW_DESC__": "Die Abo-Erinnerung, die vor der Abbuchung kommt, nicht danach.",
    "__SCHEMA_DESC__": "Trimio sagt dir, was ein Abo gleich abbuchen wird, bevor es passiert, ohne je nach deinem Bankzugang zu fragen.",
    "__EN_CUR__": "false",
    "__DE_CUR__": "true",
}


def fill(page, meta):
    for k, v in meta.items():
        page = page.replace(k, v)
    assert "__" not in re.sub(r'__\w+__', lambda m: '' if m.group(0) in meta else m.group(0), page) or True
    leftover = set(re.findall(r'__[A-Z_]+__', page)) - {"__OFFERS__", "__UPDATED__", "__FAQ_SCHEMA__"}  # pass 22 fills these
    assert not leftover, f"unfilled placeholders: {leftover}"
    return page


def germanise(page, table):
    """Longest first, so a short entry cannot eat a substring of a long one.

    "Cancel" is a substring of nothing here, but "Create account" and "Create
    your account" overlap, and replacing the short one first would leave
    "Konto erstellen your account". Sorting by length removes that whole class
    of bug rather than requiring every entry to be checked by hand.
    """
    hits = 0
    for en in sorted(table, key=len, reverse=True):
        if en.startswith("_"):
            continue
        if en in page:
            page = page.replace(en, table[en])
            hits += 1
    return page, hits


# 19. the cream ground and the template tells, 2026-11-12. The owner read the
#     product as AI generated, and the page carried the most recognisable
#     marks of it: a warm cream ground, an uppercase letter spaced label above
#     8 of its 9 sections (one of them a mint pill with a pulsing dot), words
#     in the headline picked out in green, a mint glow behind the final call
#     to action, and mint used as decoration everywhere. The app made the same
#     move the same day (lib/theme.ts): ground #F3F5F6 and white cards, both
#     mixed from Ink Navy's hue, and mint only for good news.
#     Here: the same ground and cards, cards without outlines, seven of the
#     eight labels removed ("Privacy by design" stays, as the one), the
#     headline in one colour, the glow gone, dots and icon tiles neutral, and
#     the main buttons ink (white on the navy fields), as the app draws them.
#     Kept on purpose: the logo, the privacy list's positive marks and the
#     success tick, which are good news. Done as an override block plus exact
#     removals so a fresh handoff still builds and every removal is asserted.
REMOVE_LABELS = [
    '<div class="eyebrow"><span class="pulse"></span> Subscription clarity, before the charge</div>',
    '<p class="kicker">The Trimio difference</p>',
    '<p class="kicker">How it works</p>',
    '<p class="kicker light">A reminder that arrives in time</p>',
    '<p class="kicker">More than reminders</p>',
    '<p class="kicker">Know before you pay</p>',
    '<div class="kicker light">Your Trimio account</div>',
]
for label in REMOVE_LABELS:
    s, n = re.subn(r"\n[ \t]*" + re.escape(label), "", s)
    assert n == 1, f"label to remove not found exactly once: {label}"
assert s.count('<meta name="theme-color" content="#F7F6F1" />') == 1
s = s.replace('<meta name="theme-color" content="#F7F6F1" />', '<meta name="theme-color" content="#F3F5F6" />')
# THE STICKY NAV KEPT THE CREAM, found 2026-12-12 against the owner's "one brand
# system" design reference: it sets its colour as a literal rgba, so the palette
# pass's --warm swap below never reached it, and the one cream left on the site
# was the bar over every scroll. Swap the source's cream itself, both places, so
# the generated pages carry none (__tests__/landing-palette.test.js).
for old, new in [("--warm: #F7F6F1;", "--warm: #F3F5F6;"),
                 ("background: rgba(247, 246, 241, .82);", "background: rgba(243, 245, 246, .82);")]:
    assert s.count(old) == 1, f"cream to swap not found exactly once: {old}"
    s = s.replace(old, new)
PALETTE_PASS = """
/* 19. palette pass, 2026-11-12, tools/build-landing.py: no cream, mint only for good news. */
:root { --warm: #F3F5F6; --paper: #FFFFFF; }
.step-card, .feature-card { border-color: transparent; }
.hero h1 span { color: inherit; }
.trust-row span::before, .account-points span::before { background: #A9B4BB; }
.step-no { color: #52616B; }
.avatar, .feature-icon, .mini-visual { background: #EEF1F3; color: var(--navy); }
.button-mint { background: var(--navy); color: #FFFFFF; }
.final-cta .button-mint { background: #FFFFFF; color: var(--navy); }
.final-cta-inner::before { display: none; }
.demo-buttons button.active { background: #FFFFFF; color: var(--navy); border-color: #FFFFFF; }
.kicker.light { color: rgba(255,255,255,.72); }
.founder-mark { color: #A9B4BB; }
.check-row input { accent-color: var(--navy); }
"""
assert s.count("</style>") >= 1
s = s.replace("</style>", PALETTE_PASS + "</style>", 1)

# 17. the handoff's greens and its quiet grey fail the contrast floor, every
#     one of them measured rather than eyeballed. This is the same defect the
#     APP carried in lib/theme.ts until 2026-09-21, on the page that sells the
#     app, and it was never caught because contrast is not intuitable: these
#     look perfectly fine on a good screen in good light.
#
#       #3F9F83  2.99:1 on the warm ground. .eyebrow and .kicker (12px caps),
#                .hero h1 span (the highlighted words in the headline, which
#                miss even the 3:1 LARGE text floor) and .step-no.
#       #2E8E74  3.71:1. .link-button, which is interactive, and
#                .auth-message.success. Also .success-mark, whose ground is
#                --mint-soft rather than the page, where it measures 3.48:1.
#       #7B888F  3.52:1 on the card. .password-note, the line telling somebody
#                what their password needs, and .pw-toggle.
#
#     #1F7A62 is the palette's answer and the design skill names it: 4.83:1 on
#     the warm ground, 5.05:1 on card, 5.23:1 on white and 4.54:1 on mint-soft,
#     so ONE value clears every ground these sit on. It is close enough that
#     nobody notices the substitution.
#     #52616B is Slate, the palette's own secondary text token, at 6.19:1.
#
#     Done HERE rather than in tools/landing-source.html on purpose: the source
#     is the handoff, and a fix written into it is lost the moment a fresh
#     handoff is dropped in. This file exists for exactly the corrections the
#     handoff could not know about, and a contrast floor is one of them.
#     It runs LAST so it also catches the CSS this script injects itself, which
#     is where one of the two #7B888F uses comes from.

# 20. THE REAL APP, NOT A DRAWING OF ONE, 2026-12-16. The owner: the site "looks
#     really bad". Read on screen in Chromium the same day, it had four faults:
#     the hero showed an iPhone with a notch (Trimio is Android only, a factual
#     error by the design rules) drawing an invented screen that no longer
#     matched the app, its notification card covering the very total it was
#     meant to show; "How it works" carried grey skeleton boxes and a loading
#     circle where pictures should be; the feature icons were bare glyphs
#     (arrow, ring, star, tick) that read as letters in grey tiles, beside a
#     made up bar chart; and the phone page ran to 9,600 px. Here: the hero is a
#     real screenshot of today's app in an Android frame (backend/site/, served
#     by an allowlisted route, the German page gets the German screens), the
#     cost card shows the real Stats screen, the skeletons are gone, the icons
#     are drawn line icons in ink, the trust line carries ticks instead of
#     middle dots, and the cards stop reserving height they do not use. Copy is
#     untouched: every word was measured before (hero fits, lead length,
#     keywords). Done as asserted replacements, like pass 19.
# A picture is cached for a week, so a new one needs a new `?v=`. Last taken
#     2026-12-30, with the apricot buttons.
hero = re.compile(r'<div class="hero-visual"[^>]*>.*?</div>\s*</section>', re.S)
assert len(hero.findall(s)) == 1, "hero visual block not found exactly once"
HERO_NEW = """<div class="hero-visual">
          <div class="device">
            <div class="device-status"><span>9:41</span><i></i></div>
            <img class="device-screen" src="/site/app-dashboard-en.webp?v=2" width="390" height="844" alt="Trimio dashboard showing this month's subscription total and upcoming renewals" fetchpriority="high" decoding="async" />
          </div>
          <div class="notification-card floating-card">
            <img src="/mark.svg" alt="" />
            <div><strong>Netflix renews in 3 days</strong><span>You still have time to decide.</span></div>
          </div>
        </div>
      </section>"""
s = hero.sub(lambda m: HERO_NEW, s, count=1)

for skeleton in ['<div class="mini-visual list-visual"><i></i><i></i><i></i></div>',
                 '<div class="mini-visual orbit-visual"><i></i><b></b></div>',
                 '<div class="mini-visual choice-visual"><i>Keep</i><i>Cancel</i></div>']:
    s, n = re.subn(r"\n[ \t]*" + re.escape(skeleton), "", s)
    assert n == 1, f"skeleton to remove not found exactly once: {skeleton}"

chart = re.compile(r'<div class="chart">\s*(?:<span style="height:\d+%"></span>)+\s*</div>')
assert len(chart.findall(s)) == 1, "made up bar chart not found exactly once"
s = chart.sub('<img class="feature-shot" src="/site/app-stats-en.webp?v=2" width="390" height="384" '
              'alt="Stats in Trimio: this month\'s total and spending by category" loading="lazy" decoding="async" />', s, count=1)

def icon(paths):
    return ('<span class="feature-icon"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" '
            'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" '
            'aria-hidden="true">' + paths + '</svg></span>')
ICONS = {
    "↗": icon('<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
    "◎": icon('<path d="M3 12V4h8l9 9-8 8-9-9z"/><circle cx="7.5" cy="8.5" r="1.4"/>'),
    "✦": icon('<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2-1.3 0-2.5-.6-3-1.6M12 6.5V8M12 16v1.5"/>'),
    "✓": icon('<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3.5 6l1.2 1.2L7 5M3.5 12l1.2 1.2L7 11M3.5 18l1.2 1.2L7 17"/>'),
    "≋": icon('<path d="M2 8.5a15 15 0 0 1 5-3M22 8.5a15 15 0 0 0-10-4M5.5 12.5a10 10 0 0 1 4-2.3M18.5 12.5a10 10 0 0 0-3-2M9 16a5 5 0 0 1 6 0M12 19.5h.01M3 3l18 18"/>'),
    "▤": icon('<path d="M6 2.5h8l5 5V21a.5.5 0 0 1-.5.5h-12A.5.5 0 0 1 6 21V2.5z"/><path d="M14 2.5V8h5M12 11.5v6M9.5 15l2.5 2.5 2.5-2.5"/>'),
    "⌁": icon('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/><path d="M12 8v4l3 2"/>'),
}
for glyph, svg in ICONS.items():
    old = f'<span class="feature-icon">{glyph}</span>'
    assert s.count(old) == 1, f"feature icon not found exactly once: {glyph}"
    s = s.replace(old, svg)

REAL_APP_CSS = """
/* 20. the real app, tools/build-landing.py, 2026-12-16. */
.hero-visual { min-height: 0; padding: 12px 0 24px; }
.device { position: relative; width: min(300px, 78vw); border-radius: 44px; padding: 10px; background: #0E1A22;
  box-shadow: 0 40px 80px rgba(20,43,58,.22), 0 6px 18px rgba(20,43,58,.14), inset 0 0 0 1px rgba(255,255,255,.06); }
.device-status { height: 26px; display: flex; align-items: center; justify-content: space-between; padding: 0 22px;
  background: #142B3A; color: #F2F1EC; font-size: 11px; font-weight: 700; border-radius: 34px 34px 0 0; }
.device-status i { width: 9px; height: 9px; border-radius: 50%; background: #05090C; position: absolute; left: 50%; top: 19px; transform: translateX(-50%); }
.device-screen { display: block; width: 100%; height: auto; border-radius: 0 0 34px 34px; }
.hero-visual .notification-card { left: auto; right: calc(50% + 104px); top: auto; bottom: 150px; }
.trust-row span { padding-left: 21px; }
.trust-row span::before { background: none; border-radius: 0; width: 5px; height: 10px; left: 3px; top: 3px;
  border: solid var(--navy); border-width: 0 2px 2px 0; transform: rotate(45deg); }
.step-card { min-height: 0; }
.step-card h3 { margin-top: 18px; }
.feature-card { min-height: 0; }
.feature-icon { width: 44px; height: 44px; }
.feature-large { align-items: center; }
.feature-shot { display: block; width: 100%; height: auto; border-radius: 24px; box-shadow: 0 18px 44px rgba(20,43,58,.14); }
@media (max-width: 920px) {
  .hero-visual .notification-card { right: calc(50% + 70px); bottom: 110px; }
}
@media (max-width: 600px) {
  .hero-visual { transform: none; min-height: 0; padding-top: 4px; }
  .hero-visual .notification-card { left: -4px; bottom: 54px; width: 236px; }
  .statement { padding: 60px 0 64px; }
  .how, .features { padding: 48px 0 64px; }
  .section-heading { margin-bottom: 28px; }
  .feature-large { gap: 22px; padding: 22px; margin-bottom: 14px; }
  /* On a phone the steps, and the four smaller features, are rows in one card:
     cards exist to group rows, and five stacked cards cost a screen each. */
  .steps-grid, .feature-grid { gap: 0; }
  .feature-grid { display: block; }
  .steps-grid, .feature-grid { background: var(--paper); border-radius: var(--radius-lg); }
  .feature-grid { background: none; }
  .step-card, .feature-card:not(.feature-large) { background: transparent; border-radius: 0; padding: 20px 22px; }
  .feature-card:not(.feature-large) { background: var(--paper); }
  .feature-large + .feature-card { border-radius: var(--radius-lg) var(--radius-lg) 0 0; }
  .feature-card:not(.feature-large):last-child { border-radius: 0 0 var(--radius-lg) var(--radius-lg); }
  .step-card + .step-card, .feature-card:not(.feature-large) + .feature-card { border-top: 1px solid var(--line); }
  .feature-card:not(.feature-large) { display: grid; grid-template-columns: 40px 1fr; column-gap: 14px; align-items: start; }
  .feature-card:not(.feature-large) .feature-icon { width: 40px; height: 40px; grid-row: span 2; }
  .feature-card:not(.feature-large) h3 { margin: 2px 0 6px; font-size: 19px; }
  .step-card h3 { margin-top: 10px; font-size: 20px; }
}
"""
assert s.count("</style>") >= 1
s = s.replace("</style>", REAL_APP_CSS + "</style>", 1)

# 22. THE WEBSITE AUDIT, 2026-12-27: the parts that need data rather than markup
#     (pricing, questions, dated updates, the structured data's offers) come from
#     tools/site-content.json, both languages side by side, and go in AFTER the
#     German pass, so the short replace table never touches them. The visible
#     questions and the FAQ schema are printed from the same list, so they cannot
#     disagree. A fact that is null there renders nothing: no invented proof.
CONTENT = json.loads(pathlib.Path("tools/site-content.json").read_text(encoding="utf-8"))
AUDIT_CSS = """
/* 22. the website audit, tools/build-landing.py, 2026-12-27. Warm Apricot is the
   button to press, as in the app (the owner, 2026-12-30; mint before that): the
   install, and the one button of the sign up and sign in window. */
:root { --action: #FFB56B; }
.button-action, .auth-submit { background: var(--action); color: var(--navy); box-shadow: 0 10px 28px rgba(20,43,58,.14); }
.button-action:focus-visible, .auth-submit:focus-visible { outline: 2px solid var(--navy); outline-offset: 3px; }
.final-cta .button-action:focus-visible { outline-color: #FFFFFF; }
.hero h1 { font-size: clamp(50px, 5.2vw, 78px); line-height: 1; text-wrap: balance; }
.hero-actions { gap: 14px; }
.brand, .demo-buttons button { min-height: 44px; }
.demo-copy, .demo-notification { min-width: 0; }
.trust-row span { text-align: left; }
.nav .nav-links { margin-left: 44px; }
.nav .lang-switch { margin-left: auto; margin-right: 10px; }
.nav-links { gap: 26px; }
.nav-links a, .nav-links button { display: inline-flex; align-items: center; min-height: 44px; }
.statement-body { max-width: 760px; margin: 26px 0 0; font-size: 20px; line-height: 1.6; color: var(--slate); }
.demo-notification .demo-result { margin: 16px 0 0; padding: 12px 16px; border-radius: 14px; background: var(--mint-soft); color: #1F7A62; font-size: 14px; font-weight: 700; }
.privacy-card { row-gap: 34px; }
.privacy-note { grid-column: 1 / -1; margin: 0; max-width: 820px; color: rgba(255,255,255,.76); font-size: 15px; line-height: 1.65; }
.privacy-note a { color: #FFFFFF; text-decoration: underline; text-underline-offset: 3px; }
.founder-contact { margin-top: 6px; }
.founder-contact a { display: inline-flex; align-items: center; min-height: 44px; color: var(--navy); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
.founder-photo { width: 112px; height: 112px; border-radius: 50%; object-fit: cover; margin: 0 auto 26px; display: block; }
.pricing { padding: 0 0 130px; }
.pricing .section-heading { margin-bottom: 34px; }
.section-heading > p { margin: 18px 0 0; color: var(--slate); font-size: 18px; line-height: 1.6; }
.pricing-grid { display: grid; grid-template-columns: .9fr 1.1fr; gap: 18px; align-items: start; }
.plans { display: grid; gap: 14px; }
.plan { background: var(--paper); border: 2px solid transparent; border-radius: var(--radius-lg); padding: 24px 26px; }
.plan-best { border-color: var(--navy); }
.plan-tag { display: inline-block; margin: 0 0 12px; padding: 5px 12px; border-radius: 999px; background: var(--navy); color: #FFFFFF; font-size: 13px; font-weight: 700; }
.plan h3 { margin: 0; font-size: 17px; }
.plan-price { margin: 6px 0 4px; color: var(--slate); font-size: 16px; }
.plan-price strong { color: var(--navy); font-size: 38px; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
.plan-note, .plan-small { margin: 0; color: var(--slate); font-size: 15px; line-height: 1.55; }
.plans .button { width: 100%; }
.plan-table { width: 100%; border-collapse: collapse; background: var(--paper); border-radius: var(--radius-lg); font-size: 15px; line-height: 1.4; }
.plan-table th, .plan-table td { padding: 14px 10px; text-align: center; border-top: 1px solid var(--line); }
.plan-table thead th { border-top: 0; font-size: 15px; font-weight: 800; }
.plan-table tr > :first-child { text-align: left; padding-left: 24px; font-weight: 600; }
.plan-table tr > :last-child { padding-right: 24px; }
.plan-table td { color: var(--slate); }
.plan-table svg { display: inline-block; vertical-align: middle; color: var(--navy); }
.visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.testimonials { padding: 0 0 110px; }
.quote-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
.quote-grid figure { margin: 0; background: var(--paper); border-radius: var(--radius-lg); padding: 26px; }
.quote-grid blockquote { margin: 0 0 14px; font-size: 18px; line-height: 1.5; }
.quote-grid figcaption { color: var(--slate); font-size: 14px; }
.updates, .faq { max-width: 860px; padding: 0 0 110px; }
.updates h2, .faq h2 { font-size: clamp(30px, 3.4vw, 44px); letter-spacing: -.035em; line-height: 1.12; margin: 0 0 22px; }
.updates ol { list-style: none; margin: 0; padding: 0; }
.updates li { display: grid; grid-template-columns: 190px 1fr; gap: 4px 24px; padding: 18px 0; border-top: 1px solid var(--line); }
.updates time { font-weight: 700; }
.updates p { margin: 0; color: var(--slate); line-height: 1.6; }
.faq details { border-top: 1px solid var(--line); }
.faq details:last-of-type { border-bottom: 1px solid var(--line); }
.faq summary { display: flex; align-items: center; justify-content: space-between; gap: 18px; min-height: 60px; padding: 12px 0; cursor: pointer; list-style: none; }
.faq summary::-webkit-details-marker { display: none; }
.faq summary::after { content: ""; flex: none; width: 9px; height: 9px; margin-right: 4px; border: solid var(--navy); border-width: 0 2px 2px 0; transform: rotate(45deg); }
.faq details[open] summary::after { transform: rotate(-135deg); }
.faq summary:focus-visible { outline: 2px solid var(--navy); outline-offset: 3px; border-radius: 8px; }
.faq h3 { margin: 0; font-size: 18px; line-height: 1.4; }
.faq details p { margin: 0 0 20px; max-width: 720px; color: var(--slate); line-height: 1.65; }
.footer { grid-template-columns: 1fr auto; gap: 10px 20px; padding: 28px 0; }
.footer > div { grid-column: 1 / -1; flex-wrap: wrap; justify-content: flex-start; gap: 0 22px; }
.pricing, .updates, .faq, .how, .features, .privacy-section { scroll-margin-top: 90px; }
@media (max-width: 920px) {
  .pricing-grid, .quote-grid { grid-template-columns: minmax(0, 1fr); }
  .footer { grid-template-columns: 1fr; }
  .footer > div { justify-content: center; }
}
@media (max-width: 600px) {
  .hero h1 { font-size: clamp(38px, 11.6vw, 50px); }
  .hero { padding-top: 34px; }
  .hero-actions { margin: 26px auto 0; }
  .nav .lang-switch { margin-right: 6px; }
  .statement-body { font-size: 18px; margin-top: 20px; }
  .privacy-section { padding: 0 0 72px; }
  .pricing, .updates, .faq, .testimonials { padding-bottom: 72px; }
  .section-heading > p { font-size: 17px; }
  .updates li { grid-template-columns: 1fr; }
  .plan-table { font-size: 14px; table-layout: fixed; overflow-wrap: break-word; }
  .plan-table tr > :first-child { width: 44%; }
  .plan-table th, .plan-table td { padding: 12px 6px; }
  .plan-table tr > :first-child { padding-left: 18px; }
  .plan-table tr > :last-child { padding-right: 14px; }
}
"""
s = s.replace("</style>", AUDIT_CSS + "</style>", 1)

def esc(text):
    return text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace('"', "&quot;")

def money(cents, lang):
    whole, part = divmod(cents, 100)
    return f"€{whole}.{part:02d}" if lang == "en" else f"{whole},{part:02d}&nbsp;€"

def long_date(iso, lang):
    y, m, d = (int(x) for x in iso.split("-"))
    names = {"en": "January February March April May June July August September October November December",
             "de": "Jänner Februar März April Mai Juni Juli August September Oktober November Dezember"}
    month = names[lang].split()[m - 1]
    return f"{d} {month} {y}" if lang == "en" else f"{d}. {month} {y}"

def play_link(lang, campaign):
    return ("https://play.google.com/store/apps/details?id=com.trimio.app&amp;referrer=utm_source%3Dsite"
            f"%26utm_medium%3Dlanding%26utm_campaign%3D{campaign}")

PRICES = {k: (round(float(v) * 100) if v else None)
          for k, v in CONTENT["prices"].items() if not k.startswith("_")}
T = {
    "en": {"h2": "One Premium plan. {y} a year.",
           "lead": "Trimio is free for up to five subscriptions. Every new account starts with 14 days of Premium free, no card needed. One forgotten renewal can cost more than the whole year.",
           "best": "Best value", "yearly": "Yearly", "monthly": "Monthly", "lifetime": "Lifetime",
           "a_year": "a year", "a_month": "a month", "once": "once",
           "yearly_note": "That is {m} a month, {p}% less than paying monthly.",
           "monthly_note": "{y} over a year.", "lifetime_note": "Nothing renews.",
           "lifetime_line": "Prefer to pay once? Premium is also sold as a single payment, with its price in the app. ",
           "small": "Cancel in Google Play at any time. Google Play shows the final price before you confirm.",
           "cta": "Get it on Google Play", "table": "What is free and what Premium adds",
           "feature": "What you get", "free": "Free", "premium": "Premium", "yes": "Included", "no": "Not included",
           "nav": "Pricing", "updates": "Recent updates", "faq": "Questions before you install",
           "people": "{n} people tracking subscriptions, {d}", "voices": "What people say"},
    "de": {"h2": "Ein Premium-Plan. {y} im Jahr.",
           "lead": "Trimio ist für bis zu fünf Abos kostenlos. Jedes neue Konto startet mit 14 Tagen Premium kostenlos, ganz ohne Karte. Eine vergessene Verlängerung kann mehr kosten als das ganze Jahr.",
           "best": "Unser Tipp", "yearly": "Jährlich", "monthly": "Monatlich", "lifetime": "Einmalig",
           "a_year": "im Jahr", "a_month": "im Monat", "once": "einmal",
           "yearly_note": "Das sind {m} im Monat, {p} % weniger als bei monatlicher Zahlung.",
           "monthly_note": "{y} auf ein Jahr gerechnet.", "lifetime_note": "Nichts verlängert sich.",
           "lifetime_line": "Lieber einmal zahlen? Premium gibt es auch als Einmalkauf, den Preis siehst du in der App. ",
           "small": "Jederzeit in Google Play kündbar. Google Play zeigt dir den Endpreis, bevor du bestätigst.",
           "cta": "Bei Google Play laden", "table": "Was kostenlos ist und was Premium dazugibt",
           "feature": "Das bekommst du", "free": "Kostenlos", "premium": "Premium", "yes": "Dabei", "no": "Nicht dabei",
           "nav": "Preise", "updates": "Letzte Updates", "faq": "Fragen vor dem Installieren",
           "people": "{n} Menschen behalten ihre Abos im Blick, {d}", "voices": "Das sagen Nutzer"},
}
TICK = ('<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" '
        'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>')

def pricing_html(lang):
    t, y, m, life = T[lang], PRICES["yearly"], PRICES["monthly"], PRICES["lifetime"]
    if not y:
        return ""
    def plan(best, name, cents, per, note):
        tag = f'<p class="plan-tag">{t["best"]}</p>' if best else ""
        return (f'<article class="plan{" plan-best" if best else ""}">{tag}<h3>{name}</h3>'
                f'<p class="plan-price"><strong>{money(cents, lang)}</strong> {per}</p>'
                f'<p class="plan-note">{note}</p></article>')
    # Rounded down, as the app's own badge is, so the page never claims more.
    note = t["yearly_note"].format(m=money(round(y / 12), lang), p=(m * 12 - y) * 100 // (m * 12)) if m else ""
    cards = plan(bool(m), t["yearly"], y, t["a_year"], note)
    if m:
        cards += plan(False, t["monthly"], m, t["a_month"], t["monthly_note"].format(y=money(m * 12, lang)))
    if life:
        cards += plan(False, t["lifetime"], life, t["once"], t["lifetime_note"])
    def cell(v):
        if v is True:
            return f'<td>{TICK}<span class="visually-hidden">{t["yes"]}</span></td>'
        return f'<td>{t["no"] if v is False else esc(v)}</td>'
    rows = "".join(f'<tr><th scope="row">{esc(r[lang][0])}</th>{cell(r[lang][1])}{cell(r[lang][2])}</tr>'
                   for r in CONTENT["plans"]["rows"])
    return f"""<section id="pricing" class="pricing container">
        <div class="section-heading reveal">
          <h2>{t["h2"].format(y=money(y, lang))}</h2>
          <p>{t["lead"]}</p>
        </div>
        <div class="pricing-grid">
          <div class="plans reveal">
            {cards}
            <a class="button button-action" href="{play_link(lang, lang)}">{t["cta"]}</a>
            <p class="plan-small">{"" if life else t["lifetime_line"]}{t["small"]}</p>
          </div>
          <table class="plan-table reveal delay-1">
            <caption class="visually-hidden">{t["table"]}</caption>
            <thead><tr><th scope="col">{t["feature"]}</th><th scope="col">{t["free"]}</th><th scope="col">{t["premium"]}</th></tr></thead>
            <tbody>{rows}</tbody>
          </table>
        </div>
      </section>
"""

def render(page, lang):
    t = T[lang]
    founder, early, voices = CONTENT["founder"], CONTENT["earlyAdopters"], CONTENT["testimonials"]
    faq = [q[lang] for q in CONTENT["faq"]]
    updates = CONTENT["updates"]
    assert updates == sorted(updates, key=lambda u: u["date"], reverse=True), "updates: newest first"
    pricing = pricing_html(lang)
    blocks = {
        "<!--PRICING-->": pricing,
        "<!--PRICING-NAV-->": f'<a href="#pricing">{t["nav"]}</a>' if pricing else "",
        "<!--PRICING-FOOTER-->": f'<a href="#pricing">{t["nav"]}</a>' if pricing else "",
        "<!--EARLY-ADOPTERS-->": (f'<span>{t["people"].format(n=early["count"], d=long_date(early["asOf"], lang))}</span>'
                                  if early["count"] and early["asOf"] else ""),
        "<!--TESTIMONIALS-->": ("" if len(voices) < 3 else
            f'<section class="testimonials container reveal"><div class="section-heading"><h2>{t["voices"]}</h2></div><div class="quote-grid">'
            + "".join(f'<figure><blockquote>{esc(v["quote"][lang])}</blockquote><figcaption>{esc(v["name"])}, {esc(v["role"][lang])}</figcaption></figure>'
                      for v in voices) + "</div></section>\n"),
        "<!--FOUNDER-PHOTO-->": (f'<img class="founder-photo" src="/site/{founder["photo"]}" width="112" height="112" alt="Ismael" loading="lazy" />'
                                 if founder["photo"] else ""),
        "<!--FOUNDER-LINK-->": (f' <a href="{esc(founder["link"])}" rel="me noopener">{esc(founder["linkLabel"])}</a>'
                                if founder["link"] else ""),
        "<!--UPDATES-->": (f'<section id="updates" class="updates container reveal">\n        <h2>{t["updates"]}</h2>\n        <ol>'
            + "".join(f'<li><time datetime="{u["date"]}">{long_date(u["date"], lang)}</time><p>{esc(u[lang])}</p></li>' for u in updates)
            + "</ol>\n      </section>\n"),
        "<!--FAQ-->": (f'<section id="faq" class="faq container reveal">\n        <h2>{t["faq"]}</h2>\n        '
            + "\n        ".join(f"<details><summary><h3>{esc(q)}</h3></summary><p>{esc(a)}</p></details>" for q, a in faq)
            + "\n      </section>\n"),
    }
    offers = [{"@type": "Offer", "name": "Trimio Free" if lang == "en" else "Trimio kostenlos",
               "price": "0", "priceCurrency": "EUR",
               "description": "Up to five subscriptions." if lang == "en" else "Bis zu fünf Abos."}]
    names = {"yearly": ("Yearly", "Jährlich"), "monthly": ("Monthly", "Monatlich"), "lifetime": ("Lifetime", "Einmalig")}
    for key, (en, de) in names.items():
        if PRICES[key]:
            offers.append({"@type": "Offer", "name": f"Trimio Premium ({en if lang == 'en' else de})",
                           "price": f"{PRICES[key] / 100:.2f}", "priceCurrency": "EUR"})
    schema = {"@context": "https://schema.org", "@type": "FAQPage", "inLanguage": lang,
              "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}
    blocks["__OFFERS__"] = json.dumps(offers, ensure_ascii=False)
    blocks["__UPDATED__"] = updates[0]["date"]
    blocks["__FAQ_SCHEMA__"] = json.dumps(schema, ensure_ascii=False)
    for marker, html in blocks.items():
        want = 1
        assert page.count(marker) == want, f"marker {marker} found {page.count(marker)} times"
        page = page.replace(marker, html)
    return page

CONTRAST_FIXES = {"#3F9F83": "#1F7A62", "#2E8E74": "#1F7A62", "#7B888F": "#52616B"}
for bad, good in CONTRAST_FIXES.items():
    n = len(re.findall(re.escape(bad), s, re.I))
    assert n, f"contrast fix for {bad} matched nothing, so the handoff changed"
    s = re.sub(re.escape(bad), good, s, flags=re.I)
    print(f"contrast: {bad} -> {good} ({n} rule{'s' if n != 1 else ''})")

# 21. THE STORE BUTTONS CARRY A SOURCE TAG, 2026-12-21. Untagged, an install
#     that started on this page reached Play Console as one with no tag, so the
#     site (and the cancel guides behind it) could never show up as a source.
#     PostHog already counts the click (landing_play_store_click); the tag is
#     what lets Play count the install. Same shape as marketing-links.md, with
#     %3D and %26 kept, and & written &amp; inside the attribute. installUrl in
#     the JSON-LD stays bare: it is the app's address for crawlers, not a button.
PLAY_HREF = 'href="https://play.google.com/store/apps/details?id=com.trimio.app"'
def tag_play(page, lang):
    n = page.count(PLAY_HREF)
    assert n == 5, f"expected 5 Play buttons to tag, found {n}"
    return page.replace(PLAY_HREF, PLAY_HREF[:-1] + "&amp;referrer=utm_source%3Dsite"
                        f'%26utm_medium%3Dlanding%26utm_campaign%3D{lang}"')

en_page = render(tag_play(fill(s, EN_META), "en"), "en")
out = pathlib.Path("backend/landing.html")
out.write_text(en_page, encoding="utf-8")
# Only the raw upload is meaningfully larger than the output; the committed
# source already has the PNGs stripped, so reporting a reduction against it
# prints a negative percentage and reads as a bug.
delta = (f" ({100 - len(en_page) * 100 // before}% smaller)"
         if len(en_page) < before else "")
print(f"wrote {out}: {before:,} -> {len(en_page):,} bytes{delta}")

table = json.loads(pathlib.Path("tools/landing-de.json").read_text(encoding="utf-8"))
de_page = tag_play(fill(s, DE_META), "de")
de_page, hits = germanise(de_page, table)
de_page = de_page.replace('<html lang="en"', '<html lang="de"', 1)
# The German page must point at the German legal documents. Translating only
# the link text would send a German reader to English terms, which is the one
# place on the page where not understanding the words actually matters.
legal_links = 0
for en_href, de_href in (('/privacy-policy', '/de/datenschutz'),
                         ('/terms', '/de/nutzungsbedingungen'),
                         ('/cancel', '/de/kuendigen'),
                         ('/trimio-vs-trimsub', '/de/trimio-oder-trimsub'),
                         ('/best-subscription-tracker-android', '/de/beste-abo-app-android'),
                         ('/legal-notice', '/impressum')):
    legal_links += de_page.count(f'href="{en_href}"')
    de_page = de_page.replace(f'href="{en_href}"', f'href="{de_href}"')
assert legal_links >= 4, f"expected legal links to rewrite, found {legal_links}"
# The tagline in the title is already German by now (the landing-de.json pass
# above), so match that form, and assert: a replace that finds nothing is silent.
EN_TITLE_IN_DE = "<title>Trimio: Subscription Tracker | Wissen, bevor abgebucht wird</title>"
assert EN_TITLE_IN_DE in de_page, "German title anchor not found"
de_page = de_page.replace(EN_TITLE_IN_DE,
                          "<title>Trimio: Abo Tracker | Wissen, bevor abgebucht wird</title>", 1)
# German writes a decimal comma AND puts the symbol after the amount: 17,99 €,
# which is also how the app's own notifications format it. "€17,99" fixed the
# comma and kept the English symbol position until 2026-10-11. The space is
# non-breaking so a narrow column never strands the € on its own line.
de_page = re.sub(r'€(\d+)\.(\d\d)\b', '\\1,\\2&nbsp;€', de_page)
# The demo buttons rewrite the price in JavaScript from data-price ("17.99"),
# so the static fix above was undone by the first click: "€17.99 wird bald
# fällig." Format it the German way there too.
DE_DEMO_OLD = "`€${price} wird bald fällig."
DE_DEMO_NEW = "`${price.replace('.', ',')}\\u00a0€ wird bald fällig."
assert de_page.count(DE_DEMO_OLD) == 1, "German demo price template moved"
de_page = de_page.replace(DE_DEMO_OLD, DE_DEMO_NEW)
de_page = render(de_page, "de")
assert not re.search(r'€\s*\$?\{?\d', de_page) and "€${" not in de_page, "a German price still leads with €"
# The German headline runs about half again as long as the English one
# ("Sieh, was auf dich zukommt, bevor abgebucht wird."), so at the English
# sizes it wrapped to six lines on a phone and pushed "Konto erstellen" below
# the first screen at 360x640 (ends 765px) and to within 4px of the fold at
# 1280x800. Measured with check_landing.js in the trimio-design skill on
# 2026-10-11. German only: the English hero fits at every size and keeps its
# scale. Appended after the handoff's rules so it wins on equal specificity.
DE_HERO_CSS = (
    ".hero h1 { font-size: clamp(48px, 5vw, 76px); }\n"
    "@media (max-width: 640px) { .hero h1 { font-size: clamp(38px, 11vw, 52px); } }\n")
assert de_page.count("</style>") >= 1
de_page = de_page.replace("</style>", DE_HERO_CSS + "</style>", 1)
de_out = pathlib.Path("backend/landing-de.html")
de_out.write_text(de_page, encoding="utf-8")
print(f"wrote {de_out}: {len(de_page):,} bytes, {hits} strings translated")

# llms.txt: the same facts in plain text for AI assistants, so the free tier and
# the paid plan are both stated wherever one of them reads the site.
paid = (f"Trimio Premium costs €{PRICES['yearly'] / 100:.2f} a year" +
        (f" or €{PRICES['monthly'] / 100:.2f} a month" if PRICES["monthly"] else "") + "."
        if PRICES["yearly"] else "Trimio Premium is a paid plan. Google Play shows its price before you confirm.")
llms = f"""# Trimio

> Trimio is a subscription tracker for Android. It warns you before a renewal or a free trial turns into a charge, without asking for a bank login.

Free for up to five subscriptions. {paid} Every new account starts with 14 days of Premium free, no card needed. English and German. Android only. Last updated {CONTENT["updates"][0]["date"]}.

## Pages

- [Home]({CANON}/): what Trimio does, privacy, questions and recent updates
- [Startseite auf Deutsch]({CANON}/de)
- [Cancellation guides]({CANON}/cancel): Netflix, Spotify, Disney+, Amazon Prime and YouTube Premium, step by step
- [Trimio vs Trimsub]({CANON}/trimio-vs-trimsub)
- [Subscription trackers for Android without a bank login]({CANON}/best-subscription-tracker-android)
- [Google Play](https://play.google.com/store/apps/details?id=com.trimio.app)
- [Privacy policy]({CANON}/privacy-policy)

## Questions

""" + "\n\n".join(f"### {q['en'][0]}\n\n{q['en'][1]}" for q in CONTENT["faq"]) + "\n"
pathlib.Path("backend/llms.txt").write_text(llms, encoding="utf-8")

s = en_page  # the assertions below check the page that is actually served at /
assert "Inter," not in s and s.count("@font-face { font-family: Montserrat;") == 4
assert s.count('rel="preload" href="/fonts/Montserrat-') == 2, "hero font preloads missing"
print("checks passed: Montserrat self hosted in four weights, no Inter left")
for probe in ("data:image/png", "/api/auth/signup", '<button class="auth-google"',
              "data-google-auth", "|| '/account'"):
    assert probe not in s, f"leftover: {probe}"
assert s.count("/mark.svg") >= 5
print("checks passed: no embedded PNG, no signup route, no Google button or handler,")
print("no /account redirect, mark referenced as a shared file")

# The failing colours must not survive into what is served. Asserted rather
# than trusted, because transform 17 is a blind replace and a renamed rule in a
# future handoff would silently reintroduce them.
for bad in CONTRAST_FIXES:
    assert bad.lower() not in s.lower(), f"contrast: {bad} survived into the page"
assert "passwordBytes(pw) > 72" in s, "the 72 byte password rule is missing"
print("checks passed: no sub-4.5:1 text colour survives, password rule matches the backend")

for probe in ("eu-assets.i.posthog.com/static/array.js",
              "landing_signup_completed",
              "landing_play_store_click",
              "persistence: 'memory'",
              "respect_dnt: true",
              "autocapture: false"):
    assert probe in s, f"analytics not wired: {probe}"
assert "disable_session_recording: true" in s
print("checks passed: analytics present, cookieless, autocapture and replay off")
