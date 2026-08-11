import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5186, strictPort: true },
  build: {
    // The film's bloom frame compresses to ~1.6 kB, which falls under Vite's
    // 4 kB inline threshold — it would get base64'd into the JS bundle while
    // its 223 neighbours stay real files. Keep the sequence whole and cacheable.
    assetsInlineLimit: (filePath: string) =>
      filePath.includes('/sequence/') ? false : undefined,
  },
})
