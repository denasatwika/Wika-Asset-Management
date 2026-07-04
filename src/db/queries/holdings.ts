import "server-only";
import { and, eq, like, desc, sql } from "drizzle-orm";
import { db } from "@/db";
import { stockPredictions } from "@/db/schema";
import type { SignalType } from "@/types";

export interface HoldingsFilter {
  sector?: string;
  signal?: SignalType;
  search?: string;
}

/**
 * Subquery "1 baris terbaru per ticker". Dipakai berulang di beberapa
 * query, jadi diekstrak supaya tidak duplikasi logika snapshot.
 */
function latestDatePerTicker() {
  return db
    .select({
      ticker: stockPredictions.ticker,
      maxDate: sql<string>`max(${stockPredictions.date})`.as("max_date"),
    })
    .from(stockPredictions)
    .groupBy(stockPredictions.ticker)
    .as("latest");
}

/** Daftar holding (snapshot per-ticker terbaru), siap difilter untuk tabel utama. */
export async function getLatestHoldings(filter: HoldingsFilter = {}) {
  const latest = latestDatePerTicker();

  const conditions = [];
  if (filter.sector) conditions.push(eq(stockPredictions.sector, filter.sector));
  if (filter.signal) conditions.push(eq(stockPredictions.predictedSignal, filter.signal));
  if (filter.search) {
    conditions.push(like(stockPredictions.ticker, `%${filter.search.toUpperCase()}%`));
  }

  const rows = await db
    .select({
      id: stockPredictions.id,
      ticker: stockPredictions.ticker,
      sector: stockPredictions.sector,
      date: stockPredictions.date,
      close: stockPredictions.close,
      rsi14: stockPredictions.rsi14,
      predictedSignal: stockPredictions.predictedSignal,
      confidence: stockPredictions.confidence,
      modelUsed: stockPredictions.modelUsed,
      strategyReturnNet: stockPredictions.strategyReturnNet,
    })
    .from(stockPredictions)
    .innerJoin(
      latest,
      and(
        eq(stockPredictions.ticker, latest.ticker),
        eq(stockPredictions.date, latest.maxDate)
      )
    )
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(stockPredictions.confidence));

  return rows;
}

/** Daftar unik sektor untuk populate dropdown filter. */
export async function getSectorList() {
  const rows = await db
    .select({ sector: stockPredictions.sector })
    .from(stockPredictions)
    .where(sql`${stockPredictions.sector} is not null`)
    .groupBy(stockPredictions.sector)
    .orderBy(stockPredictions.sector);

  return rows.map((r) => r.sector).filter((s): s is string => Boolean(s));
}

/** Riwayat penuh satu ticker (untuk halaman detail + grafik harga/indikator). */
export async function getTickerHistory(ticker: string) {
  return db
    .select()
    .from(stockPredictions)
    .where(eq(stockPredictions.ticker, ticker.toUpperCase()))
    .orderBy(stockPredictions.date);
}

/** Snapshot terbaru satu ticker saja (untuk KPI di halaman detail). */
export async function getTickerLatest(ticker: string) {
  const rows = await db
    .select()
    .from(stockPredictions)
    .where(eq(stockPredictions.ticker, ticker.toUpperCase()))
    .orderBy(desc(stockPredictions.date))
    .limit(1);

  return rows[0] ?? null;
}

export { latestDatePerTicker };
