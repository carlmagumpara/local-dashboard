import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Guarantee exactly one React / ReactDOM instance (prevents "invalid hook call").
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    // Re-scan deps on startup so a stale pre-bundle can't linger.
    force: true,
    // Serve React / ReactDOM raw instead of hashing them into separate
    // pre-bundled chunks — eliminates duplicate-React dispatcher errors in dev.
    exclude: ['react', 'react-dom'],
  },
})
