import type { SignalType } from "@/types";

export const SIGNAL_STYLES: Record<
  SignalType,
  { label: string; text: string; bg: string; dot: string }
> = {
  Buy: {
    label: "Buy",
    text: "text-signal-buy",
    bg: "bg-signal-buyMuted",
    dot: "bg-signal-buy",
  },
  Hold: {
    label: "Hold",
    text: "text-signal-hold",
    bg: "bg-signal-holdMuted",
    dot: "bg-signal-hold",
  },
  Sell: {
    label: "Sell",
    text: "text-signal-sell",
    bg: "bg-signal-sellMuted",
    dot: "bg-signal-sell",
  },
};

export const NAV_ITEMS = [
  { href: "/", label: "Ringkasan", icon: "LayoutDashboard" },
  { href: "/holdings", label: "Holdings", icon: "Wallet" },
  { href: "/signals", label: "Sinyal", icon: "Radar" },
  { href: "/sectors", label: "Sektor", icon: "PieChart" },
  { href: "/models", label: "Model", icon: "GitCompare" },
] as const;
