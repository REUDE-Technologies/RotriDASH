import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    proxy: {
      // NestJS backend (auth, organizations, admin)
      '/auth': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        bypass: (req, res, options) => {
          if (req.headers.accept?.includes('text/html')) return '/index.html';
        },
      },
      '/organizations': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        bypass: (req, res, options) => {
          if (req.headers.accept?.includes('text/html')) return '/index.html';
        },
      },
      '/admin': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        bypass: (req, res, options) => {
          if (req.headers.accept?.includes('text/html')) return '/index.html';
        },
      },
      // FastAPI python microservice (calculators, reports)
      '/calculators': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        bypass: (req, res, options) => {
          if (req.headers.accept?.includes('text/html')) return '/index.html';
        },
      },
      '/reports': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        bypass: (req, res, options) => {
          if (req.headers.accept?.includes('text/html')) return '/index.html';
        },
      },
      '/analysis': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        bypass: (req, res, options) => {
          if (req.headers.accept?.includes('text/html')) return '/index.html';
        },
      },
      '/templates': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        bypass: (req, res, options) => {
          if (req.headers.accept?.includes('text/html')) return '/index.html';
        },
      },
      // Profile setup (org lookup / pending_approval transition) — FastAPI
      '/profile': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        bypass: (req, res, options) => {
          if (req.headers.accept?.includes('text/html')) return '/index.html';
        },
      },
      // Usage stats — FastAPI
      '/usage': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true,
        bypass: (req, res, options) => {
          if (req.headers.accept?.includes('text/html')) return '/index.html';
        },
      },
    },
  },
})

