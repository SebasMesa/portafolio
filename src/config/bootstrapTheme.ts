import { getActivePalette, type PaletteTokens } from './theme.config.ts';

const TOKEN_VAR_MAP: Readonly<Record<keyof PaletteTokens, string>> = {
  stone: '--color-stone',
  stoneElevated: '--color-stone-elevated',
  mortar: '--color-mortar',
  ink: '--color-ink',
  inkMuted: '--color-ink-muted',
  glazeDeep: '--color-glaze-deep',
  glazeMid: '--color-glaze-mid',
  accentText: '--color-accent-text',
  caustic: '--color-caustic',
  focusStone: '--color-focus-stone',
  focusDeep: '--color-focus-deep',
  basaltDeep: '--color-basalt-deep',
  basaltSurface: '--color-basalt-surface',
  basaltHairline: '--color-basalt-hairline',
  luminousStone: '--color-luminous-stone',
  luminousMuted: '--color-luminous-muted',
  scrimBasalt: '--color-scrim-basalt',
};

/**
 * Inyecta de forma sincrona las Custom Properties de ACTIVE_PALETTE en :root
 * antes del primer render de React para evitar destellos de color equivocado.
 */
export function bootstrapTheme(): void {
  if (typeof document === 'undefined') return;
  const palette = getActivePalette();
  const root = document.documentElement;
  root.dataset['palette'] = palette.id;

  const entries = Object.entries(TOKEN_VAR_MAP) as Array<[keyof PaletteTokens, string]>;
  for (const [tokenKey, cssVar] of entries) {
    root.style.setProperty(cssVar, palette.tokens[tokenKey]);
  }
}
