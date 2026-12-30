import { useColorScheme } from "react-native";
import { useThemeStore } from "./theme-store";

/* THE LIGHT GROUND IS NO LONGER CREAM, 2026-11-12, the owner's call: a warm
   cream ground has become one of the most recognisable marks of AI generated
   design, and the owner read the app that way. The ground is #F3F5F6 and the
   rules #E2E6E9, both mixed from Ink Navy's own hue (204 degrees) rather than
   taken from a UI kit (Tailwind's gray-100 is #F3F4F6, which the first sheet
   of this change used by accident). Cards are pure white and carry NO outline
   in light: `cardBorder` equals the card, so a card is told from the ground by
   its fill alone, the way a grouped list is on a phone's own settings screen.
   Chips, inputs, plan rows and other controls keep `border`. Dark keeps its
   outline, because there the fill difference alone is too small.
   Measured, not guessed: textMuted 4.55:1 on the new ground and 4.98:1 on a
   card; the category palette passes all five dataviz gates on both.
   Mint now marks good news only: the logo, money a person keeps, and
   something done and fine. __tests__/mint-only-for-good-news.test.js holds
   every place it may appear. DARK FOLLOWS THE SAME RULE: its `primary` and
   active tab were the mint #2F8E71 / #55C6A3, so spinners, the free limit
   meter, the top weekly bar and the active tab were green for no reason.
   They are the light ink now, exactly as light mode draws them in navy, and
   `primaryLight` is a neutral tint rather than a green one. The paragraph
   below about white on dark primary is history: nothing sits on it, and
   ink under white is not a pairing anything uses.

   Trimio brand palette: Ink Navy, Warm White, Soft Mint, with Slate, Warm
   Amber and Muted Coral in supporting roles. The light theme's ground,
   card, rule, ink, slate and mint are the same values the landing page
   uses, so the app and the site read as one product. The intended weighting is
   roughly 60% warm white, 25% ink navy, 10% mint, 5% everything else, so
   mint is an accent and never a workhorse.
 *
 * Two contrast rules keep that palette honest, both measured, not guessed:
 *   - Soft Mint #55C6A3 carries white text at only 2.1:1 and reads as body
 *     text on warm white at 1.9:1. It is never a fill behind white and
 *     never running text on a light ground. It marks things: active tabs,
 *     status pills (navy on mint is 7.0:1), chart series, small signals.
 *   - `primary` is used both as a fill behind white text and as text on a
 *     surface, so it has to work in both directions. Ink Navy does that on
 *     light (14.6:1 under white). On dark, #2F8E71 is the mint that
 *     balances the same way the old violet did, better in fact: 4.0:1
 *     under white and 3.9:1 on the card, against the violet's 4.0 and 3.8.
 *     The bright mint lives in `accent`, where nothing sits on top of it. *
 *   THE QUIET GREY FAILED CONTRAST IN BOTH THEMES, fixed 2026-09-21 by
 *   measuring rather than by looking. `textMuted`, `placeholder` and
 *   `tabBarInactive` all shared one hex per theme, and every one of the six
 *   pairings was under the 4.5:1 floor for text:
 *
 *     light #8B949C  2.85:1 on bg, 2.98:1 on card, 3.08:1 on inputBg
 *     dark  #6E7E88  4.21:1 on bg, 3.77:1 on card, 4.04:1 on the tab bar
 *
 *   The light one was under even the 3:1 large-text and UI floor, so there was
 *   no size at which it became acceptable. It was used in 27 text styles and
 *   12 icons across 19 files, so this was never one screen's bug: it was a
 *   token that cannot carry text being asked to carry text.
 *
 *   NOW light #67717A and dark #8695A0, which clear 4.5:1 against every ground
 *   they actually render on: 4.60 / 4.81 / 4.98 light, 5.73 / 5.14 / 5.51
 *   dark. Chosen as the lightest value that clears the floor on the TIGHTEST
 *   ground in each theme, so muted text stays as quiet as the 60/25/10 palette
 *   weighting wants while still being readable.
 *
 *   `lib/categories.ts` ALSO HOLDS #8B949C, as the `other` category colour,
 *   and it is deliberately NOT changed. That is a dot rather than text, it
 *   belongs to a categorical palette validated on its own adjacency pairlist,
 *   and the calendar legend already answers its 2.98:1 by naming the category
 *   beside the swatch. Changing it would need the adjacency check re-run.
 *
 *   __tests__/theme-contrast.test.js computes these ratios from this file, so
 *   a future edit that reintroduces a failing grey fails in CI rather than
 *   shipping. That is the half that matters: this defect survived months of
 *   looking at the app.
 *
 *   THE LIGHT DANGER COLOUR ALSO FAILED, and it is the worst of the set,
 *   because error text is the text a user most needs to read. `#C4544A` was
 *   recorded in two places as "the text version of coral", and measured it is
 *   4.12:1 on the ground, 4.30:1 on the card and 3.93:1 on `dangerLight`,
 *   which is where an error message actually sits. It was also a FILL behind
 *   white at 11 call sites, and white on it is 4.45:1, so it failed in both
 *   directions at once.
 *   Now `#B8473D`: 4.84 on bg, 5.06 on card, 4.63 on dangerLight, and 5.24
 *   under white. The lightest value that clears 4.5:1 on all four, so the red
 *   stays the same red rather than becoming a different one.
 *   `dangerLight` and `dangerBorder` are untouched, they are grounds not text.
 *
 *   White on DARK `primary` #2F8E71 is 4.02:1, under the 4.5:1 text floor, and
 *   as text on the dark card it is 3.94:1. Neither reaches anybody any more:
 *   since 2026-11-08 NO screen puts text on a primary fill or sets text in
 *   primary. Chosen states fill with `text` and label with `bg`, which in light
 *   is the same Ink Navy and in dark is light ink on near black. What still uses primary is non-text (spinners, refresh
 *   tint, the limit meter, a border, the top weekly bar), where 3:1 is the
 *   floor and 3.94:1 clears it. __tests__/dark-mode-fills.test.js keeps it so.
 *
 * ACTION, the 10 of 60-30-10 (the owner, 2026-12-27: "the call to action
 *   should be more clear", "a brighter colour", "keeping the branding intact").
 *   The ground and cards are the 60, Ink Navy the 30, and Warm Apricot fills
 *   the button a screen wants pressed, the same in both themes. It was Soft
 *   Mint until 2026-12-30, when the owner chose apricot "exclusively for
 *   primary actions". Its label, icon and spinner are `onAction`: navy on
 *   apricot is 8.4:1. Never for a chosen state, a tick or type.
 *   __tests__/one-main-action.test.js keeps it to buttons.
 *
 * ONE ALARM COLOUR, `danger` (coral), the same day. The amber `warning` is
 *   gone: in dark it was almost the button's own colour (2.9 apart, where
 *   coral is 15), so a trial about to charge looked like something to press.
 *   Coral is for what needs somebody soon: a trial with 3 days or less, a
 *   budget from 80%, an error, a delete. Everything else that was amber (the
 *   Premium label, "Verify your email", stars) is ink. Dark coral moved from
 *   #F0857A to #F47878, a little further from apricot: 5.89:1 on the card. */
