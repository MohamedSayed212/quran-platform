"use client";

import { useState } from "react";
import { Search, Bell, Sun, Moon, User } from "lucide-react";

const Header = () => {
  const [isDark, setIsDark] = useState(false);

  return (
    <header className="h-20 w-full bg-[#F9F7F2] flex items-center px-6 gap-4">
      <div className="flex-1 flex justify-center">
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
        <button className="relative flex items-center justify-center text-[#1A1A1A] hover:text-[#D4AF37]">
          <Bell size={20} />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#D4AF37]" />
        </button>

        <button
          onClick={() => setIsDark(!isDark)}
          className="flex items-center justify-center text-[#1A1A1A] hover:text-[#D4AF37]"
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
