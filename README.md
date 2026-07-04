# Nawala Aset — Dashboard Manajer Investasi

Dashboard Next.js (App Router) + Drizzle ORM untuk menampilkan sinyal
Buy/Hold/Sell hasil pipeline notebook (`model_predictions_for_dashboard.csv`)
dari proyek Business Intelligence: Decision Tree/Random Forest berbasis
indikator teknikal + rasio fundamental saham IDX.

## Struktur folder

```
src/
  app/
    (dashboard)/          # route group -- semua halaman berbagi sidebar & signal tape
      layout.tsx
      page.tsx             # / -- ringkasan (KPI, alokasi sektor, top signals)
      holdings/
        page.tsx            # /holdings -- tabel holdings + filter (sektor/sinyal/cari)
        [ticker]/page.tsx    # /holdings/BBCA -- detail harga, indikator, riwayat prediksi
      signals/page.tsx      # /signals -- screener tab Buy/Hold/Sell
      sectors/page.tsx      # /sectors -- performa & alokasi per sektor
      models/page.tsx       # /models -- perbandingan Manual DT vs sklearn DT vs RF
    layout.tsx              # root layout (font, metadata)
    globals.css
  components/
    ui/                    # primitif tanpa logika bisnis (Card, Badge, Table, Select)
    layout/                # Sidebar, Topbar, SignalTape
    dashboard/             # komponen spesifik dashboard (chart, tabel, filter, badge sinyal)
  db/
    schema.ts              # definisi tabel stock_predictions
    index.ts                # koneksi drizzle + mysql2 pool (singleton)
    queries/                # SATU fungsi = SATU kebutuhan data per halaman
  lib/
    format.ts               # formatter IDR/persen/tanggal
    constants.ts             # warna sinyal, item navigasi
    utils.ts                 # cn() classnames
  types/
    index.ts
  scripts/
    import-csv.ts            # importer CSV -> DB (upsert by Ticker+Date)
```

Prinsip pemisahan: **page** hanya memanggil query + menyusun komponen,
**query** hanya bicara ke database, **component** hanya bicara ke UI.
Tidak ada query Drizzle yang ditulis langsung di dalam file `.tsx` halaman,
supaya gampang di-testing/diganti sumber datanya nanti.

## Setup (tanpa Docker)

```bash
npm install
cp .env.example .env   # isi DATABASE_URL (TiDB Cloud / MySQL apa saja)
npm run db:generate     # generate migration dari schema.ts
npm run db:migrate      # eksekusi migration ke database
npm run db:import -- ./model_predictions_for_dashboard.csv
npm run dev
```

`DATABASE_URL` memakai format standar MySQL. Untuk TiDB Cloud (butuh TLS),
set juga `DB_SSL=true` di `.env`:

```
DATABASE_URL="mysql://<user>:<password>@<host>:4000/<database>"
DB_SSL=true
```

Untuk MySQL biasa/lokal (tanpa TLS), biarkan `DB_SSL=false` (atau kosongkan).

## Setup dengan Docker (disarankan untuk jalan lokal)

Yang dibutuhkan cuma Docker & Docker Compose -- tidak perlu install Node/MySQL
di mesin kamu.

```bash
# 1. Copy CSV hasil notebook ke folder data/
cp model_predictions_for_dashboard.csv data/

# 2. Nyalakan MySQL + aplikasi
docker compose up -d --build

# 3. Generate & jalankan migration (sekali di awal, atau tiap schema.ts berubah)
docker compose run --rm tools npm run db:generate
docker compose run --rm tools npm run db:migrate

# 4. Import CSV ke database
docker compose run --rm tools npm run db:import -- ./data/model_predictions_for_dashboard.csv
```

Buka **http://localhost:3000**.

Servis yang dibuat:
- `db` -- MySQL 8, data persisten di volume `db_data`, port `3306` di-expose
  ke host (opsional, buat connect pakai TablePlus/DBeaver dari luar container).
- `app` -- Next.js production build (`output: "standalone"`), port `3000`.
- `tools` -- image sama dengan `app` tapi masih punya `drizzle-kit`/`tsx`
  (devDependencies), khusus dipakai lewat `docker compose run` untuk migration
  & import CSV. Tidak ikut nyala otomatis waktu `docker compose up`.

Perintah lain yang berguna:

```bash
docker compose logs -f app       # lihat log aplikasi
docker compose down              # matikan semua (data MySQL tetap ada)
docker compose down -v           # matikan + hapus volume (reset total)
docker compose run --rm tools sh # masuk shell di image tools buat debug
```

Kalau ganti kode di `src/`, ulangi `docker compose up -d --build` supaya
image `app` di-rebuild (setup ini pakai production build, bukan `next dev`
dengan hot-reload -- cocoknya buat "jalan lokal", bukan iterasi cepat sehari-hari).

## Menambah halaman/metrik baru

1. Tambah fungsi query baru di `src/db/queries/<domain>.ts` (jangan
   menambah kolom logika ke file yang sudah ada kalau domainnya beda).
2. Kalau perlu tampilan baru, buat komponen di `src/components/dashboard/`.
3. Rakit di `src/app/(dashboard)/<route>/page.tsx` -- page tetap tipis.

## Catatan penting

- Kolom `actual_signal` baru terisi kalau baris tersebut sudah lewat
  horizon N hari (`Future_Return` sudah bisa dihitung di notebook).
  Baris terbaru biasanya masih `NULL` -- ini wajar, bukan bug import.
- Halaman `/models` menghitung *agreement rate* berjalan dari seluruh
  baris di database, bukan pengganti classification report resmi
  (train/test split, macro-F1) di Bab 6 notebook -- pakai untuk
  pemantauan tren saja.
- `SignalTape` (pita berjalan di atas setiap halaman) otomatis kosong
  dengan pesan panduan kalau tabel belum diisi -- jalankan `db:import`
  dulu setelah migration.
