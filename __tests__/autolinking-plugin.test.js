// plugins/withAutolinkingConfigFix.js writes Groovy into android/settings.gradle
// that runs scripts/generate-autolinking-config.js and parses its stdout.
// Groovy's consumeProcessOutput starts reader threads it never joins, so a
// following waitFor() can return before stdout is read: the JSON comes back
// empty and the build fails with "[autolinking] script failed (exit=0)". That
// is what the first SDK 58 release build did on 2026-12-15.
// waitForProcessOutput reads both streams to the end before returning.

const fs = require("fs");
const path = require("path");

const src = fs.readFileSync(path.join(__dirname, "..", "plugins", "withAutolinkingConfigFix.js"), "utf8");
const code = src.split("\n").filter((line) => !line.trim().startsWith("//")).join("\n");

test("the autolinking script's output is read to the end before it is parsed", () => {
  expect(code).toMatch(/proc\.waitForProcessOutput\(out, err\)/);
  expect(code).not.toMatch(/consumeProcessOutput/);
});
