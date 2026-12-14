import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import tsconfigPaths from 'vite-tsconfig-paths'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Design-system overview: `pnpm design-system`. Separate from the app's config
// (no Start, Nitro or PWA), same Tailwind and styles.css, so it can't drift
export default defineConfig({
  server: { port: 3100, open: '/scripts/design-system/index.html' },
  // Scan only the specimen: the default crawl finds the app's Start entries
  optimizeDeps: { entries: ['scripts/design-system/specimen.html'] },
  resolve: {
    alias: {
      '@tanstack/react-start': fileURLToPath(
        new URL('./scripts/design-system/start-stub.ts', import.meta.url),
      ),
    },
  },
  plugins: [
    tsconfigPaths({ projects: ['./tsconfig.json'] }),
    tailwindcss(),
    viteReact(),
  ],
})
