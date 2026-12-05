import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        brand: {
          50: "#f2f3ff",
          100: "#e6e7ff",
          200: "#cfd1ff",
          300: "#aeb0ff",
          400: "#8a87fb",
          500: "#6d66f5",
          600: "#5b4ee9",
          700: "#4c3fce",
          800: "#3e35a6",
          900: "#353183",
        },
        ink: {
          950: "#070810",
          900: "#0c0e1a",
          800: "#141729",
          700: "#1e2238",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.06)",
        lift: "0 10px 30px -12px rgba(16,24,40,0.18)",
      },
      backgroundImage: {
        "brand-gradient": "linear-gradient(135deg, #00d4ff 0%, #6d66f5 55%, #a855f7 100%)",
      },
    },
  },
  plugins: [],
};
export default config;
