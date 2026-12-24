import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/health': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/meta': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
      '/screen': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
