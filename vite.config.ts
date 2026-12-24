import react from '@vitejs/plugin-react';
import {defineConfig} from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  build: {outDir: 'build'},
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    proxy: {
      '/api/sp500': {
        target: 'https://query1.finance.yahoo.com',
        changeOrigin: true,
        rewrite: () => '/v8/finance/chart/%5EGSPC?interval=1d&range=2d',
        headers: {
          'User-Agent': 'Mozilla/5.0',
        },
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    proxy: {
      '/api/sp500': {
        target: 'https://query1.finance.yahoo.com',
        changeOrigin: true,
        rewrite: () => '/v8/finance/chart/%5EGSPC?interval=1d&range=2d',
        headers: {
          'User-Agent': 'Mozilla/5.0',
        },
      },
    },
  },
  test: {environment: 'jsdom'},
});
