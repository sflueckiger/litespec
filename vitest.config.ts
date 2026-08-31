import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Only litespec's own tests — never the vendored reference/ clone.
    include: ['test/**/*.test.ts', 'src/**/*.test.ts'],
    exclude: ['reference/**', 'node_modules/**', 'dist/**'],
    // No test suite exists yet; don't fail the unit guardrail until one does.
    passWithNoTests: true,
  },
});
