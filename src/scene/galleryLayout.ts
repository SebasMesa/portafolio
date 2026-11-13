import type { ProjectGalleryDescriptor } from '../content/projectsIndex.ts';

export type RoomId = 'I' | 'II' | 'III' | 'IV';
export type Vec3Tuple = readonly [number, number, number];

export interface CameraPose {
  readonly position: Vec3Tuple;
  readonly lookAt: Vec3Tuple;
}

export interface ProjectBayLayout {
  readonly slug: string;
  readonly title: string;
  readonly featured: boolean;
  readonly order: number;
  readonly index: number;
  readonly minX: number;
  readonly maxX: number;
  readonly centerX: number;
  readonly width: number;
  readonly height: number;
  readonly wallZ: number;
  readonly panelZ: number;
  readonly plinthWidth: number;
  readonly plinthDepth: number;
  readonly startProgress: number;
  readonly focusProgress: number;
  readonly endProgress: number;
  readonly scrollVh: number;
  readonly focusScrollVh: number;
  readonly pose: CameraPose;
  readonly dollyPose: CameraPose;
}

export interface RoomLayoutDescriptor {
  readonly id: RoomId;
  readonly indexLabel: string;
  readonly scrollWeightVh: number;
  readonly startScrollVh: number;
  readonly focusScrollVh: number;
  readonly startProgress: number;
  readonly focusProgress: number;
  readonly endProgress: number;
  readonly staticPose: CameraPose;
}

export interface CameraWaypoint {
  readonly progress: number;
  readonly roomId: RoomId;
  readonly baySlug: string | null;
  readonly position: Vec3Tuple;
  readonly lookAt: Vec3Tuple;
}

export interface PavilionWorldBounds {
  readonly waterLevel: number;
  readonly floorY: number;
  readonly wallHeight: number;
  readonly wallCenterY: number;
  readonly northWallZ: number;
  readonly westWallX: number;
  readonly basinMinZ: number;
  readonly basinMaxZ: number;
  readonly basinDepth: number;
  readonly basinCenterZ: number;
  readonly minX: number;
  readonly maxX: number;
  readonly canalWidth: number;
  readonly canalCenterX: number;
  readonly tiledNorthWallWidth: number;
  readonly tiledNorthWallCenterX: number;
  readonly craftStartX: number;
  readonly craftTransitionStartX: number;
  readonly craftTransitionEndX: number;
  readonly craftEndX: number;
  readonly duskStartX: number;
  readonly duskEndWallX: number;
  readonly totalScrollVh: number;
  readonly maxScrollVh: number;
}

export interface PavilionLayout {
  readonly bays: readonly ProjectBayLayout[];
  readonly featuredBay: ProjectBayLayout | null;
  readonly modularBays: readonly ProjectBayLayout[];
  readonly rooms: Readonly<Record<RoomId, RoomLayoutDescriptor>>;
  readonly roomOrder: readonly RoomId[];
  readonly waypoints: readonly CameraWaypoint[];
  readonly world: PavilionWorldBounds;
}

export interface ScrollAtmosphereState {
  readonly activeRoomId: RoomId;
  readonly activeBaySlug: string | null;
  readonly ceramicToStoneFactor: number;
  readonly duskFactor: number;
  readonly sunElevationDeg: number;
}

const WATER_LEVEL = 0.0;
const FLOOR_Y = -0.34;
const WALL_HEIGHT = 4.0;
const WALL_CENTER_Y = 1.66;
const NORTH_WALL_Z = -1.65;
const WEST_WALL_X = -2.15;
const BASIN_MIN_Z = -1.65;
const BASIN_MAX_Z = 3.95;

const THRESHOLD_POSE: CameraPose = {
  position: [1.52, 1.24, 3.25],
  lookAt: [-0.24, 0.28, -0.35],
};

const GALLERY_START_X = 4.6;
const FEATURED_BAY_WIDTH = 3.9;
const FEATURED_BAY_HEIGHT = 2.65;
const FEATURED_GAP_AFTER = 1.95;

const MODULAR_BAY_WIDTH = 2.55;
const MODULAR_BAY_HEIGHT = 2.05;
const MODULAR_GAP_AFTER = 1.65;

const CRAFT_SPAN = 5.4;
const DUSK_SPAN = 4.8;

const ROOM_I_SCROLL_VH = 110;
const ROOM_III_SCROLL_VH = 110;
const ROOM_IV_SCROLL_VH = 110;

