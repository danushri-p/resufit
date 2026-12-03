import { afterEach, describe, expect, it, vi } from "vitest";
import {
  THEME_INIT_SCRIPT,
  isThemePreference,
  readThemePreference,
  saveThemePreference,
} from "@/lib/theme";

function stubStorage(initial: Record<string, string> = {}, shouldThrow = false) {
  const store = new Map(Object.entries(initial));
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => {
      if (shouldThrow) throw new Error("blocked");
      return store.get(key) ?? null;
    },
    setItem: (key: string, value: string) => {
      if (shouldThrow) throw new Error("blocked");
      store.set(key, value);
    },
    removeItem: (key: string) => {
      if (shouldThrow) throw new Error("blocked");
      store.delete(key);
    },
  });
  return store;
}

function runInitScript(stored: string | null, systemDark: boolean): boolean {
  const classes = new Set<string>();
  const run = new Function("localStorage", "window", "document", THEME_INIT_SCRIPT);
  run(
    { getItem: () => stored },
    { matchMedia: () => ({ matches: systemDark }) },
    { documentElement: { classList: { add: (name: string) => classes.add(name) } } },
  );
  return classes.has("dark");
}

afterEach(() => vi.unstubAllGlobals());

describe("theme", () => {
  it("validates stored preferences", () => {
    expect(isThemePreference("dark")).toBe(true);
    expect(isThemePreference("light")).toBe(true);
    expect(isThemePreference("system")).toBe(false);
    expect(isThemePreference("purple")).toBe(false);
    expect(isThemePreference(null)).toBe(false);
  });

  it("defaults to light and stores only a dark choice", () => {
    const store = stubStorage();
    expect(readThemePreference()).toBe("light");
    saveThemePreference("dark");
    expect(readThemePreference()).toBe("dark");
    saveThemePreference("light");
    expect(store.size).toBe(0);
    // Old "system" values and junk fall back to light.
    stubStorage({ "resufit:theme": "system" });
    expect(readThemePreference()).toBe("light");
    stubStorage({ "resufit:theme": "neon" });
    expect(readThemePreference()).toBe("light");
  });

  it("falls back to light when storage is blocked", () => {
    stubStorage({}, true);
    expect(readThemePreference()).toBe("light");
    expect(() => saveThemePreference("dark")).not.toThrow();
  });

  it("applies dark mode before paint only for a saved dark choice", () => {
    expect(runInitScript("dark", false)).toBe(true);
    expect(runInitScript("light", true)).toBe(false);
    // A dark system setting no longer switches the app to dark.
    expect(runInitScript(null, true)).toBe(false);
    expect(runInitScript(null, false)).toBe(false);
    expect(runInitScript("system", true)).toBe(false);
  });
});
