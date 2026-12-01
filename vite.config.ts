import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// As chamadas a /api são encaminhadas ao back-end (porta 3333).
// `host: true` deixa outros computadores da rede abrirem o site pelo IP desta máquina.
// 127.0.0.1 (e não localhost): em alguns PCs, localhost vira o endereço IPv6 e a conexão é recusada.
const api = { '/api': { target: 'http://127.0.0.1:3333', changeOrigin: true } };

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: { host: true, proxy: api },
  preview: { host: true, proxy: api },
});
