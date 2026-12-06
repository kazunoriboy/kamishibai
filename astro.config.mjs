import { defineConfig } from "astro/config";
import react from "@astrojs/react";

export default defineConfig({
  site: "https://toku1.tech",
  output: "static",
  trailingSlash: "always",
  integrations: [react()],
  vite: {
    optimizeDeps: {
      esbuildOptions: {
        // 開発サーバの事前バンドルが本番用ランタイムを掴むと、jsxDEV が空になる。
        define: {
          "process.env.NODE_ENV": '"development"',
        },
      },
    },
  },
});
