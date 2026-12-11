export type Polarity = 'obsidian' | 'stone';

export type OpticalMoodId = 'mineral' | 'campus' | 'bonco' | 'stone' | 'dusk';

export interface PolaritySurfaceSpec {
  readonly bg: string;
  readonly bgOklch: string;
  readonly surface: string;
  readonly surfaceElevated: string;
  readonly hairline: string;
  readonly ink: string;
  readonly inkMuted: string;
  readonly accent: string;
  readonly focus: string;
  readonly dockBg: string;
  readonly dockBorder: string;
  readonly dockActiveBg: string;
  readonly dockActiveInk: string;
}

export interface OpticalMoodSpec {
  readonly id: OpticalMoodId;
  readonly core: readonly [number, number, number];
  readonly caustic: readonly [number, number, number];
  readonly sheen: readonly [number, number, number];
  readonly lightMode: 0 | 1;
  readonly causticStrength: number;
}

/**
 * Paleta editorial dual calibrada en OKLCH con respaldos hex sRGB verificados WCAG 2.2 AA:
 * - obsidian: penumbra mineral profunda (#0A0D0C, nunca #000 plano) con tinta marfil (#F3EFE8, ~16.8:1)
 * - stone: piedra/marfil cálido editorial (#F3EFE8) con tinta obsidiana (#0E1412, ~16.1:1)
 */
export const THEME_TOKENS: Readonly<Record<Polarity, PolaritySurfaceSpec>> = {
  obsidian: {
    bg: '#0A0D0C',
    bgOklch: 'oklch(0.135 0.008 165)',
    surface: '#131816',
    surfaceElevated: '#1A211E',
    hairline: '#26302C',
    ink: '#F3EFE8',
    inkMuted: '#A7B2AC',
    accent: '#63D9B4',
    focus: '#7BE8C6',
    dockBg: 'rgba(19, 24, 22, 0.72)',
    dockBorder: 'rgba(243, 239, 232, 0.14)',
    dockActiveBg: '#F3EFE8',
    dockActiveInk: '#0A0D0C',
  },
  stone: {
    bg: '#F3EFE8',
    bgOklch: 'oklch(0.955 0.009 85)',
    surface: '#FAF8F4',
    surfaceElevated: '#FFFFFF',
    hairline: '#D4CEC2',
    ink: '#0E1412',
    inkMuted: '#46534E',
    accent: '#0E5B47',
    focus: '#0A4A3C',
    dockBg: 'rgba(250, 248, 244, 0.78)',
    dockBorder: 'rgba(14, 20, 18, 0.13)',
    dockActiveBg: '#0E1412',
    dockActiveInk: '#F3EFE8',
  },
};

/**
 * Perfiles ópticos del shader WebGL2:
 * Tonalidades minerales y seda-vidrio desaturadas (cero plasma neón).
 */
export const OPTICAL_MOODS: Readonly<Record<OpticalMoodId, OpticalMoodSpec>> = {
  mineral: {
    id: 'mineral',
    core: [0.04, 0.14, 0.11],
    caustic: [0.84, 0.9, 0.86],
    sheen: [0.42, 0.68, 0.6],
    lightMode: 0,
    causticStrength: 0.44,
  },
  campus: {
    id: 'campus',
    core: [0.05, 0.11, 0.18],
    caustic: [0.82, 0.9, 0.96],
    sheen: [0.45, 0.66, 0.84],
    lightMode: 0,
    causticStrength: 0.48,
  },
  bonco: {
    id: 'bonco',
    core: [0.18, 0.07, 0.05],
    caustic: [0.95, 0.86, 0.78],
    sheen: [0.8, 0.5, 0.4],
    lightMode: 0,
    causticStrength: 0.46,
  },
  stone: {
    id: 'stone',
    core: [0.95, 0.93, 0.9],
    caustic: [0.99, 0.98, 0.95],
    sheen: [0.88, 0.84, 0.78],
    lightMode: 1,
    causticStrength: 0.22,
  },
  dusk: {
    id: 'dusk',
    core: [0.1, 0.09, 0.07],
    caustic: [0.94, 0.87, 0.75],
    sheen: [0.76, 0.6, 0.44],
    lightMode: 0,
    causticStrength: 0.46,
  },
};
