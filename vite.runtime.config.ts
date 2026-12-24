import { localIconPlugin } from "./scripts/local-icon-plugin";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig(({ command }) => ({
  base: "./",
  optimizeDeps: { entries: ["index.html"] },
  plugins: [
    localIconPlugin(command),
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "捡手机",
        short_name: "捡手机",
        display: "standalone",
        background_color: "#000000",
        theme_color: "#000000",
        icons: [{ src: "icon.svg", sizes: "any", type: "image/svg+xml" }],
      },
      workbox: {
        // New revisions must take over immediately: an old cached bundle
        // or work.json once hid newly added apps from the player.
        skipWaiting: true,
        clientsClaim: true,
        cleanupOutdatedCaches: true,
        // Never precache HTML/JSON: index and work.json always come from
        // the network first so a new revision is visible on next open.
        globPatterns: ["**/*.{js,css,svg,png,jpg}"],
        globIgnores: ["**/douyinVideos-*.js", "**/v[0-9][0-9]-*.js"],
        maximumFileSizeToCacheInBytes: 10000000,
        navigateFallback: null,
        runtimeCaching: [
          {
            urlPattern: /work\.json(\?.*)?$/,
            handler: "NetworkFirst",
            options: {
              cacheName: "work-json",
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 4 },
            },
          },
          {
            urlPattern: ({ request }) => request.mode === "navigate",
            handler: "NetworkFirst",
            options: {
              cacheName: "pages",
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 4 },
            },
          },
        ],
      },
    }),
  ],
}));
