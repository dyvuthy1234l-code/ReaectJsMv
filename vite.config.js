import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base works seamlessly across GitHub Pages (/ReaectJsMv/ & /dist/), Vercel, and localhost
export default defineConfig({
  plugins: [react()],
  base: './',
})
