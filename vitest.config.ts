import { defineConfig } from "vitest/config";

export default defineConfig({
  // Don't load the project's Tailwind v4 PostCSS config for unit tests (they need no CSS).
  css: { postcss: {} },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    css: false,
  },
});
