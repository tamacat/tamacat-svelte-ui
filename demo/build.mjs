// Builds the demo into dist/; with --serve also serves it on http://localhost:5180 and rebuilds on changes.
import * as esbuild from 'esbuild';
import { cpSync, rmSync } from 'node:fs';

import { sveltePlugin } from '../esbuild-plugin.mjs';

rmSync('dist', { recursive: true, force: true });
const options = {
  entryPoints: { demo: 'demo/demo.ts' },
  outdir: 'dist',
  bundle: true,
  format: 'esm',
  target: ['es2022'],
  conditions: ['svelte', 'browser', 'production'],
  minify: true,
  plugins: [sveltePlugin()],
  logLevel: 'info',
};

if (process.argv.includes('--serve')) {
  const context = await esbuild.context(options);
  cpSync('demo/index.html', 'dist/index.html');
  await context.watch();
  await context.serve({ servedir: 'dist', host: '127.0.0.1', port: 5180 });
} else {
  await esbuild.build(options);
  cpSync('demo/index.html', 'dist/index.html');
}
