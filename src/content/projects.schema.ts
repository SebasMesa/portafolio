import { z } from 'zod';

export const LocalizedTextSchema = z
  .object({
    es: z.string().min(1),
    en: z.string().min(1),
  })
  .strict();

export const ProjectArchitectureModuleSchema = z
  .object({
    path: z.string().min(1),
    responsibility: LocalizedTextSchema,
  })
  .strict();

export const ProjectArchitectureSchema = z
  .object({
    overview: LocalizedTextSchema,
    modules: z.array(ProjectArchitectureModuleSchema).min(1),
  })
  .strict();

export const ProjectEngineeringDecisionSchema = z
  .object({
    title: LocalizedTextSchema,
    detail: LocalizedTextSchema,
  })
  .strict();

export const ProjectGalleryItemSchema = z
  .object({
    src: z.string().min(1),
    alt: LocalizedTextSchema,
    caption: LocalizedTextSchema.optional(),
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  })
  .strict();

export const ProjectLinksSchema = z
  .object({
    live: z.url().optional(),
    repository: z.url().optional(),
  })
  .strict()
  .refine(
    (links) => links.live !== undefined || links.repository !== undefined,
    { message: 'Project links object must define at least live or repository URL.' },
  );

export const ProjectOpticalMoodSchema = z.enum(['mineral', 'campus', 'bonco', 'bodega', 'dusk']);
export const ProjectVisualKindSchema = z.enum(['interactive-campus', 'interactive-bodega', 'media']);

/** Imagen de vista previa que aparece en la lista de proyectos. */
export const ProjectPreviewSchema = z
  .object({
    src: z.string().min(1),
    mobileSrc: z.string().min(1).optional(),
    alt: LocalizedTextSchema,
    width: z.number().int().positive(),
    height: z.number().int().positive(),
  })
  .strict();

export const ProjectSchema = z
  .object({
    slug: z
      .string()
      .min(1)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(1),
    featured: z.boolean(),
    order: z.number().int().min(0),
    opticalMood: ProjectOpticalMoodSchema,
    visualKind: ProjectVisualKindSchema,
    year: z.string().min(1).optional(),
    role: LocalizedTextSchema.optional(),
    category: LocalizedTextSchema,
    status: LocalizedTextSchema.optional(),
    line: LocalizedTextSchema,
    preview: ProjectPreviewSchema.optional(),
    summary: LocalizedTextSchema,
    scope: LocalizedTextSchema.optional(),
    architecture: ProjectArchitectureSchema.optional(),
    engineeringDecisions: z.array(ProjectEngineeringDecisionSchema).min(1).optional(),
    stack: z.array(z.string().min(1)).min(1),
    gallery: z.array(ProjectGalleryItemSchema),
    links: ProjectLinksSchema.optional(),
  })
  .strict();

export type LocalizedText = z.output<typeof LocalizedTextSchema>;
export type ProjectArchitectureModule = z.output<typeof ProjectArchitectureModuleSchema>;
export type ProjectArchitecture = z.output<typeof ProjectArchitectureSchema>;
export type ProjectEngineeringDecision = z.output<typeof ProjectEngineeringDecisionSchema>;
export type ProjectGalleryItem = z.output<typeof ProjectGalleryItemSchema>;
export type ProjectLinks = z.output<typeof ProjectLinksSchema>;
export type ProjectPreview = z.output<typeof ProjectPreviewSchema>;
export type ProjectRecord = z.output<typeof ProjectSchema>;

export interface DossierRenderFlags {
  readonly hasYearOrRole: boolean;
  readonly hasScope: boolean;
  readonly hasArchitecture: boolean;
  readonly hasEngineeringDecisions: boolean;
  readonly hasGallery: boolean;
  readonly hasStack: boolean;
  readonly hasLinks: boolean;
}

export function getDossierRenderFlags(project: ProjectRecord): DossierRenderFlags {
  return {
    hasYearOrRole: project.year !== undefined || project.role !== undefined,
    hasScope: project.scope !== undefined,
    hasArchitecture: project.architecture !== undefined && project.architecture.modules.length > 0,
    hasEngineeringDecisions:
      project.engineeringDecisions !== undefined && project.engineeringDecisions.length > 0,
    hasGallery: project.gallery.length > 0,
    hasStack: project.stack.length > 0,
    hasLinks:
      project.links !== undefined &&
      (project.links.live !== undefined || project.links.repository !== undefined),
  };
}

export function parseProjectsCatalog(rawProjects: readonly unknown[]): readonly ProjectRecord[] {
  const parsed = rawProjects.map((entry) => ProjectSchema.parse(entry));
  const seenSlugs = new Set<string>();
  for (const item of parsed) {
    if (seenSlugs.has(item.slug)) {
      throw new Error(`Duplicate project slug in catalog: ${item.slug}`);
    }
    seenSlugs.add(item.slug);
  }
  return [...parsed].sort((a, b) => a.order - b.order);
}
