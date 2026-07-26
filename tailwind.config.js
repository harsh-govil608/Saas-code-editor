/**
 * @type {import('tailwindcss').Config}
 *
 * NOTE: This project uses Tailwind CSS v4, whose theme is defined in
 * `src/app/globals.css` via `@theme` / `@theme inline` (the OKLCH color tokens and
 * radius scale live there). This JS config is legacy: v4 only loads it when a CSS
 * file references it with `@config`, which globals.css does not. The old
 * `theme.extend.colors` block wrapped the tokens in `hsl(var(--…))`, but the actual
 * CSS variables are OKLCH — so those mappings were both dead and wrong, and have been
 * removed. Only darkMode / content / container / animation remain (harmless if unused).
 */
module.exports = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}