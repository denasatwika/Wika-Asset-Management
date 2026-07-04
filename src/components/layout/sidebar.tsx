"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Wallet,
  Radar,
  PieChart,
  GitCompare,
  LineChart,
} from "lucide-react";
import { NAV_ITEMS } from "@/lib/constants";
import { cn } from "@/lib/utils";

const ICONS = {
  LayoutDashboard,
  Wallet,
  Radar,
  PieChart,
  GitCompare,
} as const;

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-ink-800 bg-ink-950 text-paper md:flex">
      <div className="flex items-center gap-2 px-5 py-5">
        <LineChart className="h-5 w-5 text-brand-400" strokeWidth={2.25} />
        <div className="font-display text-[15px] font-medium tracking-tight">
          Nawala Aset
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = ICONS[item.icon];
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-[13px] font-medium text-paper/70 transition-colors",
                "hover:bg-white/5 hover:text-paper",
                active && "bg-brand-500/20 text-paper"
              )}
            >
              <Icon className="h-4 w-4" strokeWidth={2} />
              {item.label}
              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-brand-400" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-ink-800 px-5 py-4 text-[11px] leading-relaxed text-paper/45">
        Sinyal dihasilkan dari pipeline Decision Tree/Random Forest berbasis
        indikator teknikal &amp; rasio fundamental IDX. Bukan rekomendasi
        final -- gunakan sebagai alat bantu keputusan.
      </div>
    </aside>
  );
}
