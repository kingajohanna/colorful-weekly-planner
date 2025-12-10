import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  // IMPORTANT: set the correct base path for GitHub Pages
  // Replace "colorful-weekly-planner" with your repo name if different
  base: mode === "production" ? "/colorful-weekly-planner/" : "/",
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), mode === "development" && componentTagger()].filter(
    Boolean
  ),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    environmentMatchGlobs: [["**/*.e2e.{test,spec}.{ts,tsx,js,jsx}", "node"]],
  },
}));
