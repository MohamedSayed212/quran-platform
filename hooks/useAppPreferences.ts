"use client";

import { useEffect, useState } from "react";
import {
  LANGUAGE_STORAGE_KEY,
  PREFERENCES_UPDATED_EVENT,
  THEME_STORAGE_KEY,
  applyLanguagePreference,
  applyThemePreference,
  readAppPreferences,
  setLanguagePreference,
  setThemePreference,
  type AppLanguage,
  type AppPreferences,
  type ThemeId,
} from "@/lib/preferences";

export const useAppPreferences = () => {
  const [preferences, setPreferences] = useState<AppPreferences>({
    theme: "gruvbox-dark",
    language: "en",
  });

  useEffect(() => {
    const syncPreferences = () => {
      const nextPreferences = readAppPreferences();
      applyThemePreference(nextPreferences.theme);
      applyLanguagePreference(nextPreferences.language);
      setPreferences(nextPreferences);
    };
    const frame = requestAnimationFrame(syncPreferences);

    const handlePreferencesUpdated = (event: Event) => {
      const nextPreferences = (
        event as CustomEvent<AppPreferences>
      ).detail;
      setPreferences(nextPreferences ?? readAppPreferences());
    };

    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === THEME_STORAGE_KEY ||
        event.key === LANGUAGE_STORAGE_KEY
      ) {
        syncPreferences();
      }
    };

    window.addEventListener(
      PREFERENCES_UPDATED_EVENT,
      handlePreferencesUpdated,
    );
    window.addEventListener("storage", handleStorage);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener(
        PREFERENCES_UPDATED_EVENT,
        handlePreferencesUpdated,
      );
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const selectTheme = (theme: ThemeId) => {
    setThemePreference(theme);
  };

  const selectLanguage = (language: AppLanguage) => {
    setLanguagePreference(language);
  };

  return {
    ...preferences,
    selectTheme,
    selectLanguage,
  };
};
