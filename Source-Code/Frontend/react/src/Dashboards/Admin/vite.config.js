import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Deduplicate React so packages resolved from parent Frontend/node_modules share one React runtime
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
})
