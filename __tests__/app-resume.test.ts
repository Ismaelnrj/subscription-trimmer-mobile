/* COMING BACK TO AN APP THAT NEVER CLOSED (2026-12-28). Android keeps Trimio
   in memory for days, and nothing refetched on the way back: "renews in 3 days"
   stayed on screen the day before the charge. */
import { readFileSync } from "fs";
import { join } from "path";

const mockRefetch = jest.fn(async () => {});
jest.mock("../lib/query-client", () => ({ queryClient: { refetchQueries: (...a: any[]) => (mockRefetch as any)(...a) } }));
jest.mock("react", () => ({ ...jest.requireActual("react"), useEffect: (fn: () => void) => { fn(); } }));

const code = (p: string) => readFileSync(join(__dirname, "..", p), "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const MINUTE = 60 * 1000;
let go: (state: string) => void;
let onReturn: jest.Mock;

beforeEach(() => {
  jest.useFakeTimers();
  jest.setSystemTime(new Date(2026, 11, 28, 22, 0));
  jest.resetModules();
  mockRefetch.mockClear();
  onReturn = jest.fn();
  const { startResumeRefresh } = require("../lib/app-resume");
  startResumeRefresh({ addEventListener: (_: string, fn: any) => { go = fn; } }, onReturn);
});
afterEach(() => jest.useRealTimers());

const leaveFor = (ms: number) => {
  go("background");
  jest.setSystemTime(Date.now() + ms);
  go("active");
};

it("looks again after a few minutes away", () => {
  leaveFor(5 * MINUTE);
  expect(onReturn).toHaveBeenCalledTimes(1);
  // Only what is on screen, and only what is not still fresh.
  expect(mockRefetch).toHaveBeenCalledWith({ type: "active", stale: true });
});

it("a short trip to another app asks for nothing", () => {
  leaveFor(4 * MINUTE);
  leaveFor(4 * MINUTE);
  expect(onReturn).not.toHaveBeenCalled();
  expect(mockRefetch).not.toHaveBeenCalled();
});

it("another day counts however short the trip was", () => {
  jest.setSystemTime(new Date(2026, 11, 28, 23, 59));
  leaveFor(2 * MINUTE);
  expect(onReturn).toHaveBeenCalledTimes(1);
});

it("an active event with no trip before it asks for nothing", () => {
  go("active");
  expect(onReturn).not.toHaveBeenCalled();
});

describe("today", () => {
  const React = jest.requireActual("react");
  const draw = () => {
    let seen: Date | undefined;
    const { useToday } = require("../lib/app-resume");
    const { renderToString } = require("react-dom/server");
    renderToString(React.createElement(() => { seen = useToday(); return null; }));
    return seen!;
  };
  it("is the local day, and moves when somebody comes back on the next one", () => {
    expect(draw()).toEqual(new Date(2026, 11, 28));
    leaveFor(10 * 60 * MINUTE);
    expect(draw()).toEqual(new Date(2026, 11, 29));
  });
});

/* A screen that counts days and does not read the shared day keeps yesterday's
   words when its data came back unchanged, because nothing draws it again. */
it("every screen that counts days reads the shared day", () => {
  for (const screen of ["app/(tabs)/index.tsx", "app/(tabs)/subscriptions.tsx", "app/(tabs)/calendar.tsx", "app/(tabs)/analytics.tsx", "app/subscription-details.tsx", "app/insights.tsx"]) {
    expect([screen, /\buseToday\(\)/.test(code(screen))]).toEqual([screen, true]);
  }
  for (const screen of ["app/(tabs)/calendar.tsx", "app/(tabs)/analytics.tsx"]) {
    expect(code(screen)).not.toMatch(/useMemo\(\(\) => [^,]*new Date\(\)/);
  }
});

it("the launch file starts it once, with the account and the rates", () => {
  const layout = code("app/_layout.tsx");
  const call = layout.slice(layout.indexOf("startResumeRefresh(AppState"));
  expect(call.slice(0, 200)).toMatch(/refreshUser\(\)[\s\S]*fetchRates\(\)/);
  expect(layout.indexOf("startResumeRefresh(AppState")).toBeLessThan(layout.indexOf("export default function RootLayout"));
});
