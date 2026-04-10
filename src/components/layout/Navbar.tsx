"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Map, BarChart3, Tv, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const icons = { Globe, Map, BarChart3, Tv, Search } as const;

const NAV_ITEMS = [
  { href: "/", label: "Globe", icon: "Globe" as const },
  { href: "/heatmap", label: "Heatmap", icon: "Map" as const },
  { href: "/timeline", label: "Timeline", icon: "BarChart3" as const },
  { href: "/tv", label: "TV News", icon: "Tv" as const },
  { href: "/search", label: "Search", icon: "Search" as const },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-strong">
      <div className="max-w-screen-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
            <Globe className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="font-semibold text-sm tracking-tight">
            <span className="gradient-text">GDELT</span>
            <span className="text-muted-foreground ml-1">Pulse</span>
          </span>
        </Link>

        <div className="flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = icons[item.icon];
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200",
                  active
                    ? "bg-white/10 text-white shadow-sm"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="hidden md:flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse-slow" />
            <span>Live</span>
          </div>
        </div>
      </div>
    </nav>
  );
}
