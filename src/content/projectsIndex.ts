export interface ProjectGalleryDescriptor {
  readonly slug: string;
  readonly title: string;
  readonly featured: boolean;
  readonly order: number;
}

/**
 * Curaduria inicial cerrada de Fase 2 (sin datos biograficos o tecnicos inventados).
 * El esquema Zod completo y la carga de fichas expandidas (<ProjectDossier />) entran en Fase 3.
 * Para anadir futuras obras basta sumar un descriptor ordenado sin modificar escenas ni layouts.
 */
export const INITIAL_PROJECTS: readonly ProjectGalleryDescriptor[] = [
  {
    slug: 'campus',
    title: 'Campus',
    featured: true,
    order: 0,
  },
  {
    slug: 'bonco',
    title: 'Bonco S.A.S',
    featured: false,
    order: 1,
  },
];
