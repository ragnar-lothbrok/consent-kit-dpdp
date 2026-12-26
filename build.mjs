// Bundles src/ and the built-in locales into dist/. With --check it only
// verifies that the committed dist files match the source.
import { build } from 'esbuild';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const pkg = JSON.parse(await readFile('package.json', 'utf8'));
const banner = `/*! consent-kit-dpdp v${pkg.version} | MIT | https://github.com/ragnar-lothbrok/consent-kit-dpdp */`;
const check = process.argv.includes('--check');
await mkdir('dist', { recursive: true });
let stale = false;

for (const [file, minify] of [['dist/consent-kit.js', false], ['dist/consent-kit.min.js', true]]) {
  const out = await build({
    entryPoints: ['src/consent-kit.js'], bundle: true, format: 'iife', target: 'es2019',
    charset: 'utf8', legalComments: 'none', minify, write: false,
    banner: { js: banner }, define: { __VERSION__: JSON.stringify(pkg.version) }
  });
  const code = out.outputFiles[0].text;
  if (check) {
    const current = await readFile(file, 'utf8').catch(() => '');
    if (current !== code) { stale = true; console.error(`${file} is out of date. Run npm run build.`); }
  } else await writeFile(file, code);
  console.log(`${file}: ${Buffer.byteLength(code)} bytes, ${gzipSync(code, { level: 9 }).length} gzipped`);
}
if (stale) process.exit(1);
