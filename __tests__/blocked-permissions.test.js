// app.json's blockedPermissions strips permissions that libraries or Expo's
// template put in the manifest although Trimio never uses them. Each one is
// here for a reason, so none of them is "tidied" away:
// - Photos, video, storage and camera: unused libraries injected them in May
//   2026 and Play rejected the release for a photo and video declaration.
// - SYSTEM_ALERT_WINDOW ("Display over other apps"): Expo's template declares
//   it for React Native's debug overlay. Nothing in Trimio draws over other
//   apps, and it is the permission overlay scams ask for, shown on the Play
//   listing of an app that says it never sees your data. Blocked from build 43
//   at the owner's yes, 2026-12-15.

const appJson = require("../app.json");

test("permissions Trimio does not use stay blocked", () => {
  const blocked = appJson.expo.android.blockedPermissions;
  for (const permission of [
    "READ_MEDIA_IMAGES",
    "READ_MEDIA_VIDEO",
    "READ_MEDIA_VISUAL_USER_SELECTED",
    "READ_EXTERNAL_STORAGE",
    "WRITE_EXTERNAL_STORAGE",
    "CAMERA",
    "SYSTEM_ALERT_WINDOW",
  ]) {
    expect(blocked).toContain(permission);
  }
});

test("no blocked permission is also requested", () => {
  const { permissions, blockedPermissions } = appJson.expo.android;
  expect(permissions.filter((p) => blockedPermissions.includes(p))).toEqual([]);
});
