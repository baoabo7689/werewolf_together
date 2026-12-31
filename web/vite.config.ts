import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const gameServer = 'http://127.0.0.1:3000';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': gameServer,
      '/socket.io': { target: gameServer, ws: true },
    },
  },
});
