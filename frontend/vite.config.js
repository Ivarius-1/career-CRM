import { defineConfig } from 'vite'

export default defineConfig({
  server: {
    port: 5173,
    proxy: {
      '/app': {
        target: 'http://app:3000',
        changeOrigin: true,
        credentials: true,
      }
    }
  },
  preview: {
    port: 4173,
    host: true
  }
})
