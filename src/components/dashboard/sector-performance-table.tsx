import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { ConfidenceMeter } from "@/components/dashboard/confidence-meter";
import { formatPercent } from "@/lib/format";
import type { getSectorPerformance } from "@/db/queries/sectors";

type SectorPerf = Awaited<ReturnType<typeof getSectorPerformance>>;

export function SectorPerformanceTable({ rows }: { rows: SectorPerf }) {
  return (
    <Table>
      <THead>
        <TR>
          <TH>Sektor</TH>
          <TH className="text-right">Jumlah ticker</TH>
          <TH className="text-right">Buy</TH>
          <TH className="text-right">Hold</TH>
          <TH className="text-right">Sell</TH>
          <TH>Confidence rata-rata</TH>
          <TH className="text-right">Return strategi (net) rata-rata</TH>
        </TR>
      </THead>
      <TBody>
        {rows.map((row) => (
          <TR key={row.sector}>
            <TD className="font-medium">{row.sector ?? "-"}</TD>
            <TD className="text-right font-mono">{row.tickerCount}</TD>
            <TD className="text-right font-mono text-signal-buy">{row.buyCount}</TD>
            <TD className="text-right font-mono text-signal-hold">{row.holdCount}</TD>
            <TD className="text-right font-mono text-signal-sell">{row.sellCount}</TD>
            <TD>
              <ConfidenceMeter value={row.avgConfidence} />
            </TD>
            <TD
              className={
                "text-right font-mono " +
                (Number(row.avgStrategyReturnNet) >= 0 ? "text-signal-buy" : "text-signal-sell")
              }
            >
              {formatPercent(row.avgStrategyReturnNet)}
            </TD>
          </TR>
        ))}
      </TBody>
    </Table>
  );
}
