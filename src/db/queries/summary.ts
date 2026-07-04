import "server-only";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { stockPredictions } from "@/db/schema";
import { latestDatePerTicker } from "./holdings";

/** KPI utama untuk kartu ringkasan di halaman overview. */
export async function getDashboardSummary() {
  const latest = latestDatePerTicker();

  const [row] = await db
    .select({
      totalTickers: sql<number>`count(*)`.as("total_tickers"),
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
      avgPassiveReturn: sql<number>`avg(${stockPredictions.futureReturn})`.as(
        "avg_passive_return"
      ),
      latestDate: sql<string>`max(${stockPredictions.date})`.as("latest_date"),
      modelUsed: sql<string>`max(${stockPredictions.modelUsed})`.as("model_used"),
    })
    .from(stockPredictions)
    .innerJoin(
      latest,
      and(
        eq(stockPredictions.ticker, latest.ticker),
        eq(stockPredictions.date, latest.maxDate)
      )
    );

  return row;
}