function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function sortProjectDescriptors(
  descriptors: readonly ProjectGalleryDescriptor[],
): ProjectGalleryDescriptor[] {
  return [...descriptors].sort((a, b) => {
    if (a.featured !== b.featured) {
      return a.featured ? -1 : 1;
    }
    if (a.order !== b.order) {
      return a.order - b.order;
    }
    return a.slug.localeCompare(b.slug);
  });
}

/**
 * Motor parametrico del pabellon de 4 estancias.
 * Calcula sin coordenadas quemadas la geometria del canal, pabellon principal (featured),
 * vanos modulares contiguos (Bonco + N futuros proyectos), cotas de Estancias III/IV y waypoints de camara.
 */
export function computePavilionLayout(
  descriptors: readonly ProjectGalleryDescriptor[],
): PavilionLayout {
  const ordered = sortProjectDescriptors(descriptors);

  interface RawBayGeometry {
    descriptor: ProjectGalleryDescriptor;
    index: number;
    minX: number;
    maxX: number;
    centerX: number;
    width: number;
    height: number;
    wallZ: number;
    panelZ: number;
    plinthWidth: number;
    plinthDepth: number;
    scrollVh: number;
    pose: CameraPose;
    dollyPose: CameraPose;
  }

  const rawBays: RawBayGeometry[] = [];
  let cursorX = GALLERY_START_X;

  ordered.forEach((descriptor, index) => {
    const isFeatured = descriptor.featured;
    const width = isFeatured ? FEATURED_BAY_WIDTH : MODULAR_BAY_WIDTH;
    const height = isFeatured ? FEATURED_BAY_HEIGHT : MODULAR_BAY_HEIGHT;
    const gapAfter = isFeatured ? FEATURED_GAP_AFTER : MODULAR_GAP_AFTER;

    const minX = cursorX;
    const centerX = minX + width * 0.5;
    const maxX = minX + width;

    const pose: CameraPose = isFeatured
      ? {
          position: [centerX - 0.55, 1.38, 4.18],
          lookAt: [centerX - 0.62, 1.06, -1.22],
        }
      : {
          position: [centerX - 0.42, 1.32, 3.62],
          lookAt: [centerX - 0.45, 1.06, -1.32],
        };

    const dollyPose: CameraPose = isFeatured
      ? {
          position: [centerX, 1.24, 1.15],
          lookAt: [centerX, 1.12, -1.44],
        }
      : {
          position: [centerX, 1.22, 0.85],
          lookAt: [centerX, 1.1, -1.48],
        };

    rawBays.push({
      descriptor,
      index,
      minX,
      maxX,
      centerX,
      width,
      height,
      wallZ: NORTH_WALL_Z,
      panelZ: isFeatured ? NORTH_WALL_Z + 0.2 : NORTH_WALL_Z + 0.14,
      plinthWidth: isFeatured ? width + 0.65 : width + 0.24,
      plinthDepth: isFeatured ? 1.05 : 0.65,
      scrollVh: isFeatured ? 95 : 75,
      pose,
      dollyPose,
    });

    cursorX = maxX + gapAfter;
  });

  const lastBay = rawBays[rawBays.length - 1];
  const galleryEndX = lastBay ? lastBay.maxX + 1.45 : GALLERY_START_X + 3.0;

  // Estancia III (Caliza / Oficio) y Estancia IV (Patinillo) se desplazan dinamicamente al este del ultimo vano
  const craftStartX = galleryEndX;
  const craftTransitionStartX = craftStartX + 0.45;
  const craftTransitionEndX = craftStartX + 3.65;
  const craftEndX = craftStartX + CRAFT_SPAN;

  const duskStartX = craftEndX;
  const duskEndWallX = duskStartX + DUSK_SPAN;
  const duskFocusX = duskStartX + 1.55;

  const room2ScrollVh = rawBays.reduce((sum, bay) => sum + bay.scrollVh, 0);
  const totalScrollVh =
    ROOM_I_SCROLL_VH + room2ScrollVh + ROOM_III_SCROLL_VH + ROOM_IV_SCROLL_VH;
  // ScrollTrigger maps progress 0..1 across scrollable height = total - viewport(100vh)
  const maxScrollVh = Math.max(totalScrollVh - 100, 100);

  const room1StartVh = 0;
  const room2StartVh = ROOM_I_SCROLL_VH;
  const room3StartVh = room2StartVh + room2ScrollVh;
  const room4StartVh = room3StartVh + ROOM_III_SCROLL_VH;

  // Calculamos focos exactos en progreso normalizado [0, 1] sincronizados con la altura HTML
  const room1FocusVh = 0;
  let runningBayVh = room2StartVh;
  const bays: ProjectBayLayout[] = rawBays.map((raw) => {
    const startVh = runningBayVh;
    const focusVh = startVh + raw.scrollVh * 0.42;
    const endVh = startVh + raw.scrollVh;
    runningBayVh = endVh;

    return {
      slug: raw.descriptor.slug,
      title: raw.descriptor.title,
      featured: raw.descriptor.featured,
      order: raw.descriptor.order,
      index: raw.index,
      minX: raw.minX,
      maxX: raw.maxX,
      centerX: raw.centerX,
      width: raw.width,
      height: raw.height,
      wallZ: raw.wallZ,
      panelZ: raw.panelZ,
      plinthWidth: raw.plinthWidth,
      plinthDepth: raw.plinthDepth,
      startProgress: clamp01(startVh / maxScrollVh),
      focusProgress: clamp01(focusVh / maxScrollVh),
      endProgress: clamp01(endVh / maxScrollVh),
      scrollVh: raw.scrollVh,
      focusScrollVh: focusVh,
      pose: raw.pose,
      dollyPose: raw.dollyPose,
    };
  });

  const room3FocusVh = room3StartVh + ROOM_III_SCROLL_VH * 0.45;
  const room4FocusVh = maxScrollVh;

  const craftStaticPose: CameraPose = {
    position: [craftStartX + 2.05, 1.34, 3.12],
    lookAt: [craftStartX + 1.45, 1.02, -1.35],
  };

  const duskStaticPose: CameraPose = {
    position: [duskFocusX - 0.32, 1.18, 2.55],
    lookAt: [duskEndWallX - 0.35, 0.78, -0.62],
  };

  const firstBay = bays[0] ?? null;

  const rooms: Readonly<Record<RoomId, RoomLayoutDescriptor>> = {
    I: {
      id: 'I',
      indexLabel: '01',
      scrollWeightVh: ROOM_I_SCROLL_VH,
      startScrollVh: room1StartVh,
      focusScrollVh: room1FocusVh,
      startProgress: 0,
      focusProgress: 0,
      endProgress: clamp01(room2StartVh / maxScrollVh),
      staticPose: THRESHOLD_POSE,
    },
    II: {
      id: 'II',
      indexLabel: '02',
      scrollWeightVh: room2ScrollVh,
      startScrollVh: room2StartVh,
      focusScrollVh: firstBay ? firstBay.focusScrollVh : room2StartVh + 40,
      startProgress: clamp01(room2StartVh / maxScrollVh),
      focusProgress: firstBay ? firstBay.focusProgress : clamp01((room2StartVh + 40) / maxScrollVh),
      endProgress: clamp01(room3StartVh / maxScrollVh),
      staticPose: firstBay ? firstBay.pose : THRESHOLD_POSE,
    },
    III: {
      id: 'III',
      indexLabel: '03',
      scrollWeightVh: ROOM_III_SCROLL_VH,
      startScrollVh: room3StartVh,
      focusScrollVh: room3FocusVh,
      startProgress: clamp01(room3StartVh / maxScrollVh),
      focusProgress: clamp01(room3FocusVh / maxScrollVh),
      endProgress: clamp01(room4StartVh / maxScrollVh),
      staticPose: craftStaticPose,
    },
    IV: {
      id: 'IV',
      indexLabel: '04',
      scrollWeightVh: ROOM_IV_SCROLL_VH,
      startScrollVh: room4StartVh,
      focusScrollVh: room4FocusVh,
      startProgress: clamp01(room4StartVh / maxScrollVh),
      focusProgress: 1,
      endProgress: 1,
      staticPose: duskStaticPose,
    },
  };

  // Construimos secuencia monotona de waypoints sin quiebres entre estancias y vanos
  const thresholdExitProgress = Math.min(
    rooms.I.endProgress * 0.72,
    (firstBay?.focusProgress ?? rooms.II.startProgress) * 0.5,
  );

  const waypoints: CameraWaypoint[] = [
    {
      progress: 0,
      roomId: 'I',
      baySlug: null,
      position: THRESHOLD_POSE.position,
      lookAt: THRESHOLD_POSE.lookAt,
    },
    {
      progress: thresholdExitProgress,
      roomId: 'I',
      baySlug: null,
      position: [2.85, 1.32, 3.05],
      lookAt: [3.2, 0.96, -0.75],
    },
    ...bays.map(
      (bay): CameraWaypoint => ({
        progress: bay.focusProgress,
        roomId: 'II',
        baySlug: bay.slug,
        position: bay.pose.position,
        lookAt: bay.pose.lookAt,
      }),
    ),
    {
      progress: rooms.III.focusProgress,
      roomId: 'III',
      baySlug: null,
      position: craftStaticPose.position,
      lookAt: craftStaticPose.lookAt,
    },
    {
      progress: 1,
      roomId: 'IV',
      baySlug: null,
      position: duskStaticPose.position,
      lookAt: duskStaticPose.lookAt,
    },
  ];

  // Garantizamos estricta monotonia creciente en progress para todos los waypoints
  for (let i = 1; i < waypoints.length; i += 1) {
    const prev = waypoints[i - 1];
    const curr = waypoints[i];
    if (prev && curr && curr.progress <= prev.progress) {
      waypoints[i] = {
        ...curr,
        progress: Math.min(1, prev.progress + 0.001),
      };
    }
  }

  const basinDepth = BASIN_MAX_Z - BASIN_MIN_Z;
  const basinCenterZ = (BASIN_MIN_Z + BASIN_MAX_Z) * 0.5;
  const canalWidth = duskEndWallX - WEST_WALL_X;
  const canalCenterX = (WEST_WALL_X + duskEndWallX) * 0.5;

  // El muro norte ceramico cubre desde la esquina oeste hasta el inicio de la camara de caliza
  const tiledNorthWallWidth = craftStartX - WEST_WALL_X;
  const tiledNorthWallCenterX = (WEST_WALL_X + craftStartX) * 0.5;

  const featuredBay = bays.find((bay) => bay.featured) ?? null;
  const modularBays = bays.filter((bay) => !bay.featured);

  return {
    bays,
    featuredBay,
    modularBays,
    rooms,
    roomOrder: ['I', 'II', 'III', 'IV'],
    waypoints,
    world: {
      waterLevel: WATER_LEVEL,
      floorY: FLOOR_Y,
      wallHeight: WALL_HEIGHT,
      wallCenterY: WALL_CENTER_Y,
      northWallZ: NORTH_WALL_Z,
      westWallX: WEST_WALL_X,
      basinMinZ: BASIN_MIN_Z,
      basinMaxZ: BASIN_MAX_Z,
      basinDepth,
      basinCenterZ,
      minX: WEST_WALL_X,
      maxX: duskEndWallX,
      canalWidth,
      canalCenterX,
      tiledNorthWallWidth,
      tiledNorthWallCenterX,
      craftStartX,
      craftTransitionStartX,
      craftTransitionEndX,
      craftEndX,
      duskStartX,
      duskEndWallX,
      totalScrollVh,
      maxScrollVh,
    },
  };
}

