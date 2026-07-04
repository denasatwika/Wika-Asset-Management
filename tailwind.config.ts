import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Ink navy — warna utama sidebar & teks judul, kesan "ruang kerja" institusional
        ink: {
          950: "#0B1220",
          900: "#101A2C",
          800: "#1A2A45",
          700: "#2A3C57",
        },
        // Porcelain — kanvas latar, sengaja dingin (bukan cream hangat) supaya beda dari default AI
        paper: {
          DEFAULT: "#F2F4F6",
          raised: "#FFFFFF",
          muted: "#E7EAEE",
        },
        // Brand primer — sapphire, bukan terracotta
        brand: {
          50: "#EEF2FB",
          100: "#D9E2F5",
          400: "#3A5FA8",
          500: "#1F3F73",
          600: "#17325C",
          700: "#112748",
        },
        // Sinyal keputusan investasi
        signal: {
          buy: "#1F7A5C",
          buyMuted: "#E4F3EC",
          hold: "#B2790E",
          holdMuted: "#FBF1DD",
          sell: "#A63B32",
          sellMuted: "#FBEAE8",
        },
        border: {
          DEFAULT: "#DDE2E8",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 26, 44, 0.04), 0 1px 8px rgba(16, 26, 44, 0.04)",
      },
      keyframes: {
        tape: {
          "0%": { transform: "translateX(0%)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        tape: "tape 38s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
