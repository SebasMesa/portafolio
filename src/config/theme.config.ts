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
  readonly basaltDeep: string;
  readonly basaltSurface: string;
  readonly basaltHairline: string;
  readonly luminousStone: string;
  readonly luminousMuted: string;
  readonly scrimBasalt: string;
}

export interface GlazePhysicalParams {
  readonly stoneColor: string;
  readonly mortarColor: string;
  readonly basaltColor: string;
  readonly travertineColor: string;
  readonly bronzeColor: string;
  readonly waterObsidian: string;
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
  readonly bloomThreshold: number;
  readonly bloomIntensity: number;
  readonly filmGrainIntensity: number;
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
      basaltDeep: '#0B100E',
      basaltSurface: '#131A17',
      basaltHairline: '#2B3A34',
      luminousStone: '#F4EFE6',
      luminousMuted: '#BAC7C0',
      scrimBasalt: '#070B0A',
    },
    shader: {
      stoneColor: '#F4EFE6',
      mortarColor: '#DBD3C5',
      basaltColor: '#313D39',
      travertineColor: '#8B8171',
      bronzeColor: '#1E211D',
      waterObsidian: '#050B09',
      glazeAbsorption: '#0A4A3C',
      glazeBody: '#177E65',
      biscuitWarmth: '#E6DDD0',
      causticColor: '#5CE1B8',
      sunColor: '#FFF6E8',
      duskGlowColor: '#28A383',
      iorGlaze: 1.54,
      iorWater: 1.333,
      glazeThickness: 0.044,
      absorptionDensity: 2.95,
      glazeRoughness: 0.068,
      stoneRoughness: 0.84,
      mortarRoughness: 0.9,
      tileEdgePool: 0.44,
      sunElevationDeg: 22,
      bloomThreshold: 0.88,
      bloomIntensity: 0.34,
      filmGrainIntensity: 0.024,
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
      basaltDeep: '#120D0B',
      basaltSurface: '#1D1511',
      basaltHairline: '#3F2D25',
      luminousStone: '#F6EFE6',
      luminousMuted: '#CEBEB3',
      scrimBasalt: '#0D0907',
    },
    shader: {
      stoneColor: '#F6EFE6',
      mortarColor: '#DED2C5',
      basaltColor: '#3C2D27',
      travertineColor: '#927B69',
      bronzeColor: '#251B16',
      waterObsidian: '#0D0705',
      glazeAbsorption: '#8F2D0E',
      glazeBody: '#D94E1F',
      biscuitWarmth: '#EAD8C7',
      causticColor: '#FFA45B',
      sunColor: '#FFF0DA',
      duskGlowColor: '#E36F35',
      iorGlaze: 1.53,
      iorWater: 1.333,
      glazeThickness: 0.04,
      absorptionDensity: 2.75,
      glazeRoughness: 0.088,
      stoneRoughness: 0.85,
      mortarRoughness: 0.9,
      tileEdgePool: 0.4,
      sunElevationDeg: 22,
      bloomThreshold: 0.88,
      bloomIntensity: 0.34,
      filmGrainIntensity: 0.024,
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
      basaltDeep: '#110B0D',
      basaltSurface: '#1B1215',
      basaltHairline: '#3B252C',
      luminousStone: '#F5EFEA',
      luminousMuted: '#CCB9BF',
      scrimBasalt: '#0C0809',
    },
    shader: {
      stoneColor: '#F5EFEA',
      mortarColor: '#DDD2CC',
      basaltColor: '#37272C',
      travertineColor: '#887175',
      bronzeColor: '#23171B',
      waterObsidian: '#0B0507',
      glazeAbsorption: '#4D0F1C',
      glazeBody: '#8F1D35',
      biscuitWarmth: '#E7DCD7',
      causticColor: '#F28B82',
      sunColor: '#FFEFE9',
      duskGlowColor: '#B8324C',
      iorGlaze: 1.56,
      iorWater: 1.333,
      glazeThickness: 0.046,
      absorptionDensity: 3.1,
      glazeRoughness: 0.064,
      stoneRoughness: 0.82,
      mortarRoughness: 0.9,
      tileEdgePool: 0.48,
      sunElevationDeg: 22,
      bloomThreshold: 0.88,
      bloomIntensity: 0.34,
      filmGrainIntensity: 0.024,
    },
  },
};

export function getActivePalette(): PaletteDefinition {
  return PALETTES[ACTIVE_PALETTE];
}
