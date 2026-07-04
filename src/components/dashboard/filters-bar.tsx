"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { Select } from "@/components/ui/select";
import { Search } from "lucide-react";

export function FiltersBar({ sectors }: { sectors: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-700/40" />
        <input
          defaultValue={searchParams.get("q") ?? ""}
          onKeyDown={(e) => {
            if (e.key === "Enter") updateParam("q", (e.target as HTMLInputElement).value);
          }}
          onBlur={(e) => updateParam("q", e.target.value)}
          placeholder="Cari ticker..."
          className="h-9 w-44 rounded-md border border-border bg-paper-raised pl-8 pr-3 text-sm text-ink-900 focus:outline-none focus:ring-2 focus:ring-brand-400/40"
        />
      </div>

      <Select
        defaultValue={searchParams.get("sector") ?? ""}
        onChange={(e) => updateParam("sector", e.target.value)}
      >
        <option value="">Semua sektor</option>
        {sectors.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </Select>

      <Select
        defaultValue={searchParams.get("signal") ?? ""}
        onChange={(e) => updateParam("signal", e.target.value)}
      >
        <option value="">Semua sinyal</option>
        <option value="Buy">Buy</option>
        <option value="Hold">Hold</option>
        <option value="Sell">Sell</option>
      </Select>
    </div>
  );
}
