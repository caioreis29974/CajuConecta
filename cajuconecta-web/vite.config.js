import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  // Em desenvolvimento, /api é encaminhado para o back-end (padrão: Spring Boot local).
  const target = env.API_ORIGIN || 'http://localhost:8080';
  return {
    plugins: [react()],
    server: { host: true, port: 5173, proxy: { '/api': { target, changeOrigin: true } } },
    preview: { host: true, port: 4173, proxy: { '/api': { target, changeOrigin: true } } },
    build: { sourcemap: false },
  };
});
