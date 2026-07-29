"use client";

import { createContext, useEffect, useState } from "react";
import SideBar from "./SideBar";
import Header from "./Header";

// Shared "Reading Mode" toggle. The Sidebar lives here in AppShell, but the
// button that turns Reading Mode on/off lives on the Quran page, so we need
// a small Context to let that page read/set this one boolean.
type ReadingModeContextValue = {
  readingMode: boolean;
  setReadingMode: (value: boolean) => void;
};

export const ReadingModeContext = createContext<ReadingModeContextValue>({
  readingMode: false,
  setReadingMode: () => {},
});

const AppShell = ({ children }: { children: React.ReactNode }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [readingMode, setReadingMode] = useState(false);

  useEffect(() => {
    const isTablet = window.matchMedia(
      "(min-width: 768px) and (max-width: 1023px)",
    ).matches;

    const frame = requestAnimationFrame(() => {
      if (isTablet) setCollapsed(true);
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <ReadingModeContext.Provider value={{ readingMode, setReadingMode }}>
      <div className="h-screen flex overflow-hidden bg-[var(--surface-canvas)] text-[var(--text-primary)]">
        {!readingMode && (
          <SideBar
            open={menuOpen}
            onClose={() => setMenuOpen(false)}
            collapsed={collapsed}
          />
        )}
        <div className="relative flex min-w-0 flex-1 flex-col overflow-hidden">
          <Header
            onMenuClick={() => setMenuOpen(true)}
            onToggleSidebar={() => setCollapsed((c) => !c)}
          />
          <main className="min-h-0 flex-1 overflow-y-auto pt-20">
            {children}
          </main>
        </div>
      </div>
    </ReadingModeContext.Provider>
  );
};

export default AppShell;
