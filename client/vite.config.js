import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import contentIndex from "./contentIndex.js";

const base = process.env.GITHUB_PAGES === "true" ? "/AlgoJourney/" : "/";

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), contentIndex()],
  server: {
    port: 3000,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.js",
    include: ["src/**/*.test.{js,jsx}"],
    css: false,
  },
});
