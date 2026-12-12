import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: "#F97316",
          coral: "#E86048",
          deep: "#C2410C",
          blush: "#FFF7F2",
          beige: "#FAF5F0",
          sand: "#F1E4D8",
          charcoal: "#1F242B",
          slate: "#4B5563",
        },
      },
      boxShadow: {
        soft: "0 10px 30px -10px rgba(31, 36, 43, 0.08)",
        card: "0 4px 20px -4px rgba(31, 36, 43, 0.06)",
      },
    },
  },
  plugins: [],
} satisfies Config;
