"use client";

import { useState } from "react";
import { Search, Bell, Sun, Moon, User, Menu, PanelLeft } from "lucide-react";

type HeaderProps = {
  onMenuClick: () => void;
  onToggleSidebar: () => void;
};

const Header = ({ onMenuClick, onToggleSidebar }: HeaderProps) => {
  const [isDark, setIsDark] = useState(false);

  return (
    <header className="sticky top-0 z-20 min-h-20 w-full bg-[#F9F7F2] border-b border-[#ECEAE4] flex items-center justify-between px-4 sm:px-6 py-3 gap-3 sm:gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="hidden md:flex text-[#1A1A1A] hover:text-[#D4AF37]"
        >
          <PanelLeft size={20} />
        </button>
        <button
          onClick={onMenuClick}
          className="md:hidden text-[#1A1A1A] hover:text-[#D4AF37]"
        >
          <Menu size={22} />
        </button>
        <button className="sm:hidden text-[#706F6C] hover:text-[#D4AF37]">
          <Search size={20} />
        </button>
      </div>

      <div className="hidden sm:flex flex-1 justify-center">
        <div className="w-full max-w-sm flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#F0EEE7]">
          <Search size={18} className="text-[#706F6C]" />
          <input
            type="text"
            placeholder="Search Surah, Verse or Topic..."
            className="w-full bg-transparent outline-none text-sm text-[#1A1A1A] placeholder:text-[#706F6C] font-['JetBrains_Mono',_monospace]"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className="md:hidden font-['Plus_Jakarta_Sans',_sans-serif] font-bold text-[#1A1A1A]">
          Al-Qur&apos;an
        </span>

        <button className="hidden sm:flex relative items-center justify-center text-[#1A1A1A] hover:text-[#D4AF37]">
          <Bell size={20} />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#D4AF37]" />
        </button>

        <button
          onClick={() => setIsDark(!isDark)}
          className="hidden sm:flex items-center justify-center text-[#1A1A1A] hover:text-[#D4AF37]"
        >
          {isDark ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        <div className="w-9 h-9 rounded-full bg-[#D4AF37] flex items-center justify-center text-white shrink-0">
          <User size={18} />
        </div>
      </div>
    </header>
  );
};

export default Header;
