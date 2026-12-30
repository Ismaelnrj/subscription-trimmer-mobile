/* The launch does not wait for a server that hangs (2026-12-27). Runs the real
   lib/auth-store.ts, compiled here because jest cannot follow its import()
   calls; storage, server and the caches are stand ins. */
import { readFileSync } from "fs";
import { join } from "path";
import * as ts from "typescript";

const storage = new Map<string, string>();
let ask: () => Promise<any>;
const quiet = async () => {};
let clears = 0;
const modules: Record<string, any> = {
  zustand: jest.requireActual("zustand"),
  "expo-secure-store": {
    getItemAsync: async (k: string) => storage.get(k) ?? null,
    setItemAsync: async (k: string, v: string) => void storage.set(k, v),
    deleteItemAsync: async (k: string) => void storage.delete(k),
  },
  "./api": { __esModule: true, default: { get: () => ask(), post: quiet } },
  "./analytics": { identifyUser: () => {}, resetAnalytics: () => {} },
  "./query-client": { resetQueryCache: async () => void clears++ },
  "./offline-cache": { forgetOfflineCache: quiet, restoreOfflineCache: quiet },
  "./pending-subscriptions": { forgetPending: quiet, loadPending: quiet },
  "./currency-store": { useCurrencyStore: { getState: () => ({ clearCurrencyChoice: quiet }) } },
  "./notification-scheduler": { cancelAllReminders: quiet, setFreePremiumEnd: quiet },
  "./premium-status": jest.requireActual("../lib/premium-status"),
  "./session-errors": jest.requireActual("../lib/session-errors"),
};
const { outputText } = ts.transpileModule(readFileSync(join(__dirname, "../lib/auth-store.ts"), "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, esModuleInterop: true },
});
const exported: any = {};
new Function("exports", "require", outputText)(exported, (name: string) => {
  if (!(name in modules)) throw new Error(`no stand in for ${name}`);
  return modules[name];
});
const { useAuthStore } = exported;

const saved = { id: 7, name: "saved", isPaid: false };
const fresh = { id: 7, name: "fresh", isPaid: true };
const state = () => useAuthStore.getState();
const tick = async (ms: number) => { await jest.advanceTimersByTimeAsync(ms); };

let answer: (user: any) => void;
let refuse: (error: any) => void;

beforeEach(() => {
  jest.useFakeTimers();
  storage.clear();
  clears = 0;
  storage.set("auth_token", "a");
  storage.set("refresh_token", "r");
  storage.set("auth_user", JSON.stringify(saved));
  ask = () => new Promise((resolve, reject) => { answer = (data) => resolve({ data }); refuse = reject; });
  useAuthStore.setState({ user: null, isAuthenticated: false, isLoading: true });
});
afterEach(() => jest.useRealTimers());

it("a hanging server opens the app with the last known user, and the late answer lands", async () => {
  state().restoreToken();
  await tick(2000);
  expect(state().isLoading).toBe(true);
  await tick(1000);
  expect(state()).toMatchObject({ isLoading: false, isAuthenticated: true, user: { name: "saved" } });
  answer(fresh);
  await tick(0);
  expect(state().user).toMatchObject({ name: "fresh", isPaid: true });
});

it("a server that answers in time is the only one asked for", async () => {
  state().restoreToken();
  await tick(300);
  answer(fresh);
  await tick(0);
  expect(state()).toMatchObject({ isLoading: false, user: { name: "fresh" } });
  expect(jest.getTimerCount()).toBe(0);
});

it("a late failure changes nothing: the session and its tokens stay", async () => {
  state().restoreToken();
  await tick(3000);
  refuse({ message: "Network Error" });
  await tick(0);
  expect(state().isAuthenticated).toBe(true);
  expect(storage.get("refresh_token")).toBe("r");
});

