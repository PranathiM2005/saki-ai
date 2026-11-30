import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    // Lets the frontend call relative "/api/..." paths even when the
    // backend runs separately on :5000 (plain `npm run dev`, no Docker) —
    // so you still only ever open one URL in the browser: :5173.
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
