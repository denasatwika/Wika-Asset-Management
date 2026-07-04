import "dotenv/config";
import { readFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { stockPredictions, type NewStockPrediction } from "../db/schema";
import { sql } from "drizzle-orm";

/**
 * Import `model_predictions_for_dashboard.csv` (hasil Bab 8.1 notebook)
 * ke tabel `stock_predictions`. Jalankan dengan:
 *
 *   npm run db:import -- ./model_predictions_for_dashboard.csv
 *
 * Idempotent: baris dengan (Ticker, Date) yang sama akan di-upsert
 * (update), bukan duplikat, berkat unique index di schema.ts.
 */

type CsvRow = Record<string, string>;

function toDecimal(value: string | undefined): string | null {
  if (value === undefined || value === "" || value.toLowerCase() === "nan") return null;
  const n = Number(value);
  return Number.isFinite(n) ? String(n) : null;
}

function toSignal(value: string | undefined): string | null {
  if (!value) return null;
  const v = value.trim();
  return ["Buy", "Hold", "Sell"].includes(v) ? v : null;
}

async function main() {
  const filePath = process.argv[2] ?? "./model_predictions_for_dashboard.csv";
  console.log(`Membaca file: ${filePath}`);

  const raw = readFileSync(filePath, "utf-8");
  const records: CsvRow[] = parse(raw, {
    columns: true,
    skip_empty_lines: true,
  });

  console.log(`Ditemukan ${records.length} baris di CSV.`);

  const useSsl = process.env.DB_SSL === "true";
  const pool = mysql.createPool({
    uri: process.env.DATABASE_URL,
    ssl: useSsl ? { rejectUnauthorized: true } : undefined,
  });
  const db = drizzle(pool, { mode: "default" });

  const rows: NewStockPrediction[] = records.map((r) => ({
    ticker: r.Ticker,
    sector: r.Sector || null,
    date: new Date(r.Date),
    close: toDecimal(r.Close) ?? "0",
    rsi14: toDecimal(r.RSI14),
    macd: toDecimal(r.MACD),
    macdSignal: toDecimal(r.MACD_Signal),
    actualSignal: toSignal(r.Signal),
    predictedSignal: toSignal(r.Predicted_Signal) ?? "Hold",
    predictedSignalManual: toSignal(r.Predicted_Signal_Manual),
    predictedSignalDt: toSignal(r.Predicted_Signal_DT),
    predictedSignalRf: toSignal(r.Predicted_Signal_RF),
    confidence: toDecimal(r.Confidence),
    modelUsed: r.Model_Used || null,
    futureReturn: toDecimal(r.Future_Return),
    strategyReturn: toDecimal(r.Strategy_Return),
    strategyReturnNet: toDecimal(r.Strategy_Return_Manual_Net),
  }));

  const BATCH_SIZE = 500;
  let inserted = 0;

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    const batch = rows.slice(i, i + BATCH_SIZE);

    await db
      .insert(stockPredictions)
      .values(batch)
      .onDuplicateKeyUpdate({
        set: {
          sector: sql`values(sector)`,
          close: sql`values(close)`,
          rsi14: sql`values(rsi14)`,
          macd: sql`values(macd)`,
          macdSignal: sql`values(macd_signal)`,
          actualSignal: sql`values(actual_signal)`,
          predictedSignal: sql`values(predicted_signal)`,
          predictedSignalManual: sql`values(predicted_signal_manual)`,
          predictedSignalDt: sql`values(predicted_signal_dt)`,
          predictedSignalRf: sql`values(predicted_signal_rf)`,
          confidence: sql`values(confidence)`,
          modelUsed: sql`values(model_used)`,
          futureReturn: sql`values(future_return)`,
          strategyReturn: sql`values(strategy_return)`,
          strategyReturnNet: sql`values(strategy_return_net)`,
        },
      });

    inserted += batch.length;
    console.log(`Progres: ${inserted}/${rows.length}`);
  }

  console.log("Import selesai.");
  await pool.end();
}

main().catch((err) => {
  console.error("Import gagal:", err);
  process.exit(1);
});
