import type { ProjectRecord } from './projects.schema.ts';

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
