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
import { useAppPreferences } from "@/hooks/useAppPreferences";

const navItems = [
  {
    label: { en: "Dashboard", ar: "الرئيسية" },
    href: "/",
    icon: LayoutDashboard,
  },
  {
    label: { en: "Quran", ar: "القرآن" },
    href: "/quran",
    icon: BookOpen,
  },
  {
    label: { en: "Tafsir", ar: "التفسير" },
    href: "/tafsir",
    icon: BookMarked,
  },
  {
    label: { en: "Chat Assistant", ar: "المساعد" },
    href: "/chat-assistant",
    icon: MessageSquare,
  },
  {
    label: { en: "Audio", ar: "الصوتيات" },
    href: "/audio",
    icon: Headphones,
  },
  {
    label: { en: "Bookmarks", ar: "المحفوظات" },
    href: "/bookmarks",
    icon: Bookmark,
  },
  {
    label: { en: "Settings", ar: "الإعدادات" },
    href: "/settings",
    icon: Settings,
  },
];

type SideBarProps = {
  open: boolean;
  onClose: () => void;
  collapsed: boolean;
};

const SideBar = ({ open, onClose, collapsed }: SideBarProps) => {
  const pathname = usePathname();
  const { language } = useAppPreferences();

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/30 md:hidden"
        />
      )}

      <div
        dir={language === "ar" ? "rtl" : "ltr"}
        className={`fixed md:static inset-y-0 left-0 z-40 w-[260px] ${
          collapsed ? "md:w-[72px]" : "md:w-[260px]"
        } shrink-0 h-full bg-[var(--surface-canvas)] border-r border-[var(--border-subtle)] flex flex-col transition-all duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="h-20 flex items-center justify-between px-6">
          {!collapsed && (
            <span className="font-['Plus_Jakarta_Sans',_sans-serif] text-xl font-bold text-[var(--text-primary)]">
              {language === "ar" ? "القرآن الكريم" : "Al-Qur'an"}
            </span>
          )}
          <button
            onClick={onClose}
            className="md:hidden text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            const label = item.label[language];

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                title={label}
                className={`relative flex items-center py-2.5 rounded-[16px] font-['JetBrains_Mono',_monospace] text-[15px] transition-colors ${
                  collapsed ? "justify-center px-0" : "gap-3 pl-5 pr-4"
                } ${
                  isActive
                    ? "text-[var(--gold-strong)] font-semibold"
                    : "text-[var(--text-primary)]/80 hover:bg-[var(--surface-hover)]"
                }`}
              >
                {isActive && (
                  <span
                    className={`absolute ${
                      collapsed ? "left-1" : "left-0"
                    } top-1/2 -translate-y-1/2 h-8 w-[3px] rounded-full bg-[var(--gold-strong)]`}
                  />
                )}
                <Icon
                  size={18}
                  className={
                    isActive
                      ? "text-[var(--gold-deep)]"
                      : "text-[var(--text-secondary)]"
                  }
                />
                {!collapsed && label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--border-subtle)]">
          <div
            className={`flex items-center gap-3 px-2 py-2 ${
              collapsed ? "justify-center" : ""
            }`}
          >
            <div className="w-9 h-9 rounded-full bg-[var(--gold)] flex items-center justify-center text-[var(--accent-foreground)] shrink-0">
              <User size={18} />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-['Plus_Jakarta_Sans',_sans-serif] text-sm font-semibold text-[var(--text-primary)] truncate">
                  {language === "ar" ? "عبدالله" : "Abdullah"}
                </p>
                <p className="font-['JetBrains_Mono',_monospace] text-xs text-[var(--text-secondary)] truncate">
                  {language === "ar" ? "عضو مميز" : "Premium Member"}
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
