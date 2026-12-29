import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');
const htmlPath = path.join(distDir, 'index.html');
const ssrEntry = path.join(ssrDir, 'entry-server.js');

if (!fs.existsSync(htmlPath) || !fs.existsSync(ssrEntry)) {
  throw new Error('Missing dist/index.html or dist-ssr/entry-server.js before prerender.');
}

const { render } = await import(pathToFileURL(ssrEntry).href);
const appHtml = render();

if (typeof appHtml !== 'string' || appHtml.trim().length < 200) {
  throw new Error(`SSR prerender produced unexpectedly short HTML (${String(appHtml?.length ?? 0)} chars).`);
}

let rendered = fs.readFileSync(htmlPath, 'utf8');
if (!rendered.includes('<div id="root"></div>')) {
  throw new Error('Could not find <div id="root"></div> placeholder in dist/index.html.');
}

rendered = rendered.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

// Inline the initial CSS bundle directly into dist/index.html to eliminate the render-blocking CSS roundtrip (FCP/LCP)
const cssLinkRegex = /<link rel="stylesheet" crossorigin href="([^"]+\.css)">/g;
rendered = rendered.replace(cssLinkRegex, (fullTag, href) => {
  const fileName = path.basename(href);
  const cssFile = path.join(distDir, 'assets', fileName);
  if (!fs.existsSync(cssFile)) return fullTag;
  const cssContent = fs.readFileSync(cssFile, 'utf8');
  return `<style data-inlined-css="${fileName}">${cssContent}</style>`;
});

fs.writeFileSync(htmlPath, rendered, 'utf8');
fs.rmSync(ssrDir, { recursive: true, force: true });

console.log(`[prerender] Injected ${appHtml.length} chars of SSR HTML + inlined critical CSS into dist/index.html`);
