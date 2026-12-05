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
    // Pre-bundle React + ReactDOM together so the dispatcher is shared.
    include: ['react', 'react-dom', 'react-dom/client'],
  },
})
