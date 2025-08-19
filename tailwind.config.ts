import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        // Custom mystical colors
        cosmic: {
          50: "var(--cosmic-50)",
          100: "var(--cosmic-100)",
          200: "var(--cosmic-200)",
          300: "var(--cosmic-300)",
          400: "var(--cosmic-400)",
          500: "var(--cosmic-500)",
          600: "var(--cosmic-600)",
          700: "var(--cosmic-700)",
          800: "var(--cosmic-800)",
          900: "var(--cosmic-900)",
          950: "var(--cosmic-950)",
        },
        mystical: {
          50: "var(--mystical-50)",
          100: "var(--mystical-100)",
          200: "var(--mystical-200)",
          300: "var(--mystical-300)",
          400: "var(--mystical-400)",
          500: "var(--mystical-500)",
          600: "var(--mystical-600)",
          700: "var(--mystical-700)",
          800: "var(--mystical-800)",
          900: "var(--mystical-900)",
        },
        ethereal: {
          50: "var(--ethereal-50)",
          100: "var(--ethereal-100)",
          200: "var(--ethereal-200)",
          300: "var(--ethereal-300)",
          400: "var(--ethereal-400)",
          500: "var(--ethereal-500)",
          600: "var(--ethereal-600)",
          700: "var(--ethereal-700)",
          800: "var(--ethereal-800)",
          900: "var(--ethereal-900)",
        },
        golden: {
          400: "var(--golden-400)",
          500: "var(--golden-500)",
          600: "var(--golden-600)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        serif: ["var(--font-serif)"],
        mono: ["var(--font-mono)"],
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "pulse-glow": {
          "0%": { boxShadow: "0 0 5px rgba(45, 212, 191, 0.5)" },
          "100%": { boxShadow: "0 0 20px rgba(45, 212, 191, 0.8)" },
        },
        "crystal-grow": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.05)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        float: "float 6s ease-in-out infinite",
        "pulse-glow": "pulse-glow 2s ease-in-out infinite alternate",
        "crystal-grow": "crystal-grow 3s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate"), require("@tailwindcss/typography")],
} satisfies Config;
