/* For the tests that read a stylesheet: writes the numbers of lib/theme.ts back
   into a source, so "borderTopLeftRadius: radius.xs" can still be checked as 4.
   Reads the scale rather than repeating it. */
const fs = require("fs");
const path = require("path");
const THEME = fs.readFileSync(path.join(__dirname, "..", "lib", "theme.ts"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

const object = (name) => {
  const at = THEME.indexOf(`export const ${name} = {`);
  return THEME.slice(at, THEME.indexOf("} as const;", at));
};
const values = (name) =>
  Object.fromEntries([...object(name).matchAll(/(\w+): ("[^"]*"|-?[\d.]+)/g)].map((m) => [m[1], m[2]]));

const scales = { space: values("space"), radius: values("radius"), font: values("font") };
const type = Object.fromEntries([...object("type").matchAll(/^\s*(\w+): \{ ([^}]*) \}/gm)].map((m) => [m[1], m[2]]));

module.exports = function onScale(src) {
  return src
    .replace(/\.\.\.typeScale\.(\w+)/g, (m, k) => type[k] || m)
    .replace(/\b(space|radius|font)\.(\w+)\b/g, (m, s, k) => scales[s][k] ?? m)
    .replace(/\b(\d+) \+ (\d+)\b/g, (m, a, b) => String(Number(a) + Number(b)));
};
