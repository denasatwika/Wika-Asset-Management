import { notFound } from "next/navigation";
import { Topbar } from "@/components/layout/topbar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { SignalBadge } from "@/components/dashboard/signal-badge";
import { PriceChart, RsiChart } from "@/components/dashboard/price-indicator-chart";
import { getTickerHistory, getTickerLatest } from "@/db/queries/holdings";
import { formatIDR, formatPercent, formatNumber, formatDate } from "@/lib/format";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";

export default async function TickerDetailPage({
  params,
}: {
  params: { ticker: string };
}) {
  const [latest, history] = await Promise.all([
    getTickerLatest(params.ticker),
    getTickerHistory(params.ticker),
  ]);

  if (!latest) notFound();

  const recentHistory = history.slice(-10).reverse();

  return (
    <>
      <Topbar
        title={latest.ticker}
        description={latest.sector ?? "Sektor tidak diketahui"}
        asOfDate={latest.date}
      />

      <div className="grid grid-cols-1 gap-4 px-8 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Harga terakhir" value={formatIDR(latest.close)} />
        <KpiCard
          label="Sinyal model utama"
          value={<SignalBadge signal={latest.predictedSignal} />}
        />
        <KpiCard
          label="Return strategi (net)"
          value={formatPercent(latest.strategyReturnNet)}
          tone={Number(latest.strategyReturnNet) >= 0 ? "positive" : "negative"}
        />
        <KpiCard label="RSI14" value={formatNumber(latest.rsi14, 1)} />
      </div>

      <div className="grid grid-cols-1 gap-4 px-8 py-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Harga penutupan</CardTitle>
          </CardHeader>
          <CardContent>
            <PriceChart rows={history} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>RSI14</CardTitle>
          </CardHeader>
          <CardContent>
            <RsiChart rows={history} />
          </CardContent>
        </Card>
      </div>

      <div className="px-8 pb-8">
        <Card>
          <CardHeader>
            <CardTitle>Riwayat prediksi (10 hari terakhir)</CardTitle>
          </CardHeader>
          <Table>
            <THead>
              <TR>
                <TH>Tanggal</TH>
                <TH className="text-right">Close</TH>
                <TH>Manual DT</TH>
                <TH>sklearn DT</TH>
                <TH>Random Forest</TH>
                <TH>Confidence</TH>
              </TR>
            </THead>
            <TBody>
              {recentHistory.map((row) => (
                <TR key={row.id}>
                  <TD>{formatDate(row.date)}</TD>
                  <TD className="text-right font-mono">{formatIDR(row.close)}</TD>
                  <TD>
                    <SignalBadge signal={row.predictedSignalManual} />
                  </TD>
                  <TD>
                    <SignalBadge signal={row.predictedSignalDt} />
                  </TD>
                  <TD>
                    <SignalBadge signal={row.predictedSignalRf} />
                  </TD>
                  <TD className="font-mono">{formatPercent(row.confidence, 0)}</TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </Card>
      </div>
    </>
  );
}
