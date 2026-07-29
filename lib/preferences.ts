export const THEME_STORAGE_KEY = "quran-theme";
export const LANGUAGE_STORAGE_KEY = "quran-language";
export const PREFERENCES_UPDATED_EVENT = "quran-preferences-updated";

const LAST_LIGHT_THEME_STORAGE_KEY = "quran-last-light-theme";
const LAST_DARK_THEME_STORAGE_KEY = "quran-last-dark-theme";

export const lightThemeIds = ["light", "gruvbox-light"] as const;
export const darkThemeIds = [
  "oled-white",
  "oled-gold",
  "grey-dark",
  "gruvbox-dark",
] as const;
export const themeIds = [...lightThemeIds, ...darkThemeIds] as const;

export type ThemeId = (typeof themeIds)[number];
export type AppLanguage = "en" | "ar";

export type AppPreferences = {
  theme: ThemeId;
  language: AppLanguage;
};

const isThemeId = (value: unknown): value is ThemeId =>
  typeof value === "string" &&
  (themeIds as readonly string[]).includes(value);

const normalizeThemeId = (value: string | null): ThemeId | null => {
  if (value === "dark") return "gruvbox-dark";
  if (value === "light") return "light";
  return isThemeId(value) ? value : null;
};

export const getThemeMode = (theme: ThemeId): "light" | "dark" =>
  (lightThemeIds as readonly string[]).includes(theme) ? "light" : "dark";

export const getDefaultTheme = (): ThemeId => {
  if (typeof window === "undefined") return "gruvbox-dark";

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "gruvbox-dark"
    : "light";
};

export const readAppPreferences = (): AppPreferences => {
  if (typeof window === "undefined") {
    return {
      theme: "gruvbox-dark",
      language: "en",
    };
  }

  try {
    const theme =
      normalizeThemeId(window.localStorage.getItem(THEME_STORAGE_KEY)) ??
      getDefaultTheme();
    const storedLanguage = window.localStorage.getItem(
      LANGUAGE_STORAGE_KEY,
    );

    return {
      theme,
      language: storedLanguage === "ar" ? "ar" : "en",
    };
  } catch {
    return {
      theme: getDefaultTheme(),
      language: "en",
    };
  }
};

export const applyThemePreference = (theme: ThemeId) => {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  root.dataset.theme = theme;
  root.style.colorScheme = getThemeMode(theme);
};

export const applyLanguagePreference = (language: AppLanguage) => {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  root.lang = language;
  root.dataset.language = language;
};

const dispatchPreferences = () => {
  if (typeof window === "undefined") return;

  window.dispatchEvent(
    new CustomEvent<AppPreferences>(PREFERENCES_UPDATED_EVENT, {
      detail: readAppPreferences(),
    }),
  );
};

export const setThemePreference = (theme: ThemeId) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    window.localStorage.setItem(
      getThemeMode(theme) === "light"
        ? LAST_LIGHT_THEME_STORAGE_KEY
        : LAST_DARK_THEME_STORAGE_KEY,
      theme,
    );
  } catch {
    // The active theme still changes when storage is unavailable.
  }

  applyThemePreference(theme);
  dispatchPreferences();
};

export const setLanguagePreference = (language: AppLanguage) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // The active language still changes when storage is unavailable.
  }

  applyLanguagePreference(language);
  dispatchPreferences();
};

export const getOppositeModeTheme = (currentTheme: ThemeId): ThemeId => {
  const targetMode = getThemeMode(currentTheme) === "dark" ? "light" : "dark";
  const fallbackTheme: ThemeId =
    targetMode === "light" ? "light" : "gruvbox-dark";

  if (typeof window === "undefined") return fallbackTheme;

  try {
    const storedTheme = normalizeThemeId(
      window.localStorage.getItem(
        targetMode === "light"
          ? LAST_LIGHT_THEME_STORAGE_KEY
          : LAST_DARK_THEME_STORAGE_KEY,
      ),
    );

    return storedTheme && getThemeMode(storedTheme) === targetMode
      ? storedTheme
      : fallbackTheme;
  } catch {
    return fallbackTheme;
  }
};

export const getActiveTheme = (): ThemeId => {
  if (typeof document === "undefined") return "gruvbox-dark";

  return normalizeThemeId(document.documentElement.dataset.theme ?? null) ??
    getDefaultTheme();
};
