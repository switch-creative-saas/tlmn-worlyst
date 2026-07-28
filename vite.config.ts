import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig, type PluginOption } from "vite"

// https://vite.dev/config/
export default defineConfig(async ({ command }) => {
  const plugins: PluginOption[] = [react()];

  if (command === "serve") {
    const { inspectAttr } = await import("kimi-plugin-inspect-react");
    plugins.unshift(inspectAttr());
  }

  return {
    base: '/',
    plugins,
    server: {
      port: 3000,
      proxy: {
        '/api': {
          target: 'http://localhost:3001',
          changeOrigin: true,
        },
      },
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (!id.includes("node_modules")) return;
            if (id.includes("framer-motion")) return "vendor-motion";
            if (id.includes("recharts")) return "vendor-charts";
            if (id.includes("html5-qrcode") || id.includes("qrcode.react")) return "vendor-qr";
            if (id.includes("@react-pdf") || id.includes("docx") || id.includes("xlsx")) return "vendor-docs";
            if (id.includes("@tanstack")) return "vendor-tanstack";
          },
        },
      },
    },
  };
});
