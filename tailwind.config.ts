import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Soft, premium fintech palette — calm blues with a green trust accent.
        brand: {
          50: "#eef4ff",
          100: "#dbe7ff",
          200: "#bfd4ff",
          300: "#93b5ff",
          400: "#608bfb",
          500: "#3b65f0",
          600: "#2547d8",
          700: "#1f37af",
          800: "#1f328a",
          900: "#1f2f6e",
        },
        trust: {
          50: "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          300: "#6ee7b7",
          400: "#34d399",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
        },
        ink: {
          900: "#0f172a",
          700: "#334155",
          // 500/400 darkened from the slate defaults so muted text/captions
          // clear WCAG AA (4.5:1) contrast on white instead of ~2.9:1.
          500: "#5b6675",
          400: "#647184",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -12px rgba(15, 23, 42, 0.12)",
        "card-hover": "0 1px 2px rgba(15, 23, 42, 0.05), 0 16px 40px -16px rgba(31, 71, 216, 0.25)",
        drawer: "-8px 0 40px -12px rgba(15, 23, 42, 0.25)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in-right": {
          from: { transform: "translateX(100%)" },
          to: { transform: "translateX(0)" },
        },
        "scale-in": {
          from: { opacity: "0", transform: "scale(0.96)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
        "tray-up": {
          from: { transform: "translateY(120%)" },
          to: { transform: "translateY(0)" },
        },
        "draw-bar": {
          from: { transform: "scaleY(0)" },
          to: { transform: "scaleY(1)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.2s ease-out",
        "slide-up": "slide-up 0.3s ease-out",
        "slide-in-right": "slide-in-right 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        "scale-in": "scale-in 0.18s ease-out",
        "tray-up": "tray-up 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
        "draw-bar": "draw-bar 0.6s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