it("a late answer that the account is gone signs out", async () => {
  state().restoreToken();
  await tick(3000);
  refuse({ response: { status: 404, data: { error: "User not found" } } });
  await tick(0);
  await tick(3000);
  expect(state()).toMatchObject({ isAuthenticated: false, user: null });
  expect(storage.has("auth_token")).toBe(false);
});

it("a refusal in time still ends the session", async () => {
  state().restoreToken();
  await tick(300);
  refuse({ response: { status: 401, data: { error: "Invalid token" } } });
  await tick(0);
  expect(state()).toMatchObject({ isAuthenticated: false, user: null, isLoading: false });
  expect(storage.has("refresh_token")).toBe(false);
});

it("the host answering for a server that is not running signs nobody out", async () => {
  state().restoreToken();
  await tick(300);
  refuse({ response: { status: 404, data: { status: "error", code: 404, message: "Application not found" } } });
  await tick(0);
  expect(state()).toMatchObject({ isAuthenticated: true, user: { name: "saved" } });
  expect(storage.get("refresh_token")).toBe("r");
});

it("a late answer never brings back a session that was signed out meanwhile", async () => {
  state().restoreToken();
  await tick(3000);
  state().setUser(null);
  answer(fresh);
  await tick(0);
  expect(state().user).toBeNull();
});

it("with no saved user it waits for the server, and offline still opens the saved one", async () => {
  storage.delete("auth_user");
  state().restoreToken();
  await tick(10000);
  expect(state().isLoading).toBe(true);
  answer(fresh);
  await tick(0);
  expect(state().user).toMatchObject({ name: "fresh" });

  storage.set("auth_user", JSON.stringify(saved));
  useAuthStore.setState({ user: null, isAuthenticated: false, isLoading: true });
  state().restoreToken();
  await tick(100);
  refuse({ message: "Network Error" });
  await tick(0);
  expect(state()).toMatchObject({ isLoading: false, user: { name: "saved" } });
  expect(storage.get("auth_token")).toBe("a");
});

describe("asking for the account again when somebody comes back", () => {
  const open = () => useAuthStore.setState({ user: saved, isAuthenticated: true, isLoading: false });

  it("brings in what changed meanwhile", async () => {
    open();
    state().refreshUser();
    await tick(0);
    answer(fresh);
    await tick(0);
    expect(state().user).toMatchObject({ name: "fresh", isPaid: true });
  });

  it("never undoes a purchase confirmed while it was asking", async () => {
    open();
    state().refreshUser();
    await tick(0);
    state().setUser({ ...saved, name: "bought", isPaid: true });
    answer(saved);
    await tick(0);
    expect(state().user).toMatchObject({ name: "bought", isPaid: true });
  });

  it("offline changes nothing, and signed out asks nothing", async () => {
    open();
    state().refreshUser();
    await tick(0);
    refuse({ message: "Network Error" });
    await tick(0);
    expect(state()).toMatchObject({ isAuthenticated: true, user: { name: "saved" } });

    useAuthStore.setState({ user: null, isAuthenticated: false });
    ask = jest.fn();
    await state().refreshUser();
    expect(ask).not.toHaveBeenCalled();
  });
});

/* 2026-12-30: a screen already open when the account answered had its request
   cancelled and its data dropped, and spun for good (measured in the browser:
   details and calendar, whenever the list came after the account). */
it("restoring a session leaves what it already asked for alone", async () => {
  state().restoreToken();
  await tick(300);
  answer(fresh);
  await tick(0);
  expect(state().user).toMatchObject({ id: 7 });
  expect(clears).toBe(0);
});

it("a sign in after a refused launch still clears, so no account reads another's list", async () => {
  state().restoreToken();
  await tick(300);
  refuse({ response: { status: 401, data: { error: "Invalid token" } } });
  await tick(0);
  expect(state()).toMatchObject({ user: null, isLoading: false });
  state().setUser({ id: 8, name: "other" });
  expect(clears).toBe(1);
  state().setUser(null);
  state().setUser({ id: 9, name: "third" });
  expect(clears).toBe(3);
});
