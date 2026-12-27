/* A purchase Google Play took and the account never heard about (2026-12-27).
   Drives the real lib/iap.ts against a fake store, server and phone storage. */
const mockStorage = new Map<string, string>();
jest.mock("expo-secure-store", () => ({
  getItemAsync: async (k: string) => mockStorage.get(k) ?? null,
  setItemAsync: async (k: string, v: string) => void mockStorage.set(k, v),
  deleteItemAsync: async (k: string) => void mockStorage.delete(k),
}));

const mockStore = { id: "", active: false, purchase: async (): Promise<void> => {}, calls: [] as string[] };
const mockInfo = () => ({ entitlements: { active: mockStore.active ? { "Trimio Premium": {} } : {} } });
jest.mock("react-native-purchases", () => ({
  __esModule: true,
  default: {
    setLogLevel: () => {},
    configure: ({ appUserID }: { appUserID: string }) => { mockStore.id = appUserID; mockStore.calls.push("configure"); },
    getAppUserID: async () => mockStore.id,
    logIn: async (id: string) => { mockStore.id = id; mockStore.calls.push("logIn"); },
    invalidateCustomerInfoCache: async () => { mockStore.calls.push("invalidate"); },
    getCustomerInfo: async () => { mockStore.calls.push("getCustomerInfo"); return mockInfo(); },
    purchasePackage: async () => { await mockStore.purchase(); return { customerInfo: mockInfo() }; },
  },
  LOG_LEVEL: { DEBUG: "DEBUG" },
  PURCHASES_ERROR_CODE: { PAYMENT_PENDING_ERROR: "20" },
}));

const mockServer = { paid: false, posts: 0 };
jest.mock("../lib/api", () => ({
  __esModule: true,
  default: {
    post: async () => {
      mockServer.posts++;
      return { data: { user: { id: 7, isPaid: mockServer.paid, hasPaidPlan: mockServer.paid } } };
    },
  },
}));

import { setupIAP, purchasePackage, resumeStartedPurchase, isPaymentPending } from "../lib/iap";

const KEY = "purchase_started";
const pkg = {} as any;

beforeEach(async () => {
  (globalThis as any).__DEV__ = false;
  mockStorage.clear();
  mockStore.active = false;
  mockStore.purchase = async () => {};
  mockServer.paid = false;
  mockServer.posts = 0;
  await setupIAP("user-7");
  mockStore.calls = [];
});

it("the start is on the phone before Google Play is asked", async () => {
  let seen: string | null = null;
  mockStore.active = mockServer.paid = true;
  mockStore.purchase = async () => { seen = mockStorage.get(KEY) ?? null; };
  await purchasePackage(pkg);
  expect(JSON.parse(seen!)).toMatchObject({ appUserID: "user-7" });
  expect(mockStorage.has(KEY)).toBe(false);
});

it("an app that was ended while paying finds the purchase at the next launch", async () => {
  mockStorage.set(KEY, JSON.stringify({ appUserID: "user-7", at: Date.now() }));
  mockStore.active = mockServer.paid = true;
  const sync = await resumeStartedPurchase("user-7");
  expect(sync).toMatchObject({ status: "verified", user: { isPaid: true } });
  expect(mockStore.calls.indexOf("invalidate")).toBeLessThan(mockStore.calls.indexOf("getCustomerInfo"));
  expect(mockStorage.has(KEY)).toBe(false);
});

it("it keeps looking until the server agrees", async () => {
  mockStorage.set(KEY, JSON.stringify({ appUserID: "user-7", at: Date.now() }));
  expect(await resumeStartedPurchase("user-7")).toBeNull();
  expect(mockServer.posts).toBe(0);
  mockStore.active = true;
  await resumeStartedPurchase("user-7");
  expect(mockServer.posts).toBe(1);
  expect(mockStorage.has(KEY)).toBe(true);
});

it("only a cancellation forgets the start", async () => {
  mockStore.purchase = async () => { throw { userCancelled: true, code: "1" }; };
  await expect(purchasePackage(pkg)).rejects.toBeTruthy();
  expect(mockStorage.has(KEY)).toBe(false);
  for (const code of ["20", "10"]) {
    mockStore.purchase = async () => { throw { userCancelled: false, code }; };
    await expect(purchasePackage(pkg)).rejects.toBeTruthy();
    expect(mockStorage.has(KEY)).toBe(true);
    mockStorage.clear();
  }
});

it("cancelling a second attempt keeps an earlier purchase that is still waiting", async () => {
  const first = JSON.stringify({ appUserID: "user-7", at: Date.now() - 60000 });
  mockStorage.set(KEY, first);
  mockStore.purchase = async () => { throw { userCancelled: true, code: "1" }; };
  await expect(purchasePackage(pkg)).rejects.toBeTruthy();
  expect(mockStorage.get(KEY)).toBe(first);
});

it("a start is never looked up under another account, and it ends after a week", async () => {
  mockStore.active = mockServer.paid = true;
  mockStorage.set(KEY, JSON.stringify({ appUserID: "user-7", at: Date.now() }));
  expect(await resumeStartedPurchase("user-8")).toBeNull();
  expect(mockStore.calls).toEqual([]);
  expect(mockStorage.has(KEY)).toBe(true);
  for (const stale of [JSON.stringify({ appUserID: "user-7", at: Date.now() - 8 * 86400000 }), "not json"]) {
    mockStorage.set(KEY, stale);
    expect(await resumeStartedPurchase("user-7")).toBeNull();
    expect(mockStorage.has(KEY)).toBe(false);
  }
  expect(mockServer.posts).toBe(0);
});

it("a pending payment is told apart from a failed one", () => {
  expect(isPaymentPending({ code: "20" })).toBe(true);
  expect(isPaymentPending({ code: "10" })).toBe(false);
  expect(isPaymentPending(undefined)).toBe(false);
});

/* The two screens import too much of React Native to run here, so their half is
   read from the source. */
describe("the screens use it", () => {
  const { readFileSync } = jest.requireActual("fs");
  const { join } = jest.requireActual("path");
  const read = (p: string) => readFileSync(join(__dirname, "..", p), "utf8");
  it("every launch with a session resumes, and the purchase screen heals an account the store knows better", () => {
    expect(read("app/_layout.tsx")).toMatch(/retryPendingPremiumSync\(\)\s*\.then\(\(sync\) => sync \?\? resumeStartedPurchase\(openId\)\)/);
    const screen = read("app/upgrade.tsx");
    expect(screen).toMatch(/if \(premium === true && !hasPaidPlan\(user\)\) applyServerVerdict\(await syncPremiumWithBackend\(true\)\);/);
    expect(screen.indexOf("if (isPaymentPending(e))")).toBeGreaterThan(-1);
    expect(screen.indexOf("if (isPaymentPending(e))")).toBeLessThan(screen.indexOf("upgrade.purchaseFailedTitle"));
  });
});
