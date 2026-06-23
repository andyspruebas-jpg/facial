import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import legacy from '@vitejs/plugin-legacy'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const isProduction = mode === 'production'

  return {
    base: isProduction ? '/' : '/aisia/',
    plugins: [
      react(),
      legacy({
        targets: ['defaults', 'not IE 11', 'chrome >= 60', 'safari >= 11', 'firefox >= 60'],
      }),
      {
        name: 'no-cache',
        configureServer(server) {
          server.middlewares.use((_req, res, next) => {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
            res.setHeader('Pragma', 'no-cache')
            res.setHeader('Expires', '0')
            next()
          })
        }
      }
    ],
    build: {
      target: ['es2019', 'chrome75', 'safari12', 'firefox67'],
      rollupOptions: {
        output: {
          manualChunks: (id: string) => {
            if (id.includes('node_modules/jspdf') || id.includes('node_modules/html2canvas')) return 'vendor-pdf'
            if (id.includes('node_modules/@mui') || id.includes('node_modules/@emotion')) return 'vendor-mui'
            if (id.includes('node_modules/react') || id.includes('node_modules/react-dom') || id.includes('node_modules/react-router')) return 'vendor-react'
          },
        },
      },
    },
    server: {
      port: 5178,
      host: '0.0.0.0',
      hmr: {
        path: '/aisia-hmr/'
      },
      proxy: isProduction ? undefined : {
        "/aisia-api": {
          target: "http://47.89.254.85:9344",
          changeOrigin: true,
          secure: false,
          rewrite: (p) => p.replace(/^\/aisia-api/, "")
        },
        "/aisia-backend": {
          target: "http://localhost:9345",
          changeOrigin: true,
          secure: false,
          rewrite: (p) => p.replace(/^\/aisia-backend/, "")
        },
        "/api": {
          target: "http://localhost:9345",
          changeOrigin: true,
          secure: false
        },
        "/rutinas": {
          target: "http://localhost:9345",
          changeOrigin: true,
          secure: false
        }
      }
    }
  }
})
