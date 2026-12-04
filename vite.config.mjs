import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const raiz = (caminho) => fileURLToPath(new URL(caminho, import.meta.url));

export default defineConfig(({ mode }) => {
  // Mesma porta da API (PORT no .env), para o proxy não cair em outro servidor local.
  const api = `http://localhost:${loadEnv(mode, process.cwd(), '').PORT || 3001}`;
  return {
    root: 'web',
    plugins: [react()],
    resolve: {
      alias: {
        '@': raiz('./web/src'),
        // O mock do front reaproveita as regras puras do back (mesmo formato de resposta).
        '@dominio': raiz('./server/dominio'),
      },
    },
    server: {
      host: true,
      // Câmera no celular exige HTTPS: libera o host do ngrok / Cloudflare Tunnel.
      allowedHosts: true,
      proxy: {
        '/api': api,
        '/fotos': api,
      },
    },
    build: { outDir: 'dist', emptyOutDir: true },
  };
});
