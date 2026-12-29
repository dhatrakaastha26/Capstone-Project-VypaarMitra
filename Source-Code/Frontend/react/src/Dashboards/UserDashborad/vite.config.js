import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Deduplicate React so shared imports from Frontend/react/src share one React runtime
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
});
