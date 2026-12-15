/* The purchase screen's decisions, kept apart from its layout so each one can
   be tested against a fake Play product. Phase 1 of the paywall brief
   (2026-12-15): yearly first, the other plans one tap away, and the line under
   the button saying exactly what Google Play will charge and when. Prices,
   product ids, entitlements and the purchase path are untouched. */

export type PlanKey = "monthly" | "yearly" | "lifetime";

/* THE ROLLBACK SWITCH. "all-plans" is the screen as it was (every plan
   listed), kept working with the same disclosure, so going back is this one
   word and an OTA. There is no remote flag service in the app and the brief
   says not to add one for this. */
export type PaywallLayout = "annual-first" | "all-plans";
export const PAYWALL_LAYOUT: PaywallLayout = "annual-first";

export const ALL_PLANS: PlanKey[] = ["yearly", "monthly", "lifetime"];

/* Which rows to draw. `yearlyAvailable` is null while Play has not answered:
   the yearly row then shows its loading placeholder, as before. Once Play has
   answered WITHOUT a yearly plan, hiding the plans that do exist would leave
   nothing to buy, so every plan is shown. */
export function visiblePlans(layout: PaywallLayout, showAll: boolean, yearlyAvailable: boolean | null): PlanKey[] {
  if (layout === "all-plans" || showAll || yearlyAvailable === false) return ALL_PLANS;
  return ["yearly"];
}

type Unit = "DAY" | "WEEK" | "MONTH" | "YEAR";
export type Span = { unit: Unit; count: number };

/* The fields of a RevenueCat package this file reads, so a test can build one
   by hand. On Google Play `defaultOption` is the offer Play will apply to THIS
   account, so a free phase on it is a trial this person is eligible for. */
export type PhaseLike = {
  billingPeriod?: { unit?: string; value?: number } | null;
  billingCycleCount?: number | null;
  price?: { formatted?: string } | null;
} | null | undefined;
export type PackageLike = {
  product: {
    priceString: string;
    defaultOption?: { freePhase?: PhaseLike; introPhase?: PhaseLike; fullPricePhase?: PhaseLike } | null;
  };
} | undefined;

function spanOf(phase: PhaseLike, cycles = 1): Span | null {
  const unit = phase?.billingPeriod?.unit;
  const value = phase?.billingPeriod?.value;
  if (unit !== "DAY" && unit !== "WEEK" && unit !== "MONTH" && unit !== "YEAR") return null;
  if (typeof value !== "number" || !(value > 0)) return null;
  return { unit, count: value * Math.max(1, cycles) };
}

/* WHAT THE LINE UNDER THE BUTTON SAYS, built only from what Play returned.
   null when there is no real price: the screen then names no amount at all,
   the rule the price itself already follows. A trial or an introductory price
   is described only when Play attaches one to this account's offer; a phase
   this cannot describe exactly makes the whole line fall back to the plain
   price, never to a guess. */
export type Terms =
  | { kind: "lifetime"; price: string }
  | { kind: "recurring"; plan: "yearly" | "monthly"; price: string }
  | { kind: "trial"; plan: "yearly" | "monthly"; price: string; free: Span }
  | { kind: "intro"; plan: "yearly" | "monthly"; price: string; intro: string; span: Span };

export function termsFor(plan: PlanKey, pkg: PackageLike): Terms | null {
  if (!pkg) return null;
  const option = pkg.product.defaultOption;
  /* The renewal price is the full price phase when Play says so; priceString
     is the same figure for an offer without a trial or intro phase. */
  const price = option?.fullPricePhase?.price?.formatted || pkg.product.priceString;
  if (!price) return null;
  if (plan === "lifetime") return { kind: "lifetime", price: pkg.product.priceString };
  const free = spanOf(option?.freePhase);
  if (free) return { kind: "trial", plan, price, free };
  const intro = option?.introPhase;
  const introSpan = spanOf(intro, intro?.billingCycleCount ?? 1);
  const introPrice = intro?.price?.formatted;
  if (introSpan && introPrice) return { kind: "intro", plan, price, intro: introPrice, span: introSpan };
  return { kind: "recurring", plan, price };
}
