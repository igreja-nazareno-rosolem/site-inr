import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { fileURLToPath } from "url";
import { paginasEstaticas } from "./vite/paginas-estaticas";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// For user/org GitHub Pages (https://username.github.io/)
const BASE = "/site-inr/";

export default defineConfig({
  base: BASE,
  plugins: [react(), tailwindcss(), paginasEstaticas()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
    dedupe: ["react", "react-dom"],
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    host: true,
  },
});
