import { z } from 'zod';
import { LocalizedTextSchema } from '../content/projects.schema.ts';

export const SectionPolaritySchema = z.enum(['paper', 'obsidian', 'stone']);
export const SectionMoodSchema = z.enum(['mineral', 'campus', 'bonco', 'bodega', 'stone', 'education', 'dusk']);

export const SectionMetaSchema = z
  .object({
    id: z
      .string()
      .min(1)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    index: z.string().min(2),
    polarity: SectionPolaritySchema,
    mood: SectionMoodSchema,
    enabled: z.boolean(),
    navLabel: LocalizedTextSchema,
    /** 'primary' aparece en el encabezado; 'index' solo en el menú. Máximo 3 'primary'. */
    nav: z.enum(['primary', 'index', 'hidden']),
  })
  .strict();

export type SectionMeta = z.output<typeof SectionMetaSchema>;

export function parseSectionsMeta(rawSections: readonly unknown[]): readonly SectionMeta[] {
  const parsed = rawSections.map((entry) => SectionMetaSchema.parse(entry));
  const seenIds = new Set<string>();
  const seenIndices = new Set<string>();

  for (const section of parsed) {
    if (seenIds.has(section.id)) {
      throw new Error(`Duplicate section id in registry: ${section.id}`);
    }
    if (seenIndices.has(section.index)) {
      throw new Error(`Duplicate section index in registry: ${section.index}`);
    }
    seenIds.add(section.id);
    seenIndices.add(section.index);
  }

  const primaryCount = parsed.filter((section) => section.nav === 'primary').length;
  if (primaryCount > 3) {
    throw new Error(`At most 3 primary navigation sections are allowed, got ${String(primaryCount)}`);
  }

  return parsed;
}
