export const THEME_KEY = "resufit:theme";

export const THEME_PREFERENCES = ["light", "dark"] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

/** Everyone starts on the light theme; dark is an explicit choice. */
export const DEFAULT_THEME: ThemePreference = "light";

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === "string" && (THEME_PREFERENCES as readonly string[]).includes(value);
}

export function readThemePreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return isThemePreference(stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function saveThemePreference(preference: ThemePreference): void {
  try {
    if (preference === DEFAULT_THEME) localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, preference);
  } catch {
    // The choice still applies for this page view.
  }
}

export function applyTheme(theme: ThemePreference): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
}

/**
 * Runs in <head> before the page paints so a saved dark choice never flashes white.
 * Kept dependency-free and wrapped in try/catch because it runs before React.
 */
export const THEME_INIT_SCRIPT = `(function(){try{if(localStorage.getItem(${JSON.stringify(
  THEME_KEY,
)})==="dark")document.documentElement.classList.add("dark");}catch(e){}})();`;
