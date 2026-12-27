/* Account settings, restyled 2026-11-07: sentence case headings instead of
   uppercase labels, ink buttons instead of white on primary (4.02:1 in dark
   mode), 48dp inputs and buttons, and no "Danger Zone" heading over the
   delete card. The German placeholder for a new password was shortened when
   the inputs moved to body size, because it clipped to "1 Zah". */
const fs = require("fs");
const path = require("path");
const ROOT = path.join(__dirname, "..");
const SRC = fs.readFileSync(path.join(ROOT, "app", "account-settings.tsx"), "utf8").replace(/\{?\/\*[\s\S]*?\*\/\}?/g, "");
const styles = SRC.slice(SRC.indexOf("function makeStyles"));
const loc = (l) => JSON.parse(fs.readFileSync(path.join(ROOT, "locales", `${l}.json`), "utf8")).accountSettings;

describe("the Account settings screen", () => {
  it("uses action buttons and spinners, never white on primary", () => {
    expect(styles).toMatch(/saveButton: \{\s*backgroundColor: c\.action/);
    expect(SRC).not.toContain('color="#FFFFFF"');
    expect(styles).not.toContain("c.primary");
  });

  it("gives every input and button a 48dp target", () => {
    for (const name of ["input", "saveButton", "clearButton", "deleteButton"]) {
      const at = styles.indexOf(`    ${name}: {`);
      expect([name, styles.slice(at, styles.indexOf("},", at)).includes("minHeight: 48")]).toEqual([name, true]);
    }
  });

  it("has no uppercase labels, no fixed sizes and no danger zone heading", () => {
    expect(styles).not.toMatch(/textTransform|fontSize: \d+|fontWeight/);
    expect(SRC).not.toContain("dangerZone");
    for (const l of ["en", "de"]) expect(loc(l).dangerZone).toBeUndefined();
  });

  it("keeps the German new password hint short enough to show whole", () => {
    expect(loc("de").newPasswordPlaceholder.length).toBeLessThanOrEqual(32);
  });

  /* Saving the currency or the threshold marked a typed goal as saved, and the
     refetch then wrote the old goal over it (2026-12-27). */
  it("marks only the field it sent as saved", () => {
    expect(SRC).toMatch(/if \("budgetGoal" in sent\) setBudgetDirty\(false\)/);
    expect(SRC).toMatch(/if \("alertThreshold" in sent\) setThresholdDirty\(false\)/);
    expect([...SRC.matchAll(/set(?:Budget|Threshold)Dirty\(false\)/g)]).toHaveLength(2);
  });

  // White until something was typed read as "not a button" (the owner,
  // 2026-12-27: "those buttons should be like the rest").
  it("shows all four save buttons in the bright fill, always", () => {
    expect(SRC.match(/<TouchableOpacity style=\{(\[styles\.saveButton, \{ (flex: 1|marginTop: space\.m) \}\]|styles\.saveButton)\}/g)).toHaveLength(4);
    expect(SRC).toMatch(/saveButton: \{\s*backgroundColor: c\.action,/);
    expect(SRC).not.toMatch(/saveButton\w*Idle/);
  });
});
