// Escribe el HTML generado por React dentro de dist/index.html y crea 404.html.
import { readFile, writeFile, rm } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const dist = resolve('dist');
const ssrEntry = resolve('dist-ssr/entry-server.js');
const { render } = await import(pathToFileURL(ssrEntry).href);

const template = await readFile(resolve(dist, 'index.html'), 'utf8');
const appHtml = render();
if (!appHtml.includes('Sebastian') || appHtml.length < 5000) {
  throw new Error('Prerender produced suspiciously small HTML');
}
let html = template.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

// La hoja de estilos principal pesa poco (~10 KB comprimida): se incrusta para ahorrar una ida y vuelta.
const cssMatch = html.match(/<link rel="stylesheet" crossorigin href="([^"]+\.css)">/);
if (cssMatch !== null && process.env.NO_INLINE_CSS !== '1') {
  const base = process.env.VITE_BASE_PATH ?? '/';
  const rel = cssMatch[1].startsWith(base) ? cssMatch[1].slice(base.length) : cssMatch[1].replace(/^\//, '');
  const css = await readFile(resolve(dist, rel), 'utf8');
  html = html.replace(cssMatch[0], `<style>${css}</style>`);
}
await writeFile(resolve(dist, 'index.html'), html);

const notFound = template
  .replace('<div id="root"></div>', '')
  .replace(/<script type="module"[^>]*><\/script>/, '')
  .replace(/<link rel="modulepreload"[^>]*>/g, '')
  .replace(
    '</body>',
    `<main class="nf"><p class="nf-code">404</p><h1>Esta página no existe.</h1><p>Puede que el enlace esté mal escrito o que la página se haya movido.</p><a href="./">Volver al inicio</a></main>
<style>.nf{min-height:100svh;display:flex;flex-direction:column;justify-content:center;gap:1rem;padding:0 clamp(1.25rem,4.4vw,4.75rem);font-family:system-ui,sans-serif}.nf h1{font-size:clamp(2.2rem,6vw,4.5rem);letter-spacing:-.04em;line-height:1;margin:0}.nf p{color:#525763;margin:0}.nf-code{font-family:ui-monospace,monospace;color:#05694E!important}.nf a{align-self:flex-start;margin-top:1rem;padding:.9rem 1.4rem;border-radius:999px;background:#0A0C10;color:#FAFAF8;text-decoration:none;font-weight:600}</style>
</body>`,
  );
await writeFile(resolve(dist, '404.html'), notFound);
await rm(resolve('dist-ssr'), { recursive: true, force: true });
console.log(`[prerender] index.html ${(html.length / 1024).toFixed(1)} KB, 404.html listo`);
