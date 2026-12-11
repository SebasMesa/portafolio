import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { THEME_TOKENS } from './src/config/theme.config.ts';

function injectBootstrapThemePlugin(): Plugin {
  return {
    name: 'portfolio-art-theme-bootstrap',
    transformIndexHtml(html) {
      const { obsidian } = THEME_TOKENS;
      const faviconSvg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='6' fill='${obsidian.bg}'/><circle cx='16' cy='16' r='5' fill='${obsidian.accent}'/></svg>`;
      const encodedFavicon = `data:image/svg+xml,${encodeURIComponent(faviconSvg)}`;

      return html
        .replace('<html lang="es">', '<html lang="es" data-polarity="obsidian">')
        .replace('__FAVICON_URI__', encodedFavicon)
        .replace(
          /<style id="theme-bootstrap-vars">[\s\S]*?<\/style>/,
          `<style id="theme-bootstrap-vars">
      :root {
        --surface-bg: ${obsidian.bg};
        --surface-elevated: ${obsidian.surfaceElevated};
        --surface-card: ${obsidian.surface};
        --surface-hairline: ${obsidian.hairline};
        --ink-primary: ${obsidian.ink};
        --ink-secondary: ${obsidian.inkMuted};
        --ink-accent: ${obsidian.accent};
        --focus-ring: ${obsidian.focus};
      }
      @supports (color: oklch(0.5 0.1 180)) {
        :root {
          --surface-bg: ${obsidian.bgOklch};
        }
      }
      html,
      body {
        margin: 0;
        min-height: 100%;
        background-color: var(--surface-bg);
        color: var(--ink-primary);
      }
    </style>`,
        );
    },
  };
}

function stripGlslWhitespacePlugin(): Plugin {
  return {
    name: 'portfolio-art-glsl-minify',
    transform(code, id) {
      if (!id.endsWith('.glsl?raw')) return null;
      const parsed = code.replace(/^export default /, '').replace(/;?\s*$/, '');
      const raw: unknown = JSON.parse(parsed);
      if (typeof raw !== 'string') return null;
      const compacted = raw
        .replace(/\/\/[^\n]*/g, '')
        .split('\n')
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
        .join('\n');
      return {
        code: `export default ${JSON.stringify(compacted)};`,
        map: null,
      };
    },
  };
}

export default defineConfig({
  plugins: [react(), injectBootstrapThemePlugin(), stripGlslWhitespacePlugin()],
  build: {
    target: 'es2022',
    sourcemap: false,
    cssCodeSplit: true,
    chunkSizeWarningLimit: 500,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'vendor-react',
              test: /[\\/]node_modules[\\/](?:react|react-dom|scheduler)[\\/]/,
              priority: 40,
            },
            {
              name: 'vendor-motion',
              test: /[\\/]node_modules[\\/](?:motion|framer-motion|motion-dom|motion-utils)[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-scroll',
              test: /[\\/]node_modules[\\/](?:gsap|@gsap|lenis)[\\/]/,
              priority: 20,
            },
          ],
        },
      },
    },
  },
});
