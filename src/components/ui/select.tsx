import { cn } from "@/lib/utils";
import type { SelectHTMLAttributes } from "react";

export function Select({ className, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      className={cn(
        "h-9 rounded-md border border-border bg-paper-raised px-3 text-sm text-ink-900",
        "focus:outline-none focus:ring-2 focus:ring-brand-400/40",
        className
      )}
      {...props}
    />
  );
}
