/* NOTHING IS TYPED BY HAND (the owner's design pass, 2026-12-27). Some 260 spacing,
   radius, type and colour values in 37 files went around lib/theme.ts, which is
   how one screen's gap is 10 and its neighbour's 12. A value belongs to the
   scale or it is a decision with a line below. */
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");

const files = [];
const walk = (dir) => {
  for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    if (e.isDirectory()) walk(`${dir}/${e.name}`);
    else if (e.name.endsWith(".tsx")) files.push(`${dir}/${e.name}`);
  }
};
walk("app");
walk("components");

const ALLOWED = {
  'components/AnimatedSplash.tsx "#F3F5F6"': "baked into builds 42 and up, compared with app.json by its own test",
  'components/AnimatedSplash.tsx "#F7F6F1"': "baked into builds 40 and 41",
  "app/help-support.tsx fontFamily: \"monospace\"": "Build Info is quoted character by character",
  "components/MonthCalendarGrid.tsx lineHeight: 12": "the dot row is 12 high and the count sits on the dots",
};

const code = (s) =>
  s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|[^:"])\/\/.*$/gm, "$1");

const PROP =
  /\b((?:padding|margin)(?:Top|Bottom|Left|Right|Horizontal|Vertical)?|gap|rowGap|columnGap|border(?:Top|Bottom)?(?:Left|Right)?Radius|fontSize|lineHeight|letterSpacing|fontWeight|fontFamily): (-?[1-9][\d.]*|"[^"]*")/g;
const COLOUR = /"(?:#[0-9A-Fa-f]{3,8}|rgba?\([^"]*\))"/g;

const found = [];
for (const file of files) {
  const src = code(fs.readFileSync(path.join(root, file), "utf8"));
  for (const m of src.matchAll(PROP)) found.push({ file, what: m[0], at: src.slice(0, m.index).split("\n").length });
  for (const m of src.matchAll(COLOUR)) found.push({ file, what: m[0], at: src.slice(0, m.index).split("\n").length });
}

it("reads the whole app", () => {
  expect(files.length).toBeGreaterThan(45);
});

it("every spacing, radius, type and colour value comes from lib/theme.ts", () => {
  expect(found.filter((f) => !ALLOWED[`${f.file} ${f.what}`]).map((f) => `${f.file}:${f.at} ${f.what}`)).toEqual([]);
});

it("every exception still exists", () => {
  const seen = new Set(found.map((f) => `${f.file} ${f.what}`));
  expect(Object.keys(ALLOWED).filter((k) => !seen.has(k))).toEqual([]);
});
