/* The stage figure's count up (components/Motion.tsx), as pure functions so a
   test can run them: no React, no Intl (Hermes), no locale tables. */

/* A formatted amount split into what moves and what stays: "$1,234.56",
   "1.234,56 €", "CHF 12.90". The separators are read off the text itself, so
   the count keeps the locale's shape without Intl. One number only: anything
   else is shown as it is. */
export type Figure = { prefix: string; value: number; decimals: number; group: string; decimal: string; suffix: string };

export function splitFigure(text: string): Figure | null {
  const m = /^([^\d]*?)(\d[\d.,\u00A0\u202F ]*\d|\d)([^\d]*)$/.exec(text);
  if (!m) return null;
  const num = m[2];
  const last = Math.max(num.lastIndexOf("."), num.lastIndexOf(","));
  const tail = last >= 0 ? num.slice(last + 1) : "";
  const hasDecimals = last >= 0 && /^\d{1,2}$/.test(tail);
  const intPart = hasDecimals ? num.slice(0, last) : num;
  const decimal = hasDecimals ? num[last] : "";
  const groupMatch = /[^\d]/.exec(intPart);
  const group = groupMatch ? groupMatch[0] : decimal === "," ? "." : ",";
  const digits = intPart.replace(/[^\d]/g, "") + (hasDecimals ? "." + tail : "");
  const value = Number(digits);
  if (!Number.isFinite(value)) return null;
  return { prefix: m[1], value, decimals: hasDecimals ? tail.length : 0, group, decimal, suffix: m[3] };
}

export function formatLike(f: Figure, v: number): string {
  const fixed = Math.max(0, v).toFixed(f.decimals);
  const [int, dec] = fixed.split(".");
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, f.group);
  return f.prefix + grouped + (dec !== undefined ? f.decimal + dec : "") + f.suffix;
}
