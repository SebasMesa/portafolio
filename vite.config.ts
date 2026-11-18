import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { getActivePalette } from './src/config/theme.config.ts';

function injectBootstrapPalettePlugin(): Plugin {
  return {
    name: 'portfolio-art-theme-bootstrap',
    transformIndexHtml(html) {
      const palette = getActivePalette();
      const { tokens } = palette;
      const cssVars = [
        `--color-stone: ${tokens.stone};`,
        `--color-stone-elevated: ${tokens.stoneElevated};`,
        `--color-mortar: ${tokens.mortar};`,
        `--color-ink: ${tokens.ink};`,
        `--color-ink-muted: ${tokens.inkMuted};`,
        `--color-glaze-deep: ${tokens.glazeDeep};`,
        `--color-glaze-mid: ${tokens.glazeMid};`,
        `--color-accent-text: ${tokens.accentText};`,
        `--color-caustic: ${tokens.caustic};`,
        `--color-focus-stone: ${tokens.focusStone};`,
        `--color-focus-deep: ${tokens.focusDeep};`,
        `--color-basalt-deep: ${tokens.basaltDeep};`,
        `--color-basalt-surface: ${tokens.basaltSurface};`,
        `--color-basalt-hairline: ${tokens.basaltHairline};`,
        `--color-luminous-stone: ${tokens.luminousStone};`,
        `--color-luminous-muted: ${tokens.luminousMuted};`,
        `--color-scrim-basalt: ${tokens.scrimBasalt};`,
      ].join('\n        ');

      return html
        .replace('<html lang="es">', `<html lang="es" data-palette="${palette.id}">`)
        .replace(
          '__FAVICON_COLOR__',
          encodeURIComponent(tokens.glazeDeep),
        )
        .replace(
          /<style id="theme-bootstrap-vars">[\s\S]*?<\/style>/,
          `<style id="theme-bootstrap-vars">
      :root {
        ${cssVars}
      }
      html,
      body {
        margin: 0;
        min-height: 100%;
        background-color: var(--color-basalt-deep);
        color: var(--color-luminous-stone);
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
      // Only strips GLSL comments and redundant whitespace while keeping preprocessor directives intact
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
  plugins: [react(), injectBootstrapPalettePlugin(), stripGlslWhitespacePlugin()],
  build: {
    target: 'es2022',
    sourcemap: false,
    cssCodeSplit: true,
    chunkSizeWarningLimit: 760,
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
              name: 'vendor-three',
              test: /[\\/]node_modules[\\/]three[\\/]/,
              priority: 30,
            },
            {
              name: 'vendor-r3f',
              test: /[\\/]node_modules[\\/](?:@react-three|react-reconciler|its-fine|zustand|suspend-react)[\\/]/,
              priority: 20,
            },
            {
              name: 'vendor-scroll',
              test: /[\\/]node_modules[\\/](?:gsap|lenis)[\\/]/,
              priority: 10,
            },
          ],
        },
      },
    },
  },
});
