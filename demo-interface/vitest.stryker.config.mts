import { defineConfig, mergeConfig } from 'vitest/config';
import baseConfig from './vitest.config.mts';

export default mergeConfig(
  baseConfig,
  defineConfig({
    test: {
      include: ['src/**/*.{unit,integration}.test.{ts,tsx}'],
      coverage: {
        enabled: false,
      },
    },
  }),
);
