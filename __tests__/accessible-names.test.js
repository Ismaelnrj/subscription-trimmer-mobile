/* What a screen reader needs from every control (audit 2026-12-27): 53
   touchables announced no role, 14 fields lost their name once something was
   typed, because only the placeholder said what they were, and no section title
   was a heading, so nobody could jump between sections. */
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

/** Every opening tag of the named components, with where it is. */
function tags(names) {
  const found = [];
  for (const file of files) {
    const src = fs.readFileSync(path.join(root, file), "utf8");
    for (const m of src.matchAll(new RegExp(`<(${names})\\b`, "g"))) {
      let depth = 0;
      let i = m.index + m[0].length;
      for (; ; i++) {
        if (src[i] === "{") depth++;
        else if (src[i] === "}") depth--;
        else if (src[i] === ">" && depth === 0 && src[i - 1] !== "=") break;
      }
      found.push({ at: `${file}:${src.slice(0, m.index).split("\n").length}`, tag: src.slice(m.index, i + 1) });
    }
  }
  return found;
}
const missing = (list, test) => list.filter(({ tag }) => !test(tag)).map(({ at }) => at);

it("every control says what it is", () => {
  const all = tags("TouchableOpacity|Pressable");
  expect(all.length).toBeGreaterThan(100);
  expect(missing(all, (tag) => /accessibilityRole=/.test(tag) || /accessible=\{false\}/.test(tag))).toEqual([]);
});

it("every field and switch keeps its name when it is filled in", () => {
  const all = tags("TextInput|Switch");
  expect(all.length).toBeGreaterThan(20);
  expect(missing(all, (tag) => /accessibilityLabel=/.test(tag))).toEqual([]);
});

it("every section title is a heading", () => {
  const all = tags("Text").filter(({ tag }) => /style=\{styles\.section(Header)?Title\}/.test(tag));
  expect(all.length).toBeGreaterThan(15);
  expect(missing(all, (tag) => /accessibilityRole="header"/.test(tag))).toEqual([]);
});
