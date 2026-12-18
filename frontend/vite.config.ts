import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Origin ini harus sama dengan yang diizinkan CORS di backend (appsettings.json -> Cors:Origins).
  server: { port: 5173, strictPort: true },
});
