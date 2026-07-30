"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  BookOpen,
  BookMarked,
  Headphones,
  Bookmark,
  Settings,
  User,
  MessageSquare,
  X,
} from "lucide-react";
import { useI18n } from "./I18nProvider";

const navItems = [
  { labelKey: "nav.dashboard", href: "/", icon: LayoutDashboard },
  { labelKey: "nav.quran", href: "/quran", icon: BookOpen },
  { labelKey: "nav.tafsir", href: "/tafsir", icon: BookMarked },
  { labelKey: "nav.chatAssistant", href: "/chat-assistant", icon: MessageSquare },
  { labelKey: "nav.audio", href: "/audio", icon: Headphones },
  { labelKey: "nav.bookmarks", href: "/bookmarks", icon: Bookmark },
  { labelKey: "nav.settings", href: "/settings", icon: Settings },
];

type SideBarProps = {
  open: boolean;
  onClose: () => void;
  collapsed: boolean;
};

const SideBar = ({ open, onClose, collapsed }: SideBarProps) => {
  const pathname = usePathname();
  const { locale, t } = useI18n();

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/30 md:hidden"
        />
      )}

      <div
        className={`fixed md:static inset-y-0 start-0 z-40 w-[260px] ${
          collapsed ? "md:w-[72px]" : "md:w-[260px]"
        } shrink-0 h-full bg-[#F9F7F2] border-e border-[#ECEAE4] flex flex-col transition-all duration-300 ${
          open
            ? "translate-x-0"
            : // Off-canvas only on mobile; on desktop (md+) the sidebar is
              // static and always visible. max-md: scoping is required because
              // in Tailwind v4 the rtl:/ltr: rules come after md: in the
              // cascade and would otherwise win on desktop.
              "max-md:ltr:-translate-x-full max-md:rtl:translate-x-full"
        } md:translate-x-0`}
      >
        <div className="h-20 flex items-center justify-between px-6">
          {!collapsed && (
            <span className="font-['Plus_Jakarta_Sans',_sans-serif] text-xl font-bold text-[#1A1A1A]">
              {t("brand")}
            </span>
          )}
          <button
            onClick={onClose}
            className="md:hidden text-[#706F6C] hover:text-[#1A1A1A]"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {navItems.map((item) => {
            const localizedHref = `/${locale}${item.href === "/" ? "" : item.href}`;
            const isActive = pathname === localizedHref;
            const Icon = item.icon;
            const label = t(item.labelKey);

            return (
              <Link
                key={item.labelKey}
                href={localizedHref}
                onClick={onClose}
                title={label}
                className={`relative flex items-center py-2.5 rounded-[16px] font-['JetBrains_Mono',_monospace] text-[15px] transition-colors ${
                  collapsed ? "justify-center px-0" : "gap-3 ps-5 pe-4"
                } ${
                  isActive
                    ? "text-[#8B6F1E] font-semibold"
                    : "text-black/80 hover:bg-[#F0EEE7]"
                }`}
              >
                {isActive && (
                  <span
                    className={`absolute ${
                      collapsed ? "start-1" : "start-0"
                    } top-1/2 -translate-y-1/2 h-8 w-[3px] rounded-full bg-[#8B6F1E]`}
                  />
                )}
                <Icon
                  size={18}
                  className={isActive ? "text-[#6f5918]" : "text-[#706F6C]"}
                />
                {!collapsed && label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#ECEAE4]">
          <div
            className={`flex items-center gap-3 px-2 py-2 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-[#D4AF37] flex items-center justify-center text-white shrink-0">
              <User size={18} />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-['Plus_Jakarta_Sans',_sans-serif] text-sm font-semibold text-[#1A1A1A] truncate">
                  {t("user.name")}
                </p>
                <p className="font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C] truncate">
                  {t("user.tier")}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default SideBar;
