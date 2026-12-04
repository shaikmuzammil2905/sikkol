"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, PlayCircle, FileText, MoreHorizontal } from "lucide-react";

export function MobileBottomNav() {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return null;
  }

  const tabs = [
    { label: "Home", href: "/", icon: Home, match: (p: string) => p === "/" },
    {
      label: "Categories",
      href: "/categories",
      icon: LayoutGrid,
      match: (p: string) => p.startsWith("/categories") || p.startsWith("/category"),
    },
    {
      label: "Video",
      href: "/videos",
      icon: PlayCircle,
      match: (p: string) => p.startsWith("/videos"),
    },
    {
      label: "Latest",
      href: "/latest",
      icon: FileText,
      match: (p: string) => p.startsWith("/latest"),
    },
    {
      label: "More",
      href: "/more",
      icon: MoreHorizontal,
      match: (p: string) =>
        p.startsWith("/more") ||
        p.startsWith("/page/") ||
        p.startsWith("/grievance") ||
        p.startsWith("/advertise"),
    },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#006B35] border-t border-white/15 pb-safe shadow-[0_-4px_12px_rgba(0,0,0,0.15)]"
    >
      <div className="grid grid-cols-5 items-center px-1 pt-1.5 pb-1">
        {tabs.map((tab) => {
          const active = tab.match(pathname || "/");
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex flex-col items-center justify-center py-1 px-1 rounded-xl transition ${
                active
                  ? "bg-[#FFD000] text-[#111111] font-bold shadow-sm"
                  : "text-white/90 hover:text-white"
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? "text-[#111111]" : "text-white"}`} />
              <span className="text-[11px] leading-tight mt-0.5 truncate max-w-full">
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
