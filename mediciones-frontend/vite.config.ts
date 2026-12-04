import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/',
  plugins: [
    react(),
  ],
  server: {
    port: 5179,
    host: '0.0.0.0',
  },
  preview: {
    port: 5179,
    host: '0.0.0.0',
    allowedHosts: true,
    proxy: {
      '/aisia-api': {
        target: 'http://aisia-backend:9345',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/aisia-api/, '/remote-api'),
      },
      '/aisia-files': {
        target: 'http://47.89.254.85:9340',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/aisia-files/, ''),
      },
    },
  }
})
