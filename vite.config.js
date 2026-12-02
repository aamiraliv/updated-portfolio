import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    // The WebGL bits (ogl/aurora, cobe/globe) and motion are large enough that
    // bundling them with app code pushed the single chunk past 800 kB.
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          motion: ["motion", "framer-motion"],
          webgl: ["ogl", "cobe"],
        },
      },
    },
    chunkSizeWarningLimit: 700,
  },
});
