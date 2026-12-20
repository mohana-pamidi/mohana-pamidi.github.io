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
        contact: resolve(import.meta.dirname, "contact.html"),
        "missions/projects": resolve(import.meta.dirname, "missions/projects.html"),
        "missions/projects/unity-sim": resolve(import.meta.dirname, "missions/projects/unity-sim.html"),
        "missions/projects/navigator": resolve(import.meta.dirname, "missions/projects/navigator.html"),
        "missions/projects/subjugator": resolve(import.meta.dirname, "missions/projects/subjugator.html"),
        "missions/projects/tea-lab": resolve(import.meta.dirname, "missions/projects/tea-lab.html"),
        "missions/projects/knn-planes": resolve(import.meta.dirname, "missions/projects/knn-planes.html"),
        "missions/projects/tictactoe-rl": resolve(import.meta.dirname, "missions/projects/tictactoe-rl.html"),
        "missions/projects/magic-wand": resolve(import.meta.dirname, "missions/projects/magic-wand.html"),
        "missions/hackathons": resolve(import.meta.dirname, "missions/hackathons.html"),
        "missions/case-studies": resolve(import.meta.dirname, "missions/case-studies.html"),
      },
    },
  },
});
