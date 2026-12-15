// From Expo SDK 58 (React Native 0.88) Android draws every window edge to
// edge, the app's and each Modal's. The window is no longer resized for the
// keyboard, and a Modal's content runs under the system bars. See
// components/KeyboardSafe.tsx for the why; this file keeps it from coming
// undone, including for a modal added later.

const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

function tsxFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...tsxFiles(rel));
    else if (entry.name.endsWith(".tsx")) out.push(rel);
  }
  return out;
}

describe("the keyboard and the system bars, edge to edge", () => {
  test("KeyboardSafe pads by the measured overlap, on Android only", () => {
    const src = read("components/KeyboardSafe.tsx");
    expect(src).toMatch(/<KeyboardAvoidingView behavior="padding" enabled=\{Platform\.OS === "android"\}/);
  });

  test("ModalFrame measures the modal window's own insets before avoiding the keyboard", () => {
    const src = read("components/KeyboardSafe.tsx");
    const frame = src.slice(src.indexOf("export function ModalFrame"));
    expect(frame).toMatch(/<SafeAreaProvider>\s*<ModalInsets>/);
    expect(src).toMatch(/paddingTop: insets\.top, paddingBottom: insets\.bottom/);
    expect(src).toMatch(/<KeyboardSafe>\{children\}<\/KeyboardSafe>/);
  });

  test("the app root avoids the keyboard as the direct child of the padded frame", () => {
    // One level deeper, KeyboardAvoidingView measures from the wrong origin
    // and under-pads by the status bar's height.
    const src = read("app/_layout.tsx");
    const frame = src.slice(src.indexOf("function SystemBarFrame"));
    expect(frame).toMatch(/backgroundColor: topColor \}\} \/>\s*<KeyboardSafe>\s*<SafeAreaProvider>\{children\}<\/SafeAreaProvider>\s*<\/KeyboardSafe>/);
  });

  test("every Modal in the app wraps its content in ModalFrame", () => {
    const files = [...tsxFiles("app"), ...tsxFiles("components")];
    let modals = 0;
    const missing = [];
    for (const file of files) {
      const src = read(file);
      // A Modal tag is one line here; [^>]* would stop at an arrow's "=>".
      const re = /<Modal\b[^\n]*\n\s*([^\n]*)/g;
      let m;
      while ((m = re.exec(src))) {
        modals += 1;
        if (!m[1].startsWith("<ModalFrame>")) missing.push(`${file}: ${m[1].slice(0, 60)}`);
      }
      const opens = (src.match(/<Modal\b/g) || []).length;
      const frames = (src.match(/<ModalFrame>/g) || []).length;
      if (frames < opens) missing.push(`${file}: ${opens} Modal, ${frames} ModalFrame`);
    }
    expect(missing).toEqual([]);
    // Eight when this was written. A scan that finds none is a broken scan.
    expect(modals).toBeGreaterThanOrEqual(8);
  });
});
