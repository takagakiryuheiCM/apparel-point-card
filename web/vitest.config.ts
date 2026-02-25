/// <reference types="vitest" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import * as path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: "jsdom",
    include: ["src/**/*.test.{js,ts,jsx,tsx}"],
    exclude: ["src/**/*.snapshot.test.{js,ts,jsx,tsx}", "src/config.test.ts"],
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    setupFiles: "./vitest.setup.ts",
  },
});
