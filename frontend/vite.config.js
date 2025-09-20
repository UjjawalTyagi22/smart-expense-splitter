import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@services': path.resolve(__dirname, './src/services'),
      '@context': path.resolve(__dirname, './src/context'),
    }
  },
  server: {
    port: 5173, // your vite dev server port
    proxy: {
      '/api': {
        target: 'http://localhost:5000', // your backend server port
        changeOrigin: true, // needed for virtual hosted sites
        secure: false, // allow HTTP connections
      },
    },
  },
})
