"use client";

import { useEffect, useState } from "react";
import SideBar from "./SideBar";
import Header from "./Header";

const AppShell = ({ children }: { children: React.ReactNode }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const isTablet = window.matchMedia(
      "(min-width: 768px) and (max-width: 1023px)",
    ).matches;
    if (isTablet) setCollapsed(true);
  }, []);

  return (
    <div className="h-screen flex overflow-hidden">
      <SideBar
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        collapsed={collapsed}
      />
      <div className="flex-1 flex flex-col overflow-y-auto">
        <Header
          onMenuClick={() => setMenuOpen(true)}
          onToggleSidebar={() => setCollapsed((c) => !c)}
        />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
};

export default AppShell;
