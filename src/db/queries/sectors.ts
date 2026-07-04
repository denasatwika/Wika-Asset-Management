import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { stockPredictions } from "@/db/schema";
import { latestDatePerTicker } from "./holdings";

/**
 * Ringkasan per sektor berdasarkan snapshot terbaru tiap ticker:
 * - jumlah ticker & distribusi sinyal
 * - rata-rata confidence
 * - rata-rata Strategy_Return_Manual_Net (angka realistis setelah biaya transaksi)
 *
 * Dipakai untuk halaman /sectors sebagai dasar alokasi aset per sektor.
 */
export async function getSectorPerformance() {
  const latest = latestDatePerTicker();

  return db
    .select({
      sector: stockPredictions.sector,
      tickerCount: sql<number>`count(*)`.as("ticker_count"),
      buyCount: sql<number>`sum(case when ${stockPredictions.predictedSignal} = 'Buy' then 1 else 0 end)`.as(
        "buy_count"
      ),
      holdCount: sql<number>`sum(case when ${stockPredictions.predictedSignal} = 'Hold' then 1 else 0 end)`.as(
        "hold_count"
      ),
      sellCount: sql<number>`sum(case when ${stockPredictions.predictedSignal} = 'Sell' then 1 else 0 end)`.as(
        "sell_count"
      ),
      avgConfidence: sql<number>`avg(${stockPredictions.confidence})`.as("avg_confidence"),
      avgStrategyReturnNet: sql<number>`avg(${stockPredictions.strategyReturnNet})`.as(
        "avg_strategy_return_net"
      ),
    })
    .from(stockPredictions)
    .innerJoin(
      latest,
      and(
        eq(stockPredictions.ticker, latest.ticker),
        eq(stockPredictions.date, latest.maxDate)
      )
    )
    .where(sql`${stockPredictions.sector} is not null`)
    .groupBy(stockPredictions.sector)
    .orderBy(sql`avg_strategy_return_net desc`);
}
