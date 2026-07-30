"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  Bell,
  Sun,
  Moon,
  User,
  Menu,
  PanelLeft,
  Languages,
} from "lucide-react";
import { useI18n } from "./I18nProvider";
import { localeNames, locales, type Locale } from "@/lib/i18n/config";

type HeaderProps = {
  onMenuClick: () => void;
  onToggleSidebar: () => void;
};

const Header = ({ onMenuClick, onToggleSidebar }: HeaderProps) => {
  const [isDark, setIsDark] = useState(false);
  const pathname = usePathname();
  const { locale, t } = useI18n();

  // Same page, other language: swap the leading /ar or /en segment
  const otherLocale: Locale = locales.find((l) => l !== locale) ?? "en";
  const alternatePath =
    pathname.replace(new RegExp(`^/(${locales.join("|")})(/|$)`), `/${otherLocale}$2`) ||
    `/${otherLocale}`;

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
            placeholder={t("header.searchPlaceholder")}
            className="w-full bg-transparent outline-none text-sm text-[#1A1A1A] placeholder:text-[#706F6C] font-['JetBrains_Mono',_monospace]"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className="md:hidden font-['Plus_Jakarta_Sans',_sans-serif] font-bold text-[#1A1A1A]">
          {t("brand")}
        </span>

        <Link
          href={alternatePath}
          title={t("header.switchLanguage")}
          className="hidden sm:flex items-center gap-1.5 text-[#1A1A1A] hover:text-[#D4AF37]"
        >
          <Languages size={20} />
          <span className="font-['JetBrains_Mono',_monospace] text-xs">
            {localeNames[otherLocale]}
          </span>
        </Link>

        <button className="hidden sm:flex relative items-center justify-center text-[#1A1A1A] hover:text-[#D4AF37]">
          <Bell size={20} />
          <span className="absolute -top-0.5 -end-0.5 w-2 h-2 rounded-full bg-[#D4AF37]" />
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
