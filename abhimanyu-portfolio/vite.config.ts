import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    target: "es2020",
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // three + R3F only load when a 3D scene mounts (they are behind React.lazy)
        manualChunks: { three: ["three"], r3f: ["@react-three/fiber", "@react-three/drei"] },
      },
    },
  },
});
