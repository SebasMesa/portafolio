import { describe, expect, it } from 'vitest';
import { PROJECTS, getProjectBySlug } from './projects.ts';
import { getDossierRenderFlags } from './projects.helpers.ts';
import { ProjectSchema, parseProjectsCatalog } from './projects.schema.ts';

describe('projects Zod schema & factual catalog curation', () => {
  it('orders the catalog with the try-it-yourself demo first', () => {
    expect(PROJECTS.map((project) => project.slug)).toEqual(['bodega', 'bonco', 'campus']);
    expect(PROJECTS[0]?.links?.live).toBe('https://sebasmesa.github.io/demo-repuestos/');
    expect(PROJECTS[0]?.status?.es).toBe('Demo con datos inventados');
  });

  it('gives every project a plain one-line description in both languages', () => {
    for (const project of PROJECTS) {
      expect(project.line.es.length).toBeGreaterThan(40);
      expect(project.line.en.length).toBeGreaterThan(40);
    }
  });

  it('validates Campus with complete modular architecture and omits empty gallery/links/year/role', () => {
    const campus = getProjectBySlug('campus');
    expect(campus).toBeDefined();
    if (!campus) return;

    expect(campus.featured).toBe(false);
    expect(campus.opticalMood).toBe('campus');
    expect(campus.visualKind).toBe('interactive-campus');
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
  });

  it('validates Bonco S.A.S with minimal profile + explicit WebP dimensions and omits unverified sections', () => {
    const bonco = getProjectBySlug('bonco');
    expect(bonco).toBeDefined();
    if (!bonco) return;

    expect(bonco.featured).toBe(false);
    expect(bonco.opticalMood).toBe('bonco');
    expect(bonco.visualKind).toBe('media');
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

    expect(() =>
      ProjectSchema.parse({
        slug: 'bad-gallery',
        title: 'Bad Gallery',
        featured: false,
        order: 0,
        opticalMood: 'mineral',
        visualKind: 'media',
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
        opticalMood: 'mineral',
        visualKind: 'media',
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
