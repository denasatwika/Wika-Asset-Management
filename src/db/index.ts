import "server-only";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var __dbPool: mysql.Pool | undefined;
}

/**
 * TiDB Cloud (atau MySQL managed lain) butuh TLS, tapi MySQL lokal di
 * Docker Compose defaultnya TIDAK punya TLS -- kalau ssl dipaksa aktif,
 * koneksi ke `db` container bakal gagal (ECONNRESET / handshake error).
 * Toggle lewat DB_SSL=true di .env untuk deploy ke TiDB Cloud/production,
 * biarkan kosong/false untuk dev lokal.
 */
const useSsl = process.env.DB_SSL === "true";

/**
 * Pool dibuat sekali dan disimpan di globalThis supaya tidak membuka
 * koneksi baru setiap kali module ini di-import ulang selama dev
 * (hot-reload Next.js).
 */
const pool =
  global.__dbPool ??
  mysql.createPool({
    uri: process.env.DATABASE_URL,
    ssl: useSsl ? { rejectUnauthorized: true } : undefined,
    connectionLimit: 10,
  });

if (process.env.NODE_ENV !== "production") {
  global.__dbPool = pool;
}

export const db = drizzle(pool, { schema, mode: "default" });
