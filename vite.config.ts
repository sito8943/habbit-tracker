import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
import pkg from "./package.json" with { type: "json" };

// https://vite.dev/config/
export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: "prompt",
      injectRegister: "auto",
      includeAssets: ["favicon.ico", "favicon.svg", "apple-touch-icon.png"],
      manifest: {
        name: "Focus Habit",
        short_name: "Focus Habit",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#eef1f5",
        theme_color: "#041e42",
        icons: [
          { src: "pwa-192x192.png?v=3", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png?v=3", sizes: "512x512", type: "image/png" },
          {
            src: "maskable-icon-512x512.png?v=3",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      // App shell only: no runtimeCaching, so the cross-origin API and auth hosts always go to the network
      workbox: {
        navigateFallback: "index.html",
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: false,
        globPatterns: ["**/*.{js,css,html,ico,png,svg,webp,woff2}"],
      },
    }),
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  test: {
    alias: {
      "virtual:pwa-register/react": fileURLToPath(
        new URL("./src/test/pwaRegisterStub.ts", import.meta.url)
      ),
    },
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    testTimeout: 15_000,
    hookTimeout: 15_000,
  },
});
