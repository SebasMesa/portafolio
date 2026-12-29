export type Polarity = 'paper' | 'obsidian' | 'stone';

export type OpticalMoodId =
  | 'mineral'
  | 'bodega'
  | 'campus'
  | 'bonco'
  | 'stone'
  | 'process'
  | 'education'
  | 'dusk';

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
  readonly iridescenceAmt: number;
  readonly morphShape: number;
  readonly offsetX: number;
  readonly offsetZ: number;
}

/**
 * Paleta arquitectónica calibrada en OKLCH con recorrido lumínico entre secciones:
 * - paper: Blanco puro de estudio (#FAFAF8) en la portada con tinta carbón (#0A0C10, >18:1) y esmeralda (#05694E)
 * - obsidian: Carbón profundo (#07080A) en Proyectos y Contacto con tinta alabastro (#F4F4F0, >17:1) y verde salvia (#8EDCB9)
 * - stone: Piedra cálida de galería (#EDEAE2) en Stack y Sobre mí con tinta carbón (#0A0B0E, >15:1) y verde bosque (#065F46)
 */
export const THEME_TOKENS: Readonly<Record<Polarity, PolaritySurfaceSpec>> = {
  paper: {
    bg: '#FAFAF8',
    bgOklch: 'oklch(0.986 0.002 95)',
    surface: '#F2F2ED',
    surfaceElevated: '#FFFFFF',
    hairline: 'rgba(10, 12, 16, 0.12)',
    ink: '#0A0C10',
    inkMuted: '#525763',
    accent: '#05694E',
    focus: '#05694E',
    dockBg: 'rgba(255, 255, 255, 0.86)',
    dockBorder: 'rgba(10, 12, 16, 0.12)',
    dockActiveBg: '#0A0C10',
    dockActiveInk: '#FAFAF8',
  },
  obsidian: {
    bg: '#07080A',
    bgOklch: 'oklch(0.115 0.006 250)',
    surface: '#101216',
    surfaceElevated: '#171A20',
    hairline: 'rgba(244, 244, 240, 0.13)',
    ink: '#F4F4F0',
    inkMuted: '#989DA8',
    accent: '#8EDCB9',
    focus: '#8EDCB9',
    dockBg: 'rgba(16, 18, 22, 0.76)',
    dockBorder: 'rgba(244, 244, 240, 0.14)',
    dockActiveBg: '#F4F4F0',
    dockActiveInk: '#07080A',
  },
  stone: {
    bg: '#ECEAE4',
    bgOklch: 'oklch(0.935 0.008 85)',
    surface: '#F6F5F0',
    surfaceElevated: '#FFFFFF',
    hairline: 'rgba(10, 11, 14, 0.14)',
    ink: '#0A0B0E',
    inkMuted: '#484C56',
    accent: '#065F46',
    focus: '#065F46',
    dockBg: 'rgba(246, 245, 240, 0.82)',
    dockBorder: 'rgba(10, 11, 14, 0.14)',
    dockActiveBg: '#0A0B0E',
    dockActiveInk: '#F4F4F0',
  },
};

/**
 * Estados 3D de iluminación de estudio (3 softboxes + Fresnel + iridiscencia controlada)
 * y morphing continuo del SDF raymarched entre capítulos.
 */
export const OPTICAL_MOODS: Readonly<Record<OpticalMoodId, OpticalMoodSpec>> = {
  mineral: {
    id: 'mineral',
    core: [0.14, 0.16, 0.20],
    caustic: [0.06, 0.54, 0.42],
    sheen: [0.96, 0.98, 1.0],
    lightMode: 1,
    iridescenceAmt: 0.22,
    morphShape: 0.0,
    offsetX: 1.24,
    offsetZ: -0.62,
  },
  bodega: {
    id: 'bodega',
    core: [0.03, 0.09, 0.10],
    caustic: [0.34, 0.84, 0.72],
    sheen: [0.85, 0.96, 0.94],
    lightMode: 0,
    iridescenceAmt: 0.26,
    morphShape: 1.0,
    offsetX: 1.52,
    offsetZ: -0.92,
  },
  campus: {
    id: 'campus',
    core: [0.04, 0.07, 0.12],
    caustic: [0.42, 0.78, 1.0],
    sheen: [0.84, 0.92, 0.98],
    lightMode: 0,
    iridescenceAmt: 0.30,
    morphShape: 1.0,
    offsetX: 1.55,
    offsetZ: -0.95,
  },
  bonco: {
    id: 'bonco',
    core: [0.11, 0.05, 0.04],
    caustic: [0.96, 0.62, 0.44],
    sheen: [0.95, 0.85, 0.80],
    lightMode: 0,
    iridescenceAmt: 0.30,
    morphShape: 1.0,
    offsetX: 1.45,
    offsetZ: -0.90,
  },
  stone: {
    id: 'stone',
    core: [0.78, 0.77, 0.74],
    caustic: [0.22, 0.56, 0.46],
    sheen: [0.98, 0.98, 0.96],
    lightMode: 1,
    iridescenceAmt: 0.16,
    morphShape: 2.0,
    offsetX: 1.56,
    offsetZ: -0.78,
  },
  process: {
    id: 'process',
    core: [0.96, 0.96, 0.95],
    caustic: [0.06, 0.54, 0.42],
    sheen: [0.98, 0.99, 1.0],
    lightMode: 1,
    iridescenceAmt: 0.12,
    morphShape: 2.0,
    offsetX: 1.72,
    offsetZ: -1.35,
  },
  education: {
    id: 'education',
    core: [0.05, 0.06, 0.08],
    caustic: [0.66, 0.72, 0.82],
    sheen: [0.90, 0.92, 0.95],
    lightMode: 0,
    iridescenceAmt: 0.16,
    morphShape: 3.0,
    offsetX: -1.72,
    offsetZ: -0.82,
  },
  dusk: {
    id: 'dusk',
    core: [0.07, 0.06, 0.05],
    caustic: [0.95, 0.78, 0.52],
    sheen: [0.94, 0.89, 0.80],
    lightMode: 0,
    iridescenceAmt: 0.32,
    morphShape: 4.0,
    offsetX: 1.48,
    offsetZ: 0.9,
  },
};
