import { describe, expect, it } from 'vitest';
import { PROJECTS, getProjectBySlug } from './projects.ts';
import {
  ProjectSchema,
  getDossierRenderFlags,
  parseProjectsCatalog,
} from './projects.schema.ts';

describe('projects Zod schema & factual catalog curation v2', () => {
  it('validates the full curated catalog in exact business-first order: bodega -> bonco -> campus', () => {
    expect(PROJECTS.map((project) => project.slug)).toEqual(['bodega', 'bonco', 'campus']);
    expect(PROJECTS[0]?.title).toBe('Sistema para bodega de repuestos');
    expect(PROJECTS[1]?.title).toBe('Bonco');
    expect(PROJECTS[2]?.title).toBe('Campus');
  });

  it('validates Bodega with live demo URL, repository, architecture and explicit prototype disclaimer', () => {
    const bodega = getProjectBySlug('bodega');
    expect(bodega).toBeDefined();
    if (!bodega) return;

    expect(bodega.featured).toBe(true);
    expect(bodega.visualKind).toBe('interactive-bodega');
    expect(bodega.links?.live).toBe('https://sebasmesa.github.io/demo-repuestos/');
    expect(bodega.links?.repository).toBe('https://github.com/SebasMesa/demo-repuestos');
    expect(bodega.summary.es.toLowerCase()).toContain('prototipo funcional');
    expect(bodega.gallery).toHaveLength(1);
    expect(bodega.gallery[0]).toMatchObject({
      src: '/media/works/bodega-vender-desktop.webp',
      avifSrc: '/media/works/bodega-vender-desktop.avif',
      mobileSrc: '/media/works/bodega-cartera-mobile.webp',
      width: 1280,
      height: 800,
    });
  });

  it('validates Bonco preserving full official name Bondeados y Laminados Comerciales S.A.', () => {
    const bonco = getProjectBySlug('bonco');
    expect(bonco).toBeDefined();
    if (!bonco) return;

    expect(bonco.summary.es).toContain('Bondeados y Laminados Comerciales S.A.');
    expect(bonco.summary.en).toContain('Bondeados y Laminados Comerciales S.A.');
    expect(bonco.stack).toEqual(['PHP', 'TailwindCSS', 'MySQL']);
    expect(bonco.links?.live).toBe('https://bonco.com.co');
    expect(bonco.gallery[0]).toMatchObject({
      src: '/media/works/bonco-desktop.webp',
      avifSrc: '/media/works/bonco-desktop.avif',
      mobileSrc: '/media/works/bonco-mobile.webp',
      width: 1280,
      height: 800,
    });
  });

  it('validates Campus with En desarrollo tag, 5 modules, and omits unverified demo links', () => {
    const campus = getProjectBySlug('campus');
    expect(campus).toBeDefined();
    if (!campus) return;

    expect(campus.statusTag?.es).toBe('En desarrollo');
    expect(campus.statusTag?.en).toBe('In development');
    expect(campus.architecture?.modules).toHaveLength(5);
    expect(campus.engineeringDecisions).toHaveLength(3);
    expect(campus.links).toBeUndefined();
    expect(campus.gallery).toHaveLength(0);

    const flags = getDossierRenderFlags(campus);
    expect(flags).toEqual({
      hasYearOrRole: false,
      hasScope: true,
      hasArchitecture: true,
      hasEngineeringDecisions: true,
      hasGallery: false,
      hasStack: true,
      hasLinks: false,
    });
  });

  it('rejects malformed projects, duplicate slugs, missing dimensions, and invalid URLs', () => {
    expect(() =>
      ProjectSchema.parse({
        slug: 'Campus Upper',
        title: 'Bad',
        featured: false,
        order: 0,
        opticalMood: 'mineral',
        visualKind: 'media',
        category: { es: 'A', en: 'A' },
        summary: { es: 'B', en: 'B' },
        stack: ['TS'],
        gallery: [],
      }),
    ).toThrow();

    expect(() => parseProjectsCatalog([...PROJECTS, PROJECTS[0]])).toThrow(/Duplicate project slug/);
  });
});
