import { describe, expect, it } from 'vitest';
import { INITIAL_PROJECTS, type ProjectGalleryDescriptor } from '../content/projectsIndex.ts';
import { computePavilionLayout, resolveScrollStateFromProgress } from './galleryLayout.ts';

function buildFixture(count: number): ProjectGalleryDescriptor[] {
  const items: ProjectGalleryDescriptor[] = [...INITIAL_PROJECTS];
  for (let i = 2; i < count; i += 1) {
    items.push({
      slug: `obra-${String(i + 1)}`,
      title: `Obra ${String(i + 1)}`,
      featured: false,
      order: i,
    });
  }
  return items;
}

describe('galleryLayout — motor parametrico extensible', () => {
  it('genera vanos disjuntos, longitud de canal proporcional y waypoints monotonos para 2, 3 y 5 proyectos', () => {
    const layout2 = computePavilionLayout(buildFixture(2));
    const layout3 = computePavilionLayout(buildFixture(3));
    const layout5 = computePavilionLayout(buildFixture(5));

    expect(layout2.bays).toHaveLength(2);
    expect(layout3.bays).toHaveLength(3);
    expect(layout5.bays).toHaveLength(5);

    // El canal crece estrictamente con mas proyectos
    expect(layout3.world.canalWidth).toBeGreaterThan(layout2.world.canalWidth);
    expect(layout5.world.canalWidth).toBeGreaterThan(layout3.world.canalWidth);

    // Estancias III y IV se desplazan limpiamente al este del ultimo vano sin colisionar
    for (const layout of [layout2, layout3, layout5]) {
      const lastBay = layout.bays[layout.bays.length - 1];
      expect(lastBay).toBeDefined();
      if (!lastBay) continue;

      expect(layout.world.craftStartX).toBeGreaterThan(lastBay.maxX);
      expect(layout.world.duskStartX).toBeGreaterThan(layout.world.craftStartX);
      expect(layout.world.duskEndWallX).toBeGreaterThan(layout.world.duskStartX);

      // Sin colisiones horizontales entre vanos consecutivos
      for (let i = 1; i < layout.bays.length; i += 1) {
        const prev = layout.bays[i - 1];
        const curr = layout.bays[i];
        expect(prev).toBeDefined();
        expect(curr).toBeDefined();
        if (prev && curr) {
          expect(curr.minX - prev.maxX).toBeGreaterThanOrEqual(1.6);
          expect(curr.pose.position[0]).toBeGreaterThan(prev.pose.position[0]);
          expect(curr.dollyPose.position[2]).toBeLessThan(curr.pose.position[2]);
          expect(curr.focusProgress).toBeGreaterThan(prev.focusProgress);
        }
      }

      // Todos los waypoints mantienen progreso estrictamente creciente en [0, 1]
      expect(layout.waypoints[0]?.progress).toBe(0);
      expect(layout.waypoints[layout.waypoints.length - 1]?.progress).toBe(1);
      for (let i = 1; i < layout.waypoints.length; i += 1) {
        const prevWp = layout.waypoints[i - 1];
        const currWp = layout.waypoints[i];
        expect(prevWp && currWp && currWp.progress > prevWp.progress).toBe(true);
      }
    }
  });

  it('asigna el Pabellon Principal Monumental al proyecto con featured: true sin depender del orden de entrada', () => {
    const unorderedInput: ProjectGalleryDescriptor[] = [
      { slug: 'tercera', title: 'Obra Tercera', featured: false, order: 4 },
      { slug: 'bonco', title: 'Bonco S.A.S', featured: false, order: 1 },
      { slug: 'campus', title: 'Campus', featured: true, order: 2 },
    ];

    const layout = computePavilionLayout(unorderedInput);
    const first = layout.bays[0];
    const second = layout.bays[1];
    const third = layout.bays[2];

    expect(layout.featuredBay?.slug).toBe('campus');
    expect(first?.slug).toBe('campus');
    expect(first?.featured).toBe(true);
    expect(second?.slug).toBe('bonco');
    expect(third?.slug).toBe('tercera');
    expect(first && second ? first.width > second.width : false).toBe(true);
    expect(first && second ? first.plinthDepth > second.plinthDepth : false).toBe(true);
  });

  it('resuelve correctamente las estancias y descenso solar 24 -> 9 grados a lo largo del recorrido', () => {
    const layout = computePavilionLayout(INITIAL_PROJECTS);
    const startState = resolveScrollStateFromProgress(layout, 0, 24);
    const boncoFocus = layout.bays.find((b) => b.slug === 'bonco')?.focusProgress ?? 0.45;
    const midGalleryState = resolveScrollStateFromProgress(layout, boncoFocus, 24);
    const craftState = resolveScrollStateFromProgress(layout, layout.rooms.III.focusProgress, 24);
    const duskState = resolveScrollStateFromProgress(layout, 1, 24);

    expect(startState.activeRoomId).toBe('I');
    expect(startState.sunElevationDeg).toBeCloseTo(24, 1);
    expect(startState.duskFactor).toBe(0);

    expect(midGalleryState.activeRoomId).toBe('II');
    expect(midGalleryState.activeBaySlug).toBe('bonco');

    expect(craftState.activeRoomId).toBe('III');
    expect(craftState.ceramicToStoneFactor).toBeGreaterThan(0.7);

    expect(duskState.activeRoomId).toBe('IV');
    expect(duskState.duskFactor).toBeCloseTo(1, 3);
    expect(duskState.sunElevationDeg).toBeCloseTo(9, 1);
  });
});
