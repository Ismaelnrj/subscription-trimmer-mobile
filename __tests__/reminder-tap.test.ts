/* A tapped reminder opens what it is about (2026-12-28). It carried the
   subscription since the first version and nothing read it. Runs the real
   lib/reminder-tap.ts with the phone, the router and React's hooks stood in. */
import { readFileSync } from "fs";
import { join } from "path";

const mockPush = jest.fn();
const mockTrack = jest.fn();
let mockLast: any = null;
let mockBroken = false;
let mockTapNow: (r: any) => void = () => {};
const mockClear = jest.fn(() => { mockLast = null; });
jest.mock("react-native", () => ({ Platform: { OS: "android" } }));
jest.mock("expo-router", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("../lib/analytics", () => ({ track: (...a: any[]) => mockTrack(...a) }));
jest.mock("expo-notifications", () => ({
  getLastNotificationResponse: () => { if (mockBroken) throw new Error("no such notification"); return mockLast; },
  clearLastNotificationResponse: () => mockClear(),
  addNotificationResponseReceivedListener: (fn: any) => { mockTapNow = fn; return { remove() {} }; },
}));
/* Just enough of React to run a hook twice: one state cell, effects at once,
   the empty dependency one only the first time. */
let mockCell: any = null;
let mockMounted = false;
jest.mock("react", () => ({
  useState: () => [mockCell, (v: any) => { mockCell = v; }],
  useEffect: (fn: () => void, deps: unknown[]) => { if (deps.length || !mockMounted) fn(); },
}));

import { targetOf, useReminderTap } from "../lib/reminder-tap";

const tap = (data: any) => ({ notification: { request: { identifier: "n1", content: { data } } } });
const run = useReminderTap; // Called by the test, not by a component.
const draw = (state: "wait" | "open" | "drop") => { run(state); mockMounted = true; };
const read = (p: string) => readFileSync(join(__dirname, "..", p), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

beforeEach(() => {
  mockCell = null; mockMounted = false; mockLast = null;
  mockPush.mockClear(); mockClear.mockClear(); mockTrack.mockClear();
});

it("knows what each reminder is about", () => {
  expect(targetOf({ subscriptionId: 12 })).toEqual({ kind: "subscription", id: 12 });
  expect(targetOf({ subscriptionId: "12" })).toEqual({ kind: "subscription", id: 12 });
  expect(targetOf({ subscriptionId: -5 })).toEqual({ kind: "subscription", id: -5 });
  expect(targetOf({ open: "upgrade" })).toEqual({ kind: "upgrade" });
  for (const nothing of [null, undefined, {}, { subscriptionId: null }, { subscriptionId: "x" }, { open: "login" }]) expect(targetOf(nothing as any)).toBeNull();
});

it("the tap that started the app waits for the launch, then opens once", () => {
  mockLast = tap({ subscriptionId: 12 });
  draw("wait");
  draw("wait");
  expect(mockPush).not.toHaveBeenCalled();
  draw("open");
  draw("open");
  expect(mockPush.mock.calls).toEqual([[{ pathname: "/subscription-details", params: { id: "12" } }]]);
  // Or the next launch opens it again.
  expect(mockClear).toHaveBeenCalledTimes(1);
  expect(mockTrack).toHaveBeenCalledWith("reminder_opened", { kind: "subscription" });
});

it("an answer it cannot read opens the app and no more", () => {
  mockLast = {};
  draw("open");
  draw("open");
  expect(mockPush).not.toHaveBeenCalled();
  mockMounted = false;
  mockBroken = true;
  expect(() => draw("open")).not.toThrow();
  mockBroken = false;
});

it("a tap while the app is open goes there too", () => {
  draw("open");
  mockTapNow(tap({ open: "upgrade" }));
  draw("open");
  expect(mockPush).toHaveBeenCalledWith("/upgrade");
});

it("signed out, it is dropped: it belonged to the account that left", () => {
  mockLast = tap({ subscriptionId: 12 });
  draw("wait");
  draw("drop");
  draw("open");
  expect(mockPush).not.toHaveBeenCalled();
  expect(mockClear).toHaveBeenCalledTimes(1);
});

it("every reminder the scheduler queues says what it is about", () => {
  const scheduler = read("lib/notification-scheduler.ts");
  const contents = scheduler.split("content: {").slice(1).map((s) => s.slice(0, s.indexOf("trigger:")));
  expect(contents).toHaveLength(3);
  for (const c of contents) expect(c).toMatch(/data: \{ (subscriptionId: sub\.id|open: "upgrade") \}/);
});

it("the launch file waits for the session, the questions and the age check", () => {
  const layout = read("app/_layout.tsx");
  expect(layout).toMatch(/const settled = !isLoading && onboardingDone !== null && ageGate === false/);
  expect(layout).toMatch(/useReminderTap\(!settled \? "wait" : !isAuthenticated \? "drop"/);
});
