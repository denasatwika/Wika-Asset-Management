/** @type {import('next').NextConfig} */
const nextConfig = {
  // Build output minimal (hanya file yang dibutuhkan runtime) supaya
  // image Docker kecil -- lihat Dockerfile (stage "runner").
  output: "standalone",
  // typedRoutes dimatikan: fitur ini memaksa router.push() hanya menerima
  // route yang dikenal secara statis, sedangkan filters-bar.tsx push string
  // dinamis (`${pathname}?${params}`) -> bikin build gagal (type error).
};

export default nextConfig;
