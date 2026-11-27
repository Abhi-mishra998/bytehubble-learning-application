import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
        mono: [
          "JetBrains Mono",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
      },
      colors: {
        brand: {
          cyan: "#22d3ee",
          violet: "#a78bfa",
          ink: "#0b1020",
          panel: "#111831",
          panel2: "#161e3d",
          line: "#223055",
          text: "#e6ecff",
          muted: "#8891b5",
        },
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(167,139,250,0.25), 0 10px 40px -10px rgba(34,211,238,0.25)",
      },
      backgroundImage: {
        "brand-grad":
          "linear-gradient(135deg, #22d3ee 0%, #a78bfa 55%, #f472b6 100%)",
        "grid-faint":
          "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
      },
      keyframes: {
        pulseGlow: {
          "0%,100%": { boxShadow: "0 0 0 0 rgba(34,211,238,0.5)" },
          "50%": { boxShadow: "0 0 0 8px rgba(34,211,238,0)" },
        },
        flow: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        pulseGlow: "pulseGlow 2s ease-in-out infinite",
        flow: "flow 2.4s linear infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
