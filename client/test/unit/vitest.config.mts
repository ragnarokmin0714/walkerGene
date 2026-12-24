import path from 'node:path'
import { defineConfig } from 'vitest/config'

const ROOT = path.resolve(import.meta.dirname, '../..')

export default defineConfig({
  root: ROOT,
  resolve: { alias: { '@': path.join(ROOT, 'src') } },
  test: { include: ['test/unit/**/*.test.ts'] },
})
