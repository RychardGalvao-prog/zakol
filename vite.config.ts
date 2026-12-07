import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { loadEnv } from 'vite'
import { defineConfig } from 'vitest/config'

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          globals: true,
          setupFiles: ['./vitest.setup.ts'],
          css: false,
          include: ['src/**/*.test.{ts,tsx}'],
        },
      },
      {
        // Testes de RLS contra o Supabase de desenvolvimento. Precisam de
        // .env.local (URL e anon) e .env.test.local (contas A, B e C).
        test: {
          name: 'rls',
          environment: 'node',
          include: ['supabase/tests/**/*.test.ts'],
          testTimeout: 20_000,
          hookTimeout: 20_000,
          env: loadEnv(mode, process.cwd(), ''),
        },
      },
    ],
  },
}))