export const LIGHT = {
  bg: "#F3F5F6",
  card: "#FFFFFF",
  cardBorder: "#FFFFFF",
  border: "#E2E6E9",
  text: "#142B3A",
  textSecondary: "#52616B",
  textMuted: "#67717A",
  primary: "#142B3A",
  primaryLight: "#E7EBEE",
  accent: "#55C6A3",
  accentLight: "#DDF4EC",
  action: "#FFB56B",
  onAction: "#142B3A",
  danger: "#B8473D",
  dangerLight: "#FBEEEC",
  dangerBorder: "#F0CFCA",
  success: "#1F7A62",
  inputBg: "#FFFFFF",
  placeholder: "#67717A",
  tabBar: "#FFFFFF",
  tabBarBorder: "#E2E6E9",
  tabBarActive: "#142B3A",
  tabBarInactive: "#67717A",
  overlay: "rgba(20,43,58,0.55)",
  skeleton: "#E5E9EB",
  skeletonHighlight: "#F0F3F4",
  switchOn: "#142B3A",
  switchOff: "#8A959D",
  switchThumb: "#FFFFFF",
} as const;

export const DARK = {
  bg: "#0E1A22",
  card: "#16242E",
  cardBorder: "#24343E",
  border: "#24343E",
  text: "#F2F1EC",
  textSecondary: "#93A3AD",
  textMuted: "#8695A0",
  primary: "#F2F1EC",
  primaryLight: "#22323C",
  accent: "#55C6A3",
  accentLight: "#16342C",
  action: "#FFB56B",
  onAction: "#142B3A",
  danger: "#F47878",
  dangerLight: "#3A201D",
  dangerBorder: "#5C302B",
  success: "#55C6A3",
  inputBg: "#16242E",
  placeholder: "#8695A0",
  tabBar: "#101E28",
  tabBarBorder: "#24343E",
  tabBarActive: "#F2F1EC",
  tabBarInactive: "#8695A0",
  overlay: "rgba(0,0,0,0.7)",
  skeleton: "#24343E",
  skeletonHighlight: "#2E3F4A",
  switchOn: "#93A3AD",
  switchOff: "#485259",
  switchThumb: "#F2F1EC",
} as const;

