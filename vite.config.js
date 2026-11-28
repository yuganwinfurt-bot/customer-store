import { createHash } from "node:crypto";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const backend = env.STORE_API_TARGET || "http://127.0.0.1:8001";
  return {
    cacheDir:
      env.STORE_CACHE_DIR ||
      "node_modules/.vite-" +
        createHash("sha256").update(backend).digest("hex").slice(0, 8),
    base: env.STORE_BASE_PATH || "/",
    plugins: [vue()],
    resolve: {
      alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
    },
    server: {
      host: "127.0.0.1",
      port: 36173,
      strictPort: true,
      proxy: {
        "/api": { target: backend, changeOrigin: true },
        "/uploads": { target: backend, changeOrigin: true },
      },
    },
    preview: { host: "127.0.0.1", port: 36173, strictPort: true },
    build: { chunkSizeWarningLimit: 1200 },
  };
});
