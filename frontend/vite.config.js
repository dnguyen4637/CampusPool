import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Spelled out because the short form ('/api': 'http://...') rewrites the Host
      // header, and then Django's CSRF check refuses every login and form submit.
      '/api': { target: 'http://127.0.0.1:8000', changeOrigin: false },
    },
  },
})
