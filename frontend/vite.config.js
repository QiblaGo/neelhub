import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Development: /api aur /uploads ki requests Node backend (port 5000) par jati hain.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
    },
  },
});
