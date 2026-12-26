import { defineConfig } from '@rslib/core';

export default defineConfig({
  lib: [
    {
      // one module per icon, so icons follow the code splitting of the app
      format: 'esm',
      syntax: ['Chrome 53'],
      bundle: false,
      dts: true,
    },
    {
      format: 'cjs',
      syntax: ['Chrome 53'],
      // `.d.cts`: a CommonJS project on `node16` cannot use the ESM types
      dts: { autoExtension: true },
      source: {
        entry: {
          index: './src/index.ts',
          all: './src/all.ts',
          names: './src/names.ts',
        },
      },
    },
  ],
  source: {
    entry: { index: './src/**/*.ts' },
  },
  output: {
    target: 'web',
  },
});
