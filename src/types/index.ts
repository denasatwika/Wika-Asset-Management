export type SignalType = "Buy" | "Hold" | "Sell";

export interface HoldingsSearchParams {
  sector?: string;
  signal?: SignalType;
  q?: string;
}