/** The navy stage atop sign in and sign up, the same in both themes: it is
 *  the brand, not the theme. `top` and `bottom` are the ends of the art in
 *  assets/brand/stage.png (tools/make-app-marks.py draws the same two), and
 *  the status bar takes `top` on those screens. Measured: `ink` is 12.9:1 on
 *  `top` and 8.7:1 on `bottom`, `lead` 9.3:1 and 6.3:1. */
export const STAGE = {
  top: "#142B3A",
  bottom: "#1B4A4C",
  ink: "#F2F1EC",
  lead: "#C5D0D6",
  /* The glow in the corner and the frosted panels, 2026-12-27. Measured at the
     worst point, the glow at full strength on the stage's lightest colour: lead
     on the glow 4.58:1, ink on glass over the glow 4.98:1. So glass takes ink
     only (lead on it is 3.58:1), and neither may get lighter.
     There is no blur, which is why glass exists only here, over art we drew.
     Over a list, what is behind it decides the contrast and nobody can measure
     that, so the tab bar and the sheets stay solid. */
  glow: ["rgba(85,198,163,0.18)", "rgba(85,198,163,0.10)", "rgba(85,198,163,0.04)", "rgba(85,198,163,0)", "rgba(85,198,163,0)"],
  glass: "rgba(255,255,255,0.10)",
  glassEdge: "rgba(255,255,255,0.16)",
} as const;

/* THE SWITCH TOKENS, 2026-11-12. Android draws a React Native Switch with
   SwitchCompat: the knob is wider than the track and spills onto the card.
   When "on" moved from green to ink the off track stayed textSecondary, only
   2.28:1 from on in light and 2.30:1 in dark, and the dark knob was the card's
   own colour, so its overhang vanished and the switch read as a bitten pill.
   Light: navy on, a grey mixed from navy toward white for off (3.06:1 on the
   card), white knob as Android always draws it; on and off 4.78:1 apart.
   Dark: the knob is the light ink, 14:1 on the card, so the switch is never
   missing; the tracks sit under it, on 3.08:1 from off. On is not the ink
   there because a light knob on a light track disappears.
   __tests__/theme-contrast.test.js holds every one of these numbers. */
export type AppColors = Record<keyof typeof LIGHT, string>;

