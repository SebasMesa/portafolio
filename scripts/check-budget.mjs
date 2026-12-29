import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const MAX_INITIAL_JS_GZIP = 170 * 1024; // 170 KiB
const MAX_INITIAL_CSS_GZIP = 16 * 1024; // 16 KiB
const MAX_FONTS_BYTES = 132 * 1024; // 132 KiB

const distDir = path.resolve(process.cwd(), 'dist');
const htmlPath = path.join(distDir, 'index.html');
const html = fs.readFileSync(htmlPath, 'utf8');
const assetsDir = path.join(distDir, 'assets');
const fontsDir = path.join(distDir, 'fonts');

const initialJsRefs = new Set();
const initialCssRefs = new Set();
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const ref = match[1];
  if (ref.endsWith('.js')) initialJsRefs.add(path.basename(ref));
  if (ref.endsWith('.css')) initialCssRefs.add(path.basename(ref));
}
for (const match of html.matchAll(/data-inlined-css="([^"]+)"/g)) {
  initialCssRefs.add(path.basename(match[1]));
}

let initialJsGzip = 0;
let initialCssGzip = 0;
const jsReport = [];

for (const name of fs.readdirSync(assetsDir)) {
  const full = path.join(assetsDir, name);
  const raw = fs.readFileSync(full);
  const gz = zlib.gzipSync(raw, { level: 9 }).length;
  if (name.endsWith('.js')) {
    const isInitial = initialJsRefs.has(name);
    if (isInitial) initialJsGzip += gz;
    jsReport.push({ name, gzipKB: (gz / 1024).toFixed(2), initial: isInitial });
  } else if (name.endsWith('.css') && initialCssRefs.has(name)) {
    initialCssGzip += gz;
  }
}

let totalFontsBytes = 0;
for (const name of fs.readdirSync(fontsDir)) {
  if (!name.endsWith('.woff2')) continue;
  totalFontsBytes += fs.statSync(path.join(fontsDir, name)).size;
}

const fmt = (b) => `${(b / 1024).toFixed(2)} KB`;
console.log('[budget] JS chunks:', jsReport);
console.log(`[budget] Initial JS gzip : ${fmt(initialJsGzip)} / ${fmt(MAX_INITIAL_JS_GZIP)}`);
console.log(`[budget] Initial CSS gzip: ${fmt(initialCssGzip)} / ${fmt(MAX_INITIAL_CSS_GZIP)}`);
console.log(`[budget] Fonts total     : ${fmt(totalFontsBytes)} / ${fmt(MAX_FONTS_BYTES)}`);

const failures = [];
if (initialJsGzip > MAX_INITIAL_JS_GZIP) {
  failures.push(`Initial JS gzip ${fmt(initialJsGzip)} exceeds budget ${fmt(MAX_INITIAL_JS_GZIP)}`);
}
if (initialCssGzip > MAX_INITIAL_CSS_GZIP) {
  failures.push(`Initial CSS gzip ${fmt(initialCssGzip)} exceeds budget ${fmt(MAX_INITIAL_CSS_GZIP)}`);
}
if (totalFontsBytes > MAX_FONTS_BYTES) {
  failures.push(`Fonts ${fmt(totalFontsBytes)} exceeds budget ${fmt(MAX_FONTS_BYTES)}`);
}
if (html.includes('<div id="root"></div>')) {
  failures.push('dist/index.html still has an empty #root container (SSR prerender missing)');
}

if (failures.length > 0) {
  for (const err of failures) console.error(`[budget] FAIL: ${err}`);
  process.exit(1);
}
console.log('[budget] ALL BUDGETS PASSED');
