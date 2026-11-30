import { resolve } from 'node:path'
import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  // Redirect the package's self-references to local source so coverage is
  // attributed to ./src (not the node_modules symlink). Test-only - it does
  // not affect how consumers resolve the package.
  resolve: {
    alias: [
      {
        find: /^@soroush\.tech\/styled-system$/,
        replacement: resolve(__dirname, 'src/index.ts'),
      },
      {
        find: /^@soroush\.tech\/styled-system\/(.+)$/,
        replacement: resolve(__dirname, 'src/$1/index.ts'),
      },
    ],
  },
  test: {
    // The last release's tag, checked out for the bench (see ci.yml), has tests of its own.
    exclude: [...configDefaults.exclude, '.bench-baseline/**'],
    globalSetup: ['./vitest.global.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.{js,ts,tsx,jsx}', 'scripts/**/*.mjs'],
      thresholds: { 100: true },
    },
  },
})
