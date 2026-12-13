import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './tests/setup.ts',
    // e2e/*.spec.ts are Playwright tests, run separately with npm run test:e2e.
    include: ['tests/**/*.test.{ts,tsx}'],
    clearMocks: true,
    // Fixed non-UTC zone (UTC+5:30, no DST) so local <-> UTC date conversions are tested deterministically.
    env: { TZ: 'Asia/Kolkata' },
  },
})
