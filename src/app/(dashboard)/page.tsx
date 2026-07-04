import { Topbar } from "@/components/layout/topbar";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { SectorAllocationChart } from "@/components/dashboard/sector-allocation-chart";
import { HoldingsTable } from "@/components/dashboard/holdings-table";
import { getDashboardSummary } from "@/db/queries/summary";
import { getSectorPerformance } from "@/db/queries/sectors";
import { getLatestHoldings } from "@/db/queries/holdings";
import { formatPercent } from "@/lib/format";
import { Wallet, TrendingUp, Gauge, Percent } from "lucide-react";

export default async function OverviewPage() {
  const [summary, sectorPerf, holdings] = await Promise.all([
    getDashboardSummary(),
    getSectorPerformance(),
    getLatestHoldings(),
  ]);

  const totalTickers = Number(summary?.totalTickers ?? 0);
  const topByConfidence = [...holdings]
    .sort((a, b) => Number(b.confidence) - Number(a.confidence))
    .slice(0, 8);

  return (
    <>
      <Topbar
        title="Ringkasan portofolio"
        description="Snapshot sinyal terbaru di seluruh ticker yang dipantau."
        asOfDate={summary?.latestDate}
      />

      <div className="grid grid-cols-1 gap-4 px-8 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label="Ticker dipantau"
          value={String(totalTickers)}
          hint={`${summary?.buyCount ?? 0} Buy · ${summary?.holdCount ?? 0} Hold · ${summary?.sellCount ?? 0} Sell`}
          icon={<Wallet className="h-4 w-4" />}
        />
        <KpiCard
          label="Rata-rata confidence"
          value={formatPercent(summary?.avgConfidence, 1)}
          hint="Seluruh sinyal snapshot terbaru"
          icon={<Gauge className="h-4 w-4" />}
        />
        <KpiCard
          label="Return strategi (net)"
          value={formatPercent(summary?.avgStrategyReturnNet)}
          hint="Setelah biaya transaksi 0.3%"
          tone={Number(summary?.avgStrategyReturnNet) >= 0 ? "positive" : "negative"}
          icon={<TrendingUp className="h-4 w-4" />}
        />
        <KpiCard
          label="Return pasif (buy & hold)"
          value={formatPercent(summary?.avgPassiveReturn)}
          hint="Baseline pembanding strategi"
          icon={<Percent className="h-4 w-4" />}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 px-8 py-6 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Distribusi sinyal per sektor</CardTitle>
          </CardHeader>
          <CardContent>
            <SectorAllocationChart data={sectorPerf} />
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Sinyal dengan confidence tertinggi</CardTitle>
          </CardHeader>
          <HoldingsTable rows={topByConfidence} />
        </Card>
      </div>
    </>
  );
}
