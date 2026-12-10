import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The website runs on http://localhost:5173 and sends every /api call to the backend on port 5000
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { "/api": "http://localhost:5000", "/uploads": "http://localhost:5000" },
  },
});
