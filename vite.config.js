import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: false,
  },
  build: {
    // Three.js is isolated in a lazy chunk and only requested by HeroScene.
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (id.includes("gsap")) return "gsap";
          if (id.includes("three")) return "three";
          if (id.includes("framer-motion")) return "motion";
          if (id.includes("lucide-react")) return "icons";
          if (id.includes("lenis")) return "lenis";
          if (/react|scheduler/.test(id)) return "react";
          return "vendor";
        },
      },
    },
  },
});
