import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the site from /sushi-lovers/, so every asset URL has to carry that
// prefix. The build lands in docs/ because Pages can serve that folder straight from main.
export default defineConfig({
  base: '/sushi-lovers/',
  plugins: [react()],
  build: {
    outDir: 'docs',
    emptyOutDir: true,
  },
})
