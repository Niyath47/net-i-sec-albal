import { defineConfig } from "vite";

// Sitio estático de una página.
export default defineConfig({
  base: "./",
  server: { host: "127.0.0.1", port: 5176 },
  preview: { host: "127.0.0.1", port: 4176 }
});
