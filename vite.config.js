import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

// Two pages: the 3D world at / and the previous, lighter site at /classic/.
// Separate HTML entries keep their stylesheets apart and work on any static
// host without rewrite rules.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        classic: resolve(import.meta.dirname, "classic/index.html"),
      },
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          three: ["three"],
        },
      },
    },
    chunkSizeWarningLimit: 900,
  },
});
