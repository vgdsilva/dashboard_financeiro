import { existsSync } from 'node:fs'
import { loadEnvFile } from 'node:process'

import { defineConfig } from 'vitest/config'

if (existsSync('.env.test')) loadEnvFile('.env.test')
else if (existsSync('.env.dev')) loadEnvFile('.env.dev')

export default defineConfig({
  test: {
    globals: true,
  },
  resolve: {
    tsconfigPaths: true,
  },
})
