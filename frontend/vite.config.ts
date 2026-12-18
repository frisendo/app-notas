import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // En desarrollo el frontend vive en :5173 y el backend en :3000. El proxy
    // hace que las peticiones a /notas, /usuarios y /uploads salgan hacia el
    // backend: el navegador ve todo "mismo origen" y no hace falta CORS.
    proxy: {
      "/notas": "http://localhost:3000",
      "/usuarios": "http://localhost:3000",
      "/uploads": "http://localhost:3000",
    },
  },
});
