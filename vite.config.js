import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Worlds are plain HTML files in public/world-files; Vite copies public/ as-is,
// so they never go through the bundler.
export default defineConfig({
  plugins: [react()],
  server: { port: 5180 },
  preview: { port: 5181 },
});
