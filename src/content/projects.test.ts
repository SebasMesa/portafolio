import { describe, expect, it } from 'vitest';
import { BAY_MEDIA_CATALOG } from '../scene/bayMediaCatalog.ts';
import { PROJECTS, getProjectBySlug } from './projects.ts';
import { INITIAL_PROJECTS } from './projectsIndex.ts';
import {
  ProjectSchema,
  getDossierRenderFlags,
  parseProjectsCatalog,
} from './projects.schema.ts';

describe('projects Zod schema & factual catalog curation', () => {
  it('validates the full curated catalog (Campus & Bonco S.A.S) in exact order', () => {
    expect(PROJECTS.map((project) => project.slug)).toEqual(['campus', 'bonco']);
    expect(PROJECTS.map((project) => project.slug)).toEqual(
      INITIAL_PROJECTS.map((project) => project.slug),
    );
    expect(PROJECTS[0]?.title).toBe('Campus');
    expect(PROJECTS[1]?.title).toBe('Bonco S.A.S');
  });

  it('validates Campus with complete modular architecture and omits empty gallery/links/year/role', () => {
    const campus = getProjectBySlug('campus');
    expect(campus).toBeDefined();
    if (!campus) return;

    expect(campus.featured).toBe(true);
    expect(campus.architecture?.modules).toHaveLength(5);
    expect(campus.engineeringDecisions).toHaveLength(3);
    expect(campus.stack).toHaveLength(8);
    expect(campus.gallery).toHaveLength(0);
    expect(campus.links).toBeUndefined();
    expect(campus.year).toBeUndefined();
    expect(campus.role).toBeUndefined();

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

    const campusPlaque = BAY_MEDIA_CATALOG['campus']?.plaque;
    expect(campusPlaque?.kicker.es).toContain('ESTANCIA II');
    expect(campusPlaque?.kicker.en).toContain('ROOM II');
    expect(campusPlaque?.noteLine.es).toContain('#obra/campus');
    expect(campusPlaque?.noteLine.en).toContain('#obra/campus');
  });

  it('validates Bonco S.A.S with minimal profile + explicit WebP dimensions and omits unverified architecture sections', () => {
    const bonco = getProjectBySlug('bonco');
    expect(bonco).toBeDefined();
    if (!bonco) return;

    expect(bonco.featured).toBe(false);
    expect(bonco.stack).toEqual(['PHP', 'TailwindCSS', 'MySQL']);
    expect(bonco.links?.live).toBe('https://bonco.com.co');
    expect(bonco.links?.repository).toBeUndefined();
    expect(bonco.gallery).toHaveLength(1);
    expect(bonco.gallery[0]).toMatchObject({
      src: '/media/works/bonco-hero.webp',
      width: 1560,
      height: 638,
    });
    expect(bonco.architecture).toBeUndefined();
    expect(bonco.engineeringDecisions).toBeUndefined();
    expect(bonco.year).toBeUndefined();
    expect(bonco.role).toBeUndefined();

    const flags = getDossierRenderFlags(bonco);
    expect(flags).toEqual({
      hasYearOrRole: false,
      hasScope: false,
      hasArchitecture: false,
      hasEngineeringDecisions: false,
      hasGallery: true,
      hasStack: true,
      hasLinks: true,
    });

    const boncoMedia = BAY_MEDIA_CATALOG['bonco'];
    expect(boncoMedia).toBeDefined();
    expect(boncoMedia?.imageSrc).toBe(bonco.gallery[0]?.src);
    expect(boncoMedia?.imageWidth).toBe(bonco.gallery[0]?.width);
    expect(boncoMedia?.imageHeight).toBe(bonco.gallery[0]?.height);
  });

  it('rejects malformed projects, duplicate slugs, missing dimensions, and invalid URLs', () => {
    expect(() =>
      ProjectSchema.parse({
        slug: 'Campus Upper',
        title: 'Bad',
        featured: false,
        order: 0,
        category: { es: 'A', en: 'A' },
        summary: { es: 'B', en: 'B' },
        stack: ['TS'],
        gallery: [],
      }),
    ).toThrow();

    expect(() =>
      ProjectSchema.parse({
        slug: 'bad-gallery',
        title: 'Bad Gallery',
        featured: false,
        order: 0,
        category: { es: 'A', en: 'A' },
        summary: { es: 'B', en: 'B' },
        stack: ['TS'],
        gallery: [
          {
            src: '/media/works/test.webp',
            alt: { es: 'Foto', en: 'Photo' },
            width: 0,
            height: 600,
          },
        ],
      }),
    ).toThrow();

    expect(() =>
      ProjectSchema.parse({
        slug: 'bad-link',
        title: 'Bad Link',
        featured: false,
        order: 0,
        category: { es: 'A', en: 'A' },
        summary: { es: 'B', en: 'B' },
        stack: ['PHP'],
        gallery: [],
        links: { live: 'not-a-url' },
      }),
    ).toThrow();

    expect(() => parseProjectsCatalog([...PROJECTS, PROJECTS[0]])).toThrow(/Duplicate project slug/);
  });
});
