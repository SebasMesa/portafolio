import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { THEME_TOKENS } from './src/config/theme.config.ts';

const rawBasePath = process.env['VITE_BASE_PATH'] ?? '/';
const normalizedBasePath = rawBasePath.endsWith('/') ? rawBasePath : `${rawBasePath}/`;

function injectBootstrapThemePlugin(): Plugin {
  return {
    name: 'portfolio-art-theme-bootstrap',
    transformIndexHtml(html) {
      const { paper } = THEME_TOKENS;
      const faviconSvg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='6' fill='${paper.ink}'/><circle cx='16' cy='16' r='5' fill='#8EDCB9'/></svg>`;
      const encodedFavicon = `data:image/svg+xml,${encodeURIComponent(faviconSvg)}`;

      return html
        .replace('<html lang="es">', '<html lang="es" data-polarity="paper">')
        .replaceAll('__BASE_PATH__', normalizedBasePath)
        .replace('__FAVICON_URI__', encodedFavicon)
        .replace(
          /<style id="theme-bootstrap-vars">[\s\S]*?<\/style>/,
          `<style id="theme-bootstrap-vars">
      :root {
        --surface-bg: ${paper.bg};
        --surface-elevated: ${paper.surfaceElevated};
        --surface-card: ${paper.surface};
        --surface-hairline: ${paper.hairline};
        --ink-primary: ${paper.ink};
        --ink-secondary: ${paper.inkMuted};
        --ink-accent: ${paper.accent};
        --focus-ring: ${paper.focus};
      }
      @supports (color: oklch(0.5 0.1 180)) {
        :root {
          --surface-bg: ${paper.bgOklch};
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

function rewritePublicFontBasePathPlugin(): Plugin {
  return {
    name: 'portfolio-art-font-base-path',
    transform(code, id) {
      if (!id.endsWith('fonts.css') || normalizedBasePath === '/') return null;
      return {
        code: code.replaceAll("url('/fonts/", `url('${normalizedBasePath}fonts/`),
        map: null,
      };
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

export default defineConfig(({ isSsrBuild }) => ({
  base: normalizedBasePath,
  plugins: [
    react(),
    injectBootstrapThemePlugin(),
    rewritePublicFontBasePathPlugin(),
    stripGlslWhitespacePlugin(),
  ],
  build: {
    target: 'es2022',
    sourcemap: false,
    cssCodeSplit: true,
    chunkSizeWarningLimit: 500,
    ...(isSsrBuild
      ? {}
      : {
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
                    name: 'vendor-scroll',
                    test: /[\\/]node_modules[\\/](?:gsap|@gsap)[\\/]/,
                    priority: 20,
                  },
                ],
              },
            },
          },
        }),
  },
}));
