import "server-only";
import { and, eq, desc } from "drizzle-orm";
import { db } from "@/db";
import { stockPredictions } from "@/db/schema";
import { latestDatePerTicker } from "./holdings";
import type { SignalType } from "@/types";

/**
 * Screener sinyal: ambil snapshot terbaru per ticker untuk satu jenis
 * sinyal (Buy/Hold/Sell), diurutkan dari confidence tertinggi -- ini
 * yang paling relevan buat manajer investasi memprioritaskan mana
 * yang ditindaklanjuti duluan.
 */
export async function getSignalScreener(signal: SignalType, sector?: string) {
  const latest = latestDatePerTicker();

  const conditions = [eq(stockPredictions.predictedSignal, signal)];
  if (sector) conditions.push(eq(stockPredictions.sector, sector));

  return db
    .select({
      ticker: stockPredictions.ticker,
      sector: stockPredictions.sector,
      date: stockPredictions.date,
      close: stockPredictions.close,
      confidence: stockPredictions.confidence,
      rsi14: stockPredictions.rsi14,
      macd: stockPredictions.macd,
      strategyReturnNet: stockPredictions.strategyReturnNet,
      predictedSignalDt: stockPredictions.predictedSignalDt,
      predictedSignalRf: stockPredictions.predictedSignalRf,
    })
    .from(stockPredictions)
    .innerJoin(
      latest,
      and(
        eq(stockPredictions.ticker, latest.ticker),
        eq(stockPredictions.date, latest.maxDate)
      )
    )
    .where(and(...conditions))
    .orderBy(desc(stockPredictions.confidence));
}

/** Hitung jumlah Buy/Hold/Sell pada snapshot terbaru -- dipakai KPI & tab badge. */
export async function getSignalCounts() {
  const [buy, hold, sell] = await Promise.all([
    getSignalScreener("Buy"),
    getSignalScreener("Hold"),
    getSignalScreener("Sell"),
  ]);

  return {
    Buy: buy.length,
    Hold: hold.length,
    Sell: sell.length,
  };
}
