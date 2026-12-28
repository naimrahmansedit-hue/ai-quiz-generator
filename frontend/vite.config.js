import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

const proxy = { '/api': process.env.API_TARGET || 'http://127.0.0.1:5000' }
export default defineConfig({
  plugins: [react(), tailwind()],
  server: {port: 5173, proxy},
  preview: {proxy}
})