/**
 * Evalua la estancia activa, vano enfocado, factor de transicion a caliza y atenuacion solar al ocaso
 * a partir del progreso de scroll normalizado [0, 1].
 */
export function resolveScrollStateFromProgress(
  layout: PavilionLayout,
  rawProgress: number,
  baseSunElevationDeg: number,
): ScrollAtmosphereState {
  const progress = clamp01(rawProgress);
  const { rooms, bays } = layout;

  let activeRoomId: RoomId = 'I';
  if (progress >= rooms.IV.startProgress) {
    activeRoomId = 'IV';
  } else if (progress >= rooms.III.startProgress) {
    activeRoomId = 'III';
  } else if (progress >= rooms.II.startProgress) {
    activeRoomId = 'II';
  }

  let activeBaySlug: string | null = null;
  if (activeRoomId === 'II' && bays.length > 0) {
    let bestDist = Number.POSITIVE_INFINITY;
    for (const bay of bays) {
      const dist = Math.abs(progress - bay.focusProgress);
      if (dist < bestDist) {
        bestDist = dist;
        activeBaySlug = bay.slug;
      }
    }
  }

  // En Estancia III el muro pasa de esmalte vitreo humedo a caliza mate
  const ceramicToStoneFactor = smoothstep(
    rooms.III.startProgress - 0.04,
    rooms.III.focusProgress + 0.03,
    progress,
  );

  // Descenso progresivo del angulo solar hasta 9 grados en Estancia IV + luminaria sumergida
  const duskFactor = smoothstep(
    rooms.III.endProgress - 0.05,
    1.0,
    progress,
  );
  const sunElevationDeg = baseSunElevationDeg + (9.0 - baseSunElevationDeg) * duskFactor;

  return {
    activeRoomId,
    activeBaySlug,
    ceramicToStoneFactor,
    duskFactor,
    sunElevationDeg,
  };
}
