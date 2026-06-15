/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      colors: {
        surface: {
          DEFAULT: "#0a0a10",
          50: "#06060a",
          100: "#0d0d14",
          200: "#12121c",
          300: "#1a1a28",
          400: "#222234",
          500: "#2c2c40",
        },
        accent: {
          DEFAULT: "#00ff88",
          dim: "#00cc6a",
          glow: "rgba(0, 255, 136, 0.15)",
          subtle: "rgba(0, 255, 136, 0.08)",
        },
        muted: {
          DEFAULT: "#8a8a9e",
          light: "#b0b0c4",
        },
      },
      boxShadow: {
        glow: "0 0 20px rgba(0, 255, 136, 0.12), 0 0 60px rgba(0, 255, 136, 0.06)",
        "glow-sm": "0 0 10px rgba(0, 255, 136, 0.1)",
        card: "0 4px 24px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.04)",
      },
      animation: {
        "fade-in": "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
        "pulse-glow": "pulseGlow 2s ease-in-out infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        slideUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 10px rgba(0,255,136,0.1)" },
          "50%": { boxShadow: "0 0 24px rgba(0,255,136,0.2)" },
        },
      },
    },
  },
  plugins: [],
}