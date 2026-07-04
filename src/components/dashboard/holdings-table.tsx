import Link from "next/link";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { SignalBadge } from "@/components/dashboard/signal-badge";
import { ConfidenceMeter } from "@/components/dashboard/confidence-meter";
import { formatIDR, formatPercent, formatDate, formatNumber } from "@/lib/format";
import type { getLatestHoldings } from "@/db/queries/holdings";

type Holdings = Awaited<ReturnType<typeof getLatestHoldings>>;

export function HoldingsTable({ rows }: { rows: Holdings }) {
  if (rows.length === 0) {
    return (
      <div className="px-5 py-12 text-center text-sm text-ink-700/60">
        Tidak ada holding yang cocok dengan filter saat ini.
      </div>
    );
  }

  return (
    <Table>
      <THead>
        <TR>
          <TH>Ticker</TH>
          <TH>Sektor</TH>
          <TH className="text-right">Harga</TH>
          <TH className="text-right">RSI14</TH>
          <TH>Sinyal</TH>
          <TH>Confidence</TH>
          <TH className="text-right">Return Strategi (net)</TH>
          <TH className="text-right">Per tanggal</TH>
        </TR>
      </THead>
      <TBody>
        {rows.map((row) => (
          <TR key={row.id}>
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
            <TD>
              <SignalBadge signal={row.predictedSignal} />
            </TD>
            <TD>
              <ConfidenceMeter value={row.confidence} />
            </TD>
            <TD
              className={
                "text-right font-mono " +
                (Number(row.strategyReturnNet) >= 0 ? "text-signal-buy" : "text-signal-sell")
              }
            >
              {formatPercent(row.strategyReturnNet)}
            </TD>
            <TD className="text-right text-ink-700/60">{formatDate(row.date)}</TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
