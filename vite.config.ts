import { defineConfig } from 'vite';
// Live reload is off so a running game is never interrupted; refresh the page to see code changes.
export default defineConfig({ base: './', server: { port: 5199, strictPort: true, host: true, hmr: false }, build: { target: 'es2022', chunkSizeWarningLimit: 2000 } });
