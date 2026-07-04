import { Topbar } from "@/components/layout/topbar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { SectorAllocationChart } from "@/components/dashboard/sector-allocation-chart";
import { SectorPerformanceTable } from "@/components/dashboard/sector-performance-table";
import { getSectorPerformance } from "@/db/queries/sectors";

export default async function SectorsPage() {
  const rows = await getSectorPerformance();

  return (
    <>
      <Topbar
        title="Performa sektor"
        description="Agregasi dari snapshot terbaru tiap ticker, dikelompokkan per sektor."
      />

      <div className="px-8 pb-6">
        <Card>
          <CardHeader>
            <CardTitle>Distribusi sinyal per sektor</CardTitle>
          </CardHeader>
          <CardContent>
            <SectorAllocationChart data={rows} />
          </CardContent>
        </Card>
      </div>

      <div className="px-8 pb-8">
        <Card>
          <CardHeader>
            <CardTitle>Detail metrik per sektor</CardTitle>
          </CardHeader>
          <SectorPerformanceTable rows={rows} />
        </Card>
      </div>
    </>
  );
}
