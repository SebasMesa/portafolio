import { z } from 'zod';
import { LocalizedTextSchema } from '../content/projects.schema.ts';

export const SectionPolaritySchema = z.enum(['paper', 'obsidian', 'stone']);
export const SectionMoodSchema = z.enum([
  'mineral',
  'bodega',
  'campus',
  'bonco',
  'stone',
  'process',
  'education',
  'dusk',
]);
export const SectionNavPlacementSchema = z.enum(['primary', 'index']);

export const MAX_PRIMARY_NAV_ITEMS = 3;

export const SectionMetaSchema = z
  .object({
    id: z
      .string()
      .min(1)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    index: z.string().min(2),
    polarity: SectionPolaritySchema,
    mood: SectionMoodSchema,
    nav: SectionNavPlacementSchema,
    enabled: z.boolean(),
    navLabel: LocalizedTextSchema,
  })
  .strict();

export type SectionMeta = z.output<typeof SectionMetaSchema>;

export function parseSectionsMeta(rawSections: readonly unknown[]): readonly SectionMeta[] {
  const parsed = rawSections.map((entry) => SectionMetaSchema.parse(entry));
  const seenIds = new Set<string>();
  const seenIndices = new Set<string>();
  let primaryCount = 0;

  for (const section of parsed) {
    if (seenIds.has(section.id)) {
      throw new Error(`Duplicate section id in registry: ${section.id}`);
    }
    if (seenIndices.has(section.index)) {
      throw new Error(`Duplicate section index in registry: ${section.index}`);
    }
    seenIds.add(section.id);
    seenIndices.add(section.index);

    if (section.enabled && section.nav === 'primary') {
      primaryCount += 1;
    }
  }

  if (primaryCount > MAX_PRIMARY_NAV_ITEMS) {
    throw new Error(
      `Navigation budget exceeded: ${String(primaryCount)} primary nav sections (max ${String(MAX_PRIMARY_NAV_ITEMS)}).`,
    );
  }

  return parsed;
}
