"use client";

import { Search, Bell, Sun, Moon, Menu, PanelLeft } from "lucide-react";

type HeaderProps = {
  onMenuClick: () => void;
  onToggleSidebar: () => void;
};

const Header = ({ onMenuClick, onToggleSidebar }: HeaderProps) => {
  const toggleTheme = () => {
    const root = document.documentElement;
    const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";

    root.dataset.theme = nextTheme;
    root.style.colorScheme = nextTheme;

    try {
      localStorage.setItem("quran-theme", nextTheme);
    } catch {
      // The theme still works when storage is unavailable.
    }
  };

  return (
    <header className="sticky top-0 z-20 min-h-20 w-full bg-[var(--surface-canvas)] border-b border-[var(--border-subtle)] flex items-center justify-between px-4 sm:px-6 py-3 gap-3 sm:gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
          className="hidden md:flex text-[var(--text-primary)] hover:text-[var(--gold)] transition-colors"
        >
          <PanelLeft size={20} />
        </button>
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="md:hidden text-[var(--text-primary)] hover:text-[var(--gold)] transition-colors"
        >
          <Menu size={22} />
        </button>
        <button
          aria-label="Open search"
          className="sm:hidden text-[var(--text-secondary)] hover:text-[var(--gold)] transition-colors"
        >
          <Search size={20} />
        </button>
      </div>

      <div className="hidden sm:flex flex-1 justify-center">
        <div className="w-full max-w-sm flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--surface-muted)] border border-transparent focus-within:border-[var(--gold-muted)] focus-within:ring-2 focus-within:ring-[var(--gold-glow)] transition-[border-color,box-shadow]">
          <Search size={18} className="text-[var(--text-secondary)]" />
          <input
            type="text"
            placeholder="Search Surah, Verse or Topic..."
            aria-label="Search the Quran"
            className="w-full bg-transparent outline-none text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-['JetBrains_Mono',_monospace]"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className="md:hidden font-['Plus_Jakarta_Sans',_sans-serif] font-bold text-[var(--text-primary)]">
          Al-Qur&apos;an
        </span>

        <button
          aria-label="View notifications"
          className="hidden sm:flex relative items-center justify-center text-[var(--text-primary)] hover:text-[var(--gold)] transition-colors"
        >
          <Bell size={20} />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[var(--gold)] ring-2 ring-[var(--surface-canvas)]" />
        </button>

        <button
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="hidden sm:flex items-center justify-center text-[var(--text-primary)] hover:text-[var(--gold)] transition-colors"
        >
          <Sun size={20} className="theme-icon-light" />
          <Moon size={20} className="theme-icon-dark" />
        </button>
      </div>
    </header>
  );
};

export default Header;
