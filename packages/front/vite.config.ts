import react from "@vitejs/plugin-react-swc"
import * as path from "node:path"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@exercise/front": path.resolve(__dirname, "./src"),
    },
  },
})
