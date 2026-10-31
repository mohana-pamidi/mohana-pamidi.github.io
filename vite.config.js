import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        missions: resolve(import.meta.dirname, "missions.html"),
        publications: resolve(import.meta.dirname, "publications.html"),
      },
    },
  },
});
