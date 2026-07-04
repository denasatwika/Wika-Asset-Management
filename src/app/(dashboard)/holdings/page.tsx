import { Topbar } from "@/components/layout/topbar";
import { Card } from "@/components/ui/card";
import { FiltersBar } from "@/components/dashboard/filters-bar";
import { HoldingsTable } from "@/components/dashboard/holdings-table";
import { getLatestHoldings, getSectorList } from "@/db/queries/holdings";
import type { SignalType } from "@/types";

export default async function HoldingsPage({
  searchParams,
}: {
  searchParams: { sector?: string; signal?: string; q?: string };
}) {
  const [rows, sectors] = await Promise.all([
    getLatestHoldings({
      sector: searchParams.sector || undefined,
      signal: (searchParams.signal as SignalType) || undefined,
      search: searchParams.q || undefined,
    }),
    getSectorList(),
  ]);

  return (
    <>
      <Topbar
        title="Holdings"
        description={`${rows.length} ticker cocok dengan filter saat ini.`}
      />

      <div className="px-8 pb-3">
        <FiltersBar sectors={sectors} />
      </div>

      <div className="px-8 pb-8">
        <Card>
          <HoldingsTable rows={rows} />
        </Card>
      </div>
    </>
  );
}
