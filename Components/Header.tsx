"use client";

import { useEffect } from "react";
import { Search, Bell, Sun, Moon, User, Menu, PanelLeft } from "lucide-react";

type HeaderProps = {
  onMenuClick: () => void;
  onToggleSidebar: () => void;
};

const Header = ({ onMenuClick, onToggleSidebar }: HeaderProps) => {
  // the theme lives on <html data-theme="...">, not in React state, so the
  // server and the browser always render the same HTML

  // re-apply the theme the user picked last time
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme) document.documentElement.dataset.theme = savedTheme;
  }, []);

  const toggleTheme = () => {
    const html = document.documentElement;
    const nextTheme = html.dataset.theme === "light" ? "dark" : "light";
    html.dataset.theme = nextTheme;
    localStorage.setItem("theme", nextTheme);
  };

  return (
    <header className="sticky top-0 z-20 min-h-20 w-full bg-[var(--background)] border-b border-[var(--border)] flex items-center justify-between px-4 sm:px-6 py-3 gap-3 sm:gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="hidden md:flex text-[var(--text-primary)] hover:text-[var(--accent)]"
        >
          <PanelLeft size={20} />
        </button>
        <button
          onClick={onMenuClick}
          className="md:hidden text-[var(--text-primary)] hover:text-[var(--accent)]"
        >
          <Menu size={22} />
        </button>
        <button className="sm:hidden text-[var(--text-secondary)] hover:text-[var(--accent)]">
          <Search size={20} />
        </button>
      </div>

      <div className="hidden sm:flex flex-1 justify-center">
        <div className="w-full max-w-sm flex items-center gap-2 px-4 py-2.5 rounded-full bg-[var(--surface)]">
          <Search size={18} className="text-[var(--text-secondary)]" />
          <input
            type="text"
            placeholder="Search Surah, Verse or Topic..."
            className="w-full bg-transparent outline-none text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] font-['JetBrains_Mono',_monospace]"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className="md:hidden font-['Plus_Jakarta_Sans',_sans-serif] font-bold text-[var(--text-primary)]">
          Al-Qur&apos;an
        </span>

        <button className="hidden sm:flex relative items-center justify-center text-[var(--text-primary)] hover:text-[var(--accent)]">
          <Bell size={20} />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[var(--accent)]" />
        </button>

        <button
          onClick={toggleTheme}
          title="Toggle dark / light mode"
          className="hidden sm:flex items-center justify-center text-[var(--text-primary)] hover:text-[var(--accent)] cursor-pointer"
        >
          {/* both icons are always rendered; theme.css shows only the right one */}
          <Sun size={20} className="theme-icon-sun" />
          <Moon size={20} className="theme-icon-moon" />
        </button>

        <div className="w-9 h-9 rounded-full bg-[var(--accent)] flex items-center justify-center text-[var(--on-accent)] shrink-0">
          <User size={18} />
        </div>
      </div>
    </header>
  );
};

export default Header;
