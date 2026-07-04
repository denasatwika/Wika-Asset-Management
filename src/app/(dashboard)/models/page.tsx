import { Topbar } from "@/components/layout/topbar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { ModelComparisonChart } from "@/components/dashboard/model-comparison-chart";
import { getModelComparison } from "@/db/queries/models";
import { formatPercent } from "@/lib/format";

export default async function ModelsPage() {
  const stats = await getModelComparison();
  const totalLabeled = Number(stats?.totalLabeled ?? 0);

  const rate = (correct: number | null | undefined) =>
    totalLabeled > 0 ? Number(correct ?? 0) / totalLabeled : 0;

  const chartData = [
    {
      model: "Manual DT (Utama)",
      accuracy: rate(stats?.manualCorrect),
      strategyReturn: Number(stats?.avgReturnManual ?? 0),
    },
    {
      model: "sklearn DT",
      accuracy: rate(stats?.dtCorrect),
      strategyReturn: Number(stats?.avgReturnDt ?? 0),
    },
    {
      model: "Random Forest",
      accuracy: rate(stats?.rfCorrect),
      strategyReturn: Number(stats?.avgReturnRf ?? 0),
    },
  ];

  return (
    <>
      <Topbar
        title="Perbandingan model"
        description="Agreement rate terhadap label aktual & simulasi return berbasis seluruh histori yang tersimpan."
      />

      <div className="grid grid-cols-1 gap-4 px-8 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Baris berlabel" value={String(totalLabeled)} hint="Sample dasar perhitungan" />
        <KpiCard
          label="Model utama"
          value={formatPercent(rate(stats?.manualCorrect), 1)}
          hint="Manual Decision Tree"
        />
        <KpiCard
          label="Return pasif"
          value={formatPercent(stats?.avgPassiveReturn)}
          hint="Baseline buy & hold semua ticker"
        />
        <KpiCard
          label="Model terbaik (return)"
          value={
            [...chartData].sort((a, b) => b.strategyReturn - a.strategyReturn)[0]?.model ?? "-"
          }
        />
      </div>

      <div className="px-8 py-6">
        <Card>
          <CardHeader>
            <CardTitle>Manual DT vs sklearn DT vs Random Forest</CardTitle>
          </CardHeader>
          <CardContent>
            <ModelComparisonChart data={chartData} />
          </CardContent>
        </Card>
      </div>

      <div className="px-8 pb-8 text-xs leading-relaxed text-ink-700/60">
        Catatan: angka di halaman ini dihitung berjalan dari seluruh baris yang
        tersimpan di database (bukan classification report train/test split
        di notebook Bab 6). Gunakan untuk pemantauan tren, bukan pengganti
        evaluasi macro-F1 resmi di paper.
      </div>
    </>
  );
}
