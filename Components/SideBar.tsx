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

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Quran", href: "/quran", icon: BookOpen },
  { label: "Tafsir", href: "/tafsir", icon: BookMarked },
  { label: "Chat Assistant", href: "/chat-assistant", icon: MessageSquare },
  { label: "Audio", href: "/audio", icon: Headphones },
  { label: "Bookmarks", href: "/bookmarks", icon: Bookmark },
  { label: "Settings", href: "/settings", icon: Settings },
];

type SideBarProps = {
  open: boolean;
  onClose: () => void;
  collapsed: boolean;
};

const SideBar = ({ open, onClose, collapsed }: SideBarProps) => {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-black/30 md:hidden"
        />
      )}

      <div
        className={`fixed md:static inset-y-0 left-0 z-40 w-[260px] ${
          collapsed ? "md:w-[72px]" : "md:w-[260px]"
        } shrink-0 h-full bg-[#F9F7F2] border-r border-[#ECEAE4] flex flex-col transition-all duration-300 ${
          open ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="h-20 flex items-center justify-between px-6">
          {!collapsed && (
            <span className="font-['Plus_Jakarta_Sans',_sans-serif] text-xl font-bold text-[#1A1A1A]">
              Al-Qur&apos;an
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
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={onClose}
                title={item.label}
                className={`relative flex items-center py-2.5 rounded-[16px] font-['JetBrains_Mono',_monospace] text-[15px] transition-colors ${
                  collapsed ? "justify-center px-0" : "gap-3 pl-5 pr-4"
                } ${
                  isActive
                    ? "text-[#8B6F1E] font-semibold"
                    : "text-black/80 hover:bg-[#F0EEE7]"
                }`}
              >
                {isActive && (
                  <span
                    className={`absolute ${
                      collapsed ? "left-1" : "left-0"
                    } top-1/2 -translate-y-1/2 h-8 w-[3px] rounded-full bg-[#8B6F1E]`}
                  />
                )}
                <Icon
                  size={18}
                  className={isActive ? "text-[#6f5918]" : "text-[#706F6C]"}
                />
                {!collapsed && item.label}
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
                  Abdullah
                </p>
                <p className="font-['JetBrains_Mono',_monospace] text-xs text-[#706F6C] truncate">
                  Premium Member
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
