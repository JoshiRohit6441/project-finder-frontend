import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "VITE_");
  const api = env.VITE_API_URL || "http://localhost:4000";
  const port = Number(env.VITE_DEV_PORT || 5173);

  return {
    plugins: [react()],
    build: {
      chunkSizeWarningLimit: 800,
      rollupOptions: {
        output: {
          manualChunks: {
            react: ["react", "react-dom", "react-router-dom"],
            mui: ["@emotion/react", "@emotion/styled", "@mui/material", "@mui/x-data-grid"],
          },
        },
      },
    },
    server: {
      port,
      proxy: {
        "/api": { target: api, changeOrigin: true },
        "/health": { target: api, changeOrigin: true },
      },
    },
  };
});
