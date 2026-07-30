"use client";

import { createContext, useEffect, useRef, useState } from "react";
import SideBar from "./SideBar";
import Header from "./Header";

// Shared "Reading Mode" toggle. The Sidebar lives here in AppShell, but the
// button that turns Reading Mode on/off lives on the Quran page, so we need
// a small Context to let that page read/set this one boolean.
export const ReadingModeContext = createContext({
  readingMode: false,
  setReadingMode: (_value: boolean) => {},
});

type Theme = "light" | "dark";

const AppShell = ({ children }: { children: React.ReactNode }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [readingMode, setReadingMode] = useState(false);
  const [theme, setTheme] = useState<Theme>("light");
  // The inline script in the root layout applies the saved theme before first
  // paint, so the effect below only runs for changes made after mount.
  const themeInitialized = useRef(false);

  useEffect(() => {
    const isTablet = window.matchMedia(
      "(min-width: 768px) and (max-width: 1023px)",
    ).matches;
    if (isTablet) setCollapsed(true);
  }, []);

  // Restore the saved/system theme after mount. The rAF defers the state
  // update out of the effect body (react-hooks/set-state-in-effect) while
  // still running before the next paint, so the icon never flashes.
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const stored = localStorage.getItem("theme");
      const systemDark = window.matchMedia(
        "(prefers-color-scheme: dark)",
      ).matches;
      themeInitialized.current = true;
      setTheme(
        stored === "dark" || stored === "light"
          ? stored
          : systemDark
            ? "dark"
            : "light",
      );
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (!themeInitialized.current) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <ReadingModeContext.Provider value={{ readingMode, setReadingMode }}>
      <div className="h-screen flex overflow-hidden">
        {!readingMode && (
          <SideBar
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            collapsed={collapsed}
          />
        )}
        <div className="flex-1 flex flex-col overflow-y-auto">
          <Header
            onMenuClick={() => setMenuOpen(true)}
            onToggleSidebar={() => setCollapsed((c) => !c)}
            theme={theme}
            onToggleTheme={() =>
              setTheme((t) => (t === "dark" ? "light" : "dark"))
            }
          />
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </ReadingModeContext.Provider>
  );
};

export default AppShell;
