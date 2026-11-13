export type PaletteId = 'jade' | 'terracotta' | 'garnet';

/**
 * Unica fuente de verdad cromatica del portafolio.
 * No existe selector publico en la interfaz; cambia unicamente desde codigo.
 */
export const ACTIVE_PALETTE: PaletteId = 'jade'; // 'jade' | 'terracotta' | 'garnet'

export interface PaletteTokens {
  readonly stone: string;
  readonly stoneElevated: string;
  readonly mortar: string;
  readonly ink: string;
  readonly inkMuted: string;
  readonly glazeDeep: string;
  readonly glazeMid: string;
  readonly accentText: string;
  readonly caustic: string;
  readonly focusStone: string;
  readonly focusDeep: string;
}

export interface GlazePhysicalParams {
  readonly stoneColor: string;
  readonly mortarColor: string;
  readonly glazeAbsorption: string;
  readonly glazeBody: string;
  readonly biscuitWarmth: string;
  readonly causticColor: string;
  readonly sunColor: string;
  readonly duskGlowColor: string;
  readonly iorGlaze: number;
  readonly iorWater: number;
  readonly glazeThickness: number;
  readonly absorptionDensity: number;
  readonly glazeRoughness: number;
  readonly stoneRoughness: number;
  readonly mortarRoughness: number;
  readonly tileEdgePool: number;
  readonly sunElevationDeg: number;
}

export interface PaletteDefinition {
  readonly id: PaletteId;
  readonly labelEs: string;
  readonly labelEn: string;
  readonly tokens: PaletteTokens;
  readonly shader: GlazePhysicalParams;
}

export const PALETTES: Readonly<Record<PaletteId, PaletteDefinition>> = {
  jade: {
    id: 'jade',
    labelEs: 'Jade Imperial Vitreo',
    labelEn: 'Imperial Vitreous Jade',
    tokens: {
      stone: '#F4EFE6',
      stoneElevated: '#FAF7F1',
      mortar: '#DBD3C5',
      ink: '#0B1411',
      inkMuted: '#3E4D47',
      glazeDeep: '#0A4A3C',
      glazeMid: '#177E65',
      accentText: '#0E5C49',
      caustic: '#5CE1B8',
      focusStone: '#0A4A3C',
      focusDeep: '#5CE1B8',
    },
    shader: {
      stoneColor: '#F4EFE6',
      mortarColor: '#DBD3C5',
      glazeAbsorption: '#0A4A3C',
      glazeBody: '#177E65',
      biscuitWarmth: '#E6DDD0',
      causticColor: '#5CE1B8',
      sunColor: '#FFF8EC',
      duskGlowColor: '#28A383',
      iorGlaze: 1.54,
      iorWater: 1.333,
      glazeThickness: 0.038,
      absorptionDensity: 2.65,
      glazeRoughness: 0.075,
      stoneRoughness: 0.82,
      mortarRoughness: 0.9,
      tileEdgePool: 0.42,
      sunElevationDeg: 24,
    },
  },
  terracotta: {
    id: 'terracotta',
    labelEs: 'Terracota Solar Esmaltada',
    labelEn: 'Glazed Solar Terracotta',
    tokens: {
      stone: '#F6EFE6',
      stoneElevated: '#FBF7F2',
      mortar: '#DED2C5',
      ink: '#1C100B',
      inkMuted: '#57433A',
      glazeDeep: '#8F2D0E',
      glazeMid: '#D94E1F',
      accentText: '#9E3311',
      caustic: '#FFA45B',
      focusStone: '#8F2D0E',
      focusDeep: '#FFA45B',
    },
    shader: {
      stoneColor: '#F6EFE6',
      mortarColor: '#DED2C5',
      glazeAbsorption: '#8F2D0E',
      glazeBody: '#D94E1F',
      biscuitWarmth: '#EAD8C7',
      causticColor: '#FFA45B',
      sunColor: '#FFF2DF',
      duskGlowColor: '#E36F35',
      iorGlaze: 1.53,
      iorWater: 1.333,
      glazeThickness: 0.034,
      absorptionDensity: 2.35,
      glazeRoughness: 0.11,
      stoneRoughness: 0.84,
      mortarRoughness: 0.9,
      tileEdgePool: 0.38,
      sunElevationDeg: 26,
    },
  },
  garnet: {
    id: 'garnet',
    labelEs: 'Granate Almandino Vitreo',
    labelEn: 'Vitreous Almandine Garnet',
    tokens: {
      stone: '#F5EFEA',
      stoneElevated: '#FAF6F3',
      mortar: '#DDD2CC',
      ink: '#160B0E',
      inkMuted: '#533E44',
      glazeDeep: '#4D0F1C',
      glazeMid: '#8F1D35',
      accentText: '#7D182D',
      caustic: '#F28B82',
      focusStone: '#4D0F1C',
      focusDeep: '#F28B82',
    },
    shader: {
      stoneColor: '#F5EFEA',
      mortarColor: '#DDD2CC',
      glazeAbsorption: '#4D0F1C',
      glazeBody: '#8F1D35',
      biscuitWarmth: '#E7DCD7',
      causticColor: '#F28B82',
      sunColor: '#FFF0EB',
      duskGlowColor: '#B8324C',
      iorGlaze: 1.56,
      iorWater: 1.333,
      glazeThickness: 0.042,
      absorptionDensity: 2.9,
      glazeRoughness: 0.068,
      stoneRoughness: 0.81,
      mortarRoughness: 0.9,
      tileEdgePool: 0.46,
      sunElevationDeg: 22,
    },
  },
};

export function getActivePalette(): PaletteDefinition {
  return PALETTES[ACTIVE_PALETTE];
}
