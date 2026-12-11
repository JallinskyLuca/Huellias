import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig(({ mode }) => {
  const target =
    process.env.API_PROXY_TARGET ??
    loadEnv(mode, import.meta.dirname, "API_PROXY_").API_PROXY_TARGET ??
    "http://127.0.0.1:3001";
  return {
    server: {
      proxy: {
        "/api": {
          target,
        },
      },
    },
    preview: {
      proxy: {
        "/api": {
          target,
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
  };
});
