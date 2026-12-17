// THE SIGNATURE: one closing card, the same on every pilot of experiment E01 (A, B and C), so the
// three compare on their stories and not on their endings. Its sound is the other half, signature()
// in sound.py: the rising two notes land with the headline at +0.10 s, the chord with the lockup at
// +0.50 s. Plain DOM with no three.js, so the typographic pilot can use it too.
// Text sits inside safe_zone.py's clear area: 288 to 1248 down, 65 to 888 across.
// THE ASK (2026-12-17, the owner's yes): the card says it is free and where to get it, because
// under 1% of viewers ever reached the bio link while the ask lived only in the caption.
export const SIG_DUR = 1.9;

const clamp = (x) => Math.min(1, Math.max(0, x));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (p) => 1 - Math.pow(1 - p, 3);

const CSS = `
@font-face { font-family: SigSerif; src: url(type/EBGaramond-700.woff2); font-weight: 700; }
@font-face { font-family: SigSans; src: url(/fonts/Montserrat-SemiBold.ttf); font-weight: 600; }
@font-face { font-family: SigSans; src: url(/fonts/Montserrat-Bold.ttf); font-weight: 700; }
#sig-veil { position: absolute; inset: 0; background: rgba(23,29,27,.86); opacity: 0; z-index: 50; }
#sig { position: absolute; left: 476px; top: 600px; transform: translateX(-50%); width: 780px; text-align: center; z-index: 51; visibility: hidden; }
#sig h1 { margin: 0; font: 700 108px/1.02 SigSerif; color: #F4EBD8; opacity: 0; }
#sig .rule { width: 120px; height: 6px; margin: 44px auto 0; background: #527D73; border-radius: 3px; transform-origin: center; opacity: 0; }
#sig .lock { margin-top: 48px; display: inline-flex; align-items: center; gap: 22px; opacity: 0; }
#sig .lock img { width: 104px; height: 104px; border-radius: 24px; }
#sig .lock div { text-align: left; }
#sig .lock b { display: block; font: 700 64px SigSans; color: #F4EBD8; line-height: 1; }
#sig .lock span { display: block; font: 600 26px SigSans; color: #CFC6B6; margin-top: 8px; }
#sig .ask { margin: 40px auto 0; font: 700 38px/1.2 SigSans; color: #F4EBD8; opacity: 0; }
#sig .ask span { color: #9FC9BC; }
`;

// ask: the closing line; a German episode passes its own ("Kostenlos bei Google Play. Link in der Bio.").
export function mountSignature({ ask = ['Free on Google Play.', 'Link in bio.'] } = {}) {
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const veil = document.createElement('div'); veil.id = 'sig-veil';
  const card = document.createElement('div'); card.id = 'sig';
  card.innerHTML = '<h1>Know before<br>you pay.</h1><div class="rule"></div>'
    + '<div class="lock"><img src="/screen.png" alt=""><div><b>Trimio</b><span>Subscription tracker for Android</span></div></div>'
    + `<div class="ask">${ask[0]} <span>${ask[1]}</span></div>`;
  document.body.append(veil, card);
  const h1 = card.querySelector('h1'), rule = card.querySelector('.rule'), lock = card.querySelector('.lock'), askEl = card.querySelector('.ask');
  // Hidden until set() says otherwise: a cover or a cast still that never calls set() must show none of it.
  return {
    // The fonts load before the first frame, or the opening frames render in a fallback face.
    ready: Promise.all(['700 108px SigSerif', '700 64px SigSans', '600 26px SigSans', '700 38px SigSans'].map((f) => document.fonts.load(f))),
    // s: seconds since the signature began (negative hides it). Returns how far the veil is down,
    // so a 3D page can dim its own frame by the same amount.
    set(s) {
      const v = easeOut(seg(s, 0, 0.4)), a = easeOut(seg(s, 0.1, 0.55)), r = easeOut(seg(s, 0.35, 0.7)), b = easeOut(seg(s, 0.5, 0.95));
      veil.style.opacity = v;
      h1.style.opacity = a; h1.style.transform = `translateY(${(1 - a) * 28}px)`;
      rule.style.opacity = r; rule.style.transform = `scaleX(${r})`;
      lock.style.opacity = b; lock.style.transform = `translateY(${(1 - b) * 22}px)`;
      askEl.style.opacity = b; askEl.style.transform = `translateY(${(1 - b) * 22}px)`;
      card.style.visibility = s < 0 ? 'hidden' : 'visible';
      return v;
    },
  };
}
