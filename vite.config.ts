import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Relative base: the site works at any GitHub Pages address.
export default defineConfig({ base: './', plugins: [react(), tailwindcss()] })
