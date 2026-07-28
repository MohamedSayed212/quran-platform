"use client";

import { useState } from "react";
import SideBar from "./SideBar";
import Header from "./Header";

const AppShell = ({ children }: { children: React.ReactNode }) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="h-screen flex overflow-hidden">
      <SideBar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex-1 flex flex-col overflow-y-auto">
        <Header onMenuClick={() => setMenuOpen(true)} />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
};

export default AppShell;
