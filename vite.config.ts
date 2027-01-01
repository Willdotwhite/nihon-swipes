import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const allowedHosts = process.env.VITE_ALLOWED_HOSTS ? process.env.VITE_ALLOWED_HOSTS.split(',').map((host) => host.trim()) : undefined

// https://vitejs.dev/config/
export default defineConfig({
  base: './',
  server: {
    host: '0.0.0.0',
    port: 3000,
    ...(allowedHosts ? { allowedHosts } : {})
  },
  preview: {
    ...(allowedHosts ? { allowedHosts } : {})
  },
  plugins: [react()]
})
