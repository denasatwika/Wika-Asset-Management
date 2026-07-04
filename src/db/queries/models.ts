import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { stockPredictions } from "@/db/schema";

/**
 * Perbandingan 3 model berbasis SELURUH histori (bukan cuma snapshot
 * terbaru), supaya sampelnya besar. Ini bukan pengganti classification
 * report Bab 6/6.1 di notebook (yang pakai train/test split & macro-F1
 * sebenarnya) -- ini metrik "agreement rate" berjalan untuk dipantau di
 * dashboard, dan rata-rata Strategy_Return sebagai simulasi backtest.
 *
 * accuracy_vs_actual dihitung hanya pada baris yang actual_signal
 * sudah diketahui (bukan NULL/masih menunggu horizon N hari ke depan).
 */
export async function getModelComparison() {
  const [row] = await db
    .select({
      totalLabeled: sql<number>`sum(case when ${stockPredictions.actualSignal} is not null then 1 else 0 end)`.as(
        "total_labeled"
      ),
      manualCorrect: sql<number>`sum(case when ${stockPredictions.predictedSignalManual} = ${stockPredictions.actualSignal} then 1 else 0 end)`.as(
        "manual_correct"
      ),
      dtCorrect: sql<number>`sum(case when ${stockPredictions.predictedSignalDt} = ${stockPredictions.actualSignal} then 1 else 0 end)`.as(
        "dt_correct"
      ),
      rfCorrect: sql<number>`sum(case when ${stockPredictions.predictedSignalRf} = ${stockPredictions.actualSignal} then 1 else 0 end)`.as(
        "rf_correct"
      ),
      avgReturnManual: sql<number>`avg(case when ${stockPredictions.predictedSignalManual} = 'Buy' then ${stockPredictions.futureReturn} else 0 end)`.as(
        "avg_return_manual"
      ),
      avgReturnDt: sql<number>`avg(case when ${stockPredictions.predictedSignalDt} = 'Buy' then ${stockPredictions.futureReturn} else 0 end)`.as(
        "avg_return_dt"
      ),
      avgReturnRf: sql<number>`avg(case when ${stockPredictions.predictedSignalRf} = 'Buy' then ${stockPredictions.futureReturn} else 0 end)`.as(
        "avg_return_rf"
      ),
      avgPassiveReturn: sql<number>`avg(${stockPredictions.futureReturn})`.as(
        "avg_passive_return"
      ),
    })
    .from(stockPredictions);

  return row;
}
