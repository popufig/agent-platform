import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const APP_ROOT = fileURLToPath(new URL(".", import.meta.url));
const OUTPUT_DIRECTORY = fileURLToPath(
  new URL("../../dist/registry-web/", import.meta.url),
);

function canonicalHttpOrigin(value: string): string {
  const parsed = new URL(value);
  if (
    parsed.protocol !== "http:" ||
    parsed.username !== "" ||
    parsed.password !== "" ||
    parsed.pathname !== "/" ||
    parsed.search !== "" ||
    parsed.hash !== ""
  ) {
    throw new Error("REGISTRY_WEB_BACKEND_ORIGIN must be one canonical http origin");
  }
  return parsed.origin;
}

export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, APP_ROOT, "");
  const backend = environment.REGISTRY_WEB_BACKEND_ORIGIN;
  const backendOrigin = backend === undefined || backend === ""
    ? null
    : canonicalHttpOrigin(backend);
  const bindIp = environment.WEB_BIND_IP === "" || environment.WEB_BIND_IP === undefined
    ? "127.0.0.1"
    : environment.WEB_BIND_IP;

  return {
    root: APP_ROOT,
    plugins: [react()],
    build: {
      outDir: OUTPUT_DIRECTORY,
      emptyOutDir: true,
      sourcemap: false,
      cssCodeSplit: false,
      copyPublicDir: false,
      modulePreload: false,
      rollupOptions: {
        output: {
          codeSplitting: false,
          entryFileNames: "app.js",
          assetFileNames: (asset) =>
            asset.names.some((name) => name.endsWith(".css"))
              ? "app.css"
              : "[name][extname]",
        },
      },
    },
    server: {
      host: bindIp,
      port: 5_173,
      strictPort: true,
      proxy: backendOrigin === null
        ? undefined
        : {
            "/api": {
              target: backendOrigin,
              changeOrigin: true,
              configure(proxy) {
                proxy.on("proxyReq", (proxyRequest, request) => {
                  if (request.headers.origin !== undefined) {
                    proxyRequest.setHeader("Origin", backendOrigin);
                  }
                });
              },
            },
          },
    },
  };
});
