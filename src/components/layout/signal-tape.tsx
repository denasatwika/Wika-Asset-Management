import { getLatestHoldings } from "@/db/queries/holdings";
import { formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Elemen signature halaman: pita sinyal berjalan (mirip ticker tape lantai
 * bursa), menampilkan sinyal Buy/Sell dengan confidence tertinggi. Konten
 * digandakan sekali supaya animasi CSS bisa loop mulus (translateX -50%).
 * Menghormati prefers-reduced-motion lewat kelas `motion-reduce:animate-none`.
 */
export async function SignalTape() {
  const holdings = await getLatestHoldings();

  const notable = holdings
    .filter((h) => h.predictedSignal !== "Hold")
    .sort((a, b) => Number(b.confidence) - Number(a.confidence))
    .slice(0, 14);

  if (notable.length === 0) {
    return (
      <div className="border-b border-border bg-ink-900 px-5 py-2 text-xs text-paper/60">
        Belum ada data sinyal -- jalankan `npm run db:import` untuk memuat CSV hasil model.
      </div>
    );
  }

  const items = [...notable, ...notable];

  return (
    <div className="overflow-hidden border-b border-border bg-ink-900">
      <div className="flex w-max animate-tape gap-8 whitespace-nowrap px-5 py-2 motion-reduce:animate-none">
        {items.map((h, i) => (
          <span key={`${h.ticker}-${i}`} className="flex items-center gap-2 text-xs font-mono">
            <span className="font-semibold text-paper">{h.ticker}</span>
            <span
              className={cn(
                "font-medium",
                h.predictedSignal === "Buy" ? "text-signal-buy" : "text-signal-sell"
              )}
            >
              {h.predictedSignal === "Buy" ? "▲ BUY" : "▼ SELL"}
            </span>
            <span className="text-paper/50">
              conf {formatPercent(h.confidence, 0)}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
