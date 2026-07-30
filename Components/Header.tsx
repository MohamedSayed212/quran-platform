"use client";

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
  theme: "light" | "dark";
  onToggleTheme: () => void;
};

const Header = ({
  onMenuClick,
  onToggleSidebar,
  theme,
  onToggleTheme,
}: HeaderProps) => {
  const pathname = usePathname();
  const { locale, t } = useI18n();

  // Same page, other language: swap the leading /ar or /en segment
  const otherLocale: Locale = locales.find((l) => l !== locale) ?? "en";
  const alternatePath =
    pathname.replace(new RegExp(`^/(${locales.join("|")})(/|$)`), `/${otherLocale}$2`) ||
    `/${otherLocale}`;

  return (
    <header className="sticky top-0 z-20 min-h-20 w-full bg-paper border-b border-line flex items-center justify-between px-4 sm:px-6 py-3 gap-3 sm:gap-4">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="hidden md:flex text-ink hover:text-gold"
        >
          <PanelLeft size={20} />
        </button>
        <button
          onClick={onMenuClick}
          className="md:hidden text-ink hover:text-gold"
        >
          <Menu size={22} />
        </button>
        <button className="sm:hidden text-muted hover:text-gold">
          <Search size={20} />
        </button>
      </div>

      <div className="hidden sm:flex flex-1 justify-center">
        <div className="w-full max-w-sm flex items-center gap-2 px-4 py-2.5 rounded-full bg-subtle">
          <Search size={18} className="text-muted" />
          <input
            type="text"
            placeholder={t("header.searchPlaceholder")}
            className="w-full bg-transparent outline-none text-sm text-ink placeholder:text-muted font-['JetBrains_Mono',_monospace]"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className="md:hidden font-['Plus_Jakarta_Sans',_sans-serif] font-bold text-ink">
          {t("brand")}
        </span>

        <Link
          href={alternatePath}
          title={t("header.switchLanguage")}
          className="hidden sm:flex items-center gap-1.5 text-ink hover:text-gold"
        >
          <Languages size={20} />
          <span className="font-['JetBrains_Mono',_monospace] text-xs">
            {localeNames[otherLocale]}
          </span>
        </Link>

        <button className="hidden sm:flex relative items-center justify-center text-ink hover:text-gold">
          <Bell size={20} />
          <span className="absolute -top-0.5 -end-0.5 w-2 h-2 rounded-full bg-gold" />
        </button>

        <button
          onClick={onToggleTheme}
          title={t("header.themeToggle")}
          className="hidden sm:flex items-center justify-center text-ink hover:text-gold"
        >
          {theme === "dark" ? <Moon size={20} /> : <Sun size={20} />}
        </button>

        <div className="w-9 h-9 rounded-full bg-gold flex items-center justify-center text-white shrink-0">
          <User size={18} />
        </div>
      </div>
    </header>
  );
};

export default Header;
