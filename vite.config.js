import { defineConfig } from "vite";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
let notifications = "HotToast";
try {
  require.resolve("react-hot-toast");
} catch {
  notifications = "LocalToast";
}

export default defineConfig({
  esbuild: { jsx: "automatic" },
  resolve: {
    alias: {
      "@cinebook/notifications": fileURLToPath(
        new URL("./src/components/" + notifications + ".jsx", import.meta.url),
      ),
    },
  },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": process.env.VITE_PROXY_TARGET || "http://127.0.0.1:5001",
    },
  },
});
