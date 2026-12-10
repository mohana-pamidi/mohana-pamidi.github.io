import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        missions: resolve(import.meta.dirname, "missions.html"),
        publications: resolve(import.meta.dirname, "publications.html"),
        journey: resolve(import.meta.dirname, "journey.html"),
        "missions/labs": resolve(import.meta.dirname, "missions/labs.html"),
        "missions/hackathons": resolve(import.meta.dirname, "missions/hackathons.html"),
        "missions/case-studies": resolve(import.meta.dirname, "missions/case-studies.html"),
      },
    },
  },
});
