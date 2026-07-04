import {
  mysqlTable,
  int,
  varchar,
  date,
  decimal,
  timestamp,
  uniqueIndex,
  index,
} from "drizzle-orm/mysql-core";

/**
 * Satu baris = satu (Ticker, Date) hasil pipeline notebook
 * (feature engineering teknikal + fundamental -> Decision Tree Manual /
 * sklearn DT / Random Forest) yang diekspor sebagai
 * `model_predictions_for_dashboard.csv`.
 *
 * Kolom mengikuti persis `output_cols` di Bab 8.1 notebook, supaya
 * proses import tidak perlu mapping tambahan.
 */
export const stockPredictions = mysqlTable(
  "stock_predictions",
  {
    id: int("id").autoincrement().primaryKey(),

    ticker: varchar("ticker", { length: 10 }).notNull(),
    sector: varchar("sector", { length: 120 }),
    date: date("date", { mode: "date" }).notNull(),

    close: decimal("close", { precision: 18, scale: 4 }).notNull(),
    rsi14: decimal("rsi14", { precision: 8, scale: 4 }),
    macd: decimal("macd", { precision: 12, scale: 6 }),
    macdSignal: decimal("macd_signal", { precision: 12, scale: 6 }),

    // Label aktual (ground truth, dari forward return N hari)
    actualSignal: varchar("actual_signal", { length: 10 }),

    // Headline prediksi = model utama (Decision Tree Manual)
    predictedSignal: varchar("predicted_signal", { length: 10 }).notNull(),
    predictedSignalManual: varchar("predicted_signal_manual", { length: 10 }),
    predictedSignalDt: varchar("predicted_signal_dt", { length: 10 }),
    predictedSignalRf: varchar("predicted_signal_rf", { length: 10 }),

    confidence: decimal("confidence", { precision: 6, scale: 4 }),
    modelUsed: varchar("model_used", { length: 80 }),

    futureReturn: decimal("future_return", { precision: 10, scale: 6 }),
    strategyReturn: decimal("strategy_return", { precision: 10, scale: 6 }),
    strategyReturnNet: decimal("strategy_return_net", {
      precision: 10,
      scale: 6,
    }),

    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => ({
    tickerDateUnique: uniqueIndex("ticker_date_unique").on(
      table.ticker,
      table.date
    ),
    sectorIdx: index("sector_idx").on(table.sector),
    signalIdx: index("predicted_signal_idx").on(table.predictedSignal),
    dateIdx: index("date_idx").on(table.date),
  })
);

export type StockPrediction = typeof stockPredictions.$inferSelect;
export type NewStockPrediction = typeof stockPredictions.$inferInsert;