/* THE TYPE, SPACING AND RADIUS SCALE, 2026-11-07. Until then every screen
   picked its own numbers: 24 font sizes from 8 to 48, 18 corner radii, and 199
   of 212 text styles semibold or heavier, so nothing led because everything
   shouted. That, more than any colour, is what read as assembled rather than
   designed. Screens being redone take their numbers from here; a number off
   the scale is a decision, never a default.

   fontFamily ONLY, no fontWeight: on Android a weight beside a custom family
   can make the system pick a different file, which is how a SemiBold heading
   turns into a faux bold. The weight is in the family name. */
/* COMPLETED 2026-12-27, the owner's design pass: 265 numbers in 38 files still
   went around it. Steps the app already used on purpose got a name (2 between
   two lines of one row, 48 around an empty state, the 24 headline, long
   reading, codes, 12 and 11) and everything else moved to the nearest step.
   __tests__/on-the-scale.test.js fails on a new hand typed one. */
export const space = { xxs: 2, xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
/** `xs` is the cap of a chart column and nothing else. */
export const radius = { xs: 4, s: 8, m: 12, l: 16, pill: 999 } as const;
/** Under the two things that float: the add button and a card over the page. */
export const SHADOW = "#000";
/** For a word that changes weight inside a line. A whole line takes `type`. */
export const font = {
  regular: "Montserrat-Regular", medium: "Montserrat-Medium",
  semibold: "Montserrat-SemiBold", bold: "Montserrat-Bold",
} as const;
export const type = {
  /** The one money figure a screen is about. */
  display: { fontFamily: "Montserrat-SemiBold", fontSize: 40, lineHeight: 48, letterSpacing: -1 },
  /** The headline of a screen with no money figure: the sign in flow. */
  hero: { fontFamily: "Montserrat-Bold", fontSize: 34, lineHeight: 40, letterSpacing: -0.8 },
  /** The headline of a screen already inside the app: the paywall, the tour. */
  headline: { fontFamily: "Montserrat-SemiBold", fontSize: 24, lineHeight: 31, letterSpacing: -0.3 },
  title: { fontFamily: "Montserrat-SemiBold", fontSize: 20, lineHeight: 26, letterSpacing: -0.3 },
  heading: { fontFamily: "Montserrat-SemiBold", fontSize: 16, lineHeight: 22 },
  /** Paragraphs that are read, not scanned: the legal pages, the tour. */
  reading: { fontFamily: "Montserrat-Regular", fontSize: 16, lineHeight: 24 },
  body: { fontFamily: "Montserrat-Regular", fontSize: 15, lineHeight: 21 },
  bodyStrong: { fontFamily: "Montserrat-Medium", fontSize: 15, lineHeight: 21 },
  caption: { fontFamily: "Montserrat-Regular", fontSize: 13, lineHeight: 18 },
  label: { fontFamily: "Montserrat-Medium", fontSize: 13, lineHeight: 18 },
  /** Where 13 does not fit: a calendar cell, a tag. */
  small: { fontFamily: "Montserrat-Medium", fontSize: 12, lineHeight: 16 },
  /** The tab bar only. 11 and not 12, measured: components/CustomTabBar.tsx. */
  tab: { fontFamily: "Montserrat-Medium", fontSize: 11 },
  /** Six characters read at arm's length, typed or read aloud. */
  code: { fontFamily: "Montserrat-SemiBold", fontSize: 32, letterSpacing: 10 },
} as const;
/** Figures in a column line up digit under digit. Montserrat carries tnum. */
export const tabular = { fontVariant: ["tabular-nums"] } as { fontVariant: "tabular-nums"[] };

function useResolvedScheme(): "light" | "dark" {
  const scheme = useColorScheme();
  const mode = useThemeStore((s) => s.mode);
  const resolved = mode === "system" ? scheme : mode;
  return resolved === "dark" ? "dark" : "light";
}

export function useTheme(): AppColors {
  return useResolvedScheme() === "dark" ? DARK : LIGHT;
}

export function useIsDark(): boolean {
  return useResolvedScheme() === "dark";
}
