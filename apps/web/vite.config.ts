import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  server: {
    proxy: {
      "/api": {
        target: process.env.API_PROXY_TARGET ?? "http://127.0.0.1:3001",
      },
    },
  },
  preview: {
    proxy: {
      "/api": {
        target: process.env.API_PROXY_TARGET ?? "http://127.0.0.1:3001",
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Huellia",
        short_name: "Huellia",
        lang: "es-AR",
        display: "standalone",
        theme_color: "#004635",
        background_color: "#F8FAF7",
        icons: [192, 512].map((size) => ({
          src: "/huellia-" + size + ".png",
          sizes: size + "x" + size,
          type: "image/png",
          purpose: size === 512 ? "any maskable" : "any",
        })),
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,ttf,woff2,png,webp,svg}"],
        navigateFallback: "index.html",
      },
    }),
  ],
});
