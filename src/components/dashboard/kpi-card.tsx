import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

export function KpiCard({
  label,
  value,
  hint,
  tone = "neutral",
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: "neutral" | "positive" | "negative";
  icon?: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-paper-raised p-5 shadow-card">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium uppercase tracking-wider text-ink-700/55">
          {label}
        </span>
        {icon && <span className="text-ink-700/40">{icon}</span>}
      </div>
      <div
        className={cn(
          "mt-2 font-display text-2xl font-medium tracking-tight",
          tone === "positive" && "text-signal-buy",
          tone === "negative" && "text-signal-sell",
          tone === "neutral" && "text-ink-900"
        )}
      >
        {value}
      </div>
      {hint && <div className="mt-1 text-xs text-ink-700/55">{hint}</div>}
    </div>
  );
}
