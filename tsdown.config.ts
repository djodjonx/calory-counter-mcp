import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['./src/index.ts'],
  format: 'esm',
  outDir: 'dist',
  clean: true,
  dts: true,
  platform: 'node',
  minify: true,
  treeshake: true,
  // Bundle all dependencies (include node_modules)
  noExternal: [/.*/],
  outExtensions: ({ format }) => {
    if (format === 'esm') {
      return {
        js: '.js',
        dts: '.d.ts',
      };
    }
    return {
      js: '.js',
      dts: '.d.ts',
    };
  },
});
