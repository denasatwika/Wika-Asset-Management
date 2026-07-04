import Link from "next/link";
import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { ConfidenceMeter } from "@/components/dashboard/confidence-meter";
import { SignalBadge } from "@/components/dashboard/signal-badge";
import { getSignalScreener, getSignalCounts } from "@/db/queries/signals";
import { formatIDR, formatPercent, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { SignalType } from "@/types";

const TABS: SignalType[] = ["Buy", "Hold", "Sell"];

export default async function SignalsPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  const activeTab = (TABS.includes(searchParams.tab as SignalType)
    ? searchParams.tab
    : "Buy") as SignalType;

  const [rows, counts] = await Promise.all([
    getSignalScreener(activeTab),
    getSignalCounts(),
  ]);

  return (
    <>
      <Topbar
        title="Screener sinyal"
        description="Diurutkan dari confidence model tertinggi -- prioritaskan yang di atas untuk ditindaklanjuti."
      />

      <div className="flex gap-1 px-8 pb-3">
        {TABS.map((tab) => (
          <Link
            key={tab}
            href={{ pathname: "/signals", query: { tab } }}
            className={cn(
              "rounded-md px-4 py-2 text-sm font-medium transition-colors",
              activeTab === tab
                ? "bg-ink-900 text-paper"
                : "text-ink-700/70 hover:bg-paper-muted"
            )}
          >
            {tab}
            <span className="ml-2 font-mono text-xs opacity-70">{counts[tab]}</span>
          </Link>
        ))}
      </div>

      <div className="px-8 pb-8">
        <Card>
          <Table>
            <THead>
              <TR>
                <TH>Ticker</TH>
                <TH>Sektor</TH>
                <TH className="text-right">Harga</TH>
                <TH className="text-right">RSI14</TH>
                <TH className="text-right">MACD</TH>
                <TH>Confidence</TH>
                <TH>Konsensus DT / RF</TH>
                <TH className="text-right">Return strategi (net)</TH>
              </TR>
            </THead>
            <TBody>
              {rows.map((row) => (
                <TR key={row.ticker}>
                  <TD>
                    <Link
                      href={`/holdings/${row.ticker}`}
                      className="font-mono font-semibold text-brand-600 hover:underline"
                    >
                      {row.ticker}
                    </Link>
                  </TD>
                  <TD className="text-ink-700/80">{row.sector ?? "-"}</TD>
                  <TD className="text-right font-mono">{formatIDR(row.close)}</TD>
                  <TD className="text-right font-mono">{formatNumber(row.rsi14, 1)}</TD>
                  <TD className="text-right font-mono">{formatNumber(row.macd, 3)}</TD>
                  <TD>
                    <ConfidenceMeter value={row.confidence} />
                  </TD>
                  <TD className="flex gap-1">
                    <SignalBadge signal={row.predictedSignalDt} />
                    <SignalBadge signal={row.predictedSignalRf} />
                  </TD>
                  <TD
                    className={cn(
                      "text-right font-mono",
                      Number(row.strategyReturnNet) >= 0 ? "text-signal-buy" : "text-signal-sell"
                    )}
                  >
                    {formatPercent(row.strategyReturnNet)}
                  </TD>
                </TR>
              ))}
              {rows.length === 0 && (
                <TR>
                  <TD colSpan={8} className="py-8 text-center text-ink-700/60">
                    Tidak ada ticker dengan sinyal {activeTab} saat ini.
                  </TD>
                </TR>
              )}
            </TBody>
          </Table>
        </Card>
      </div>
    </>
  );
}
