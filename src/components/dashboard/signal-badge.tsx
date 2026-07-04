import { Badge } from "@/components/ui/badge";
import { SIGNAL_STYLES } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { SignalType } from "@/types";

export function SignalBadge({ signal }: { signal: string | null }) {
  if (!signal || !(signal in SIGNAL_STYLES)) {
    return <Badge className="bg-paper-muted text-ink-700/60">-</Badge>;
  }

  const style = SIGNAL_STYLES[signal as SignalType];

  return (
    <Badge className={cn(style.bg, style.text)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
      {style.label}
    </Badge>
  );
}
