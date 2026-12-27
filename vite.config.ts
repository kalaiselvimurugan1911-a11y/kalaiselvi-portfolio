import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Relative base keeps assets working locally and on GitHub project pages.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
});
