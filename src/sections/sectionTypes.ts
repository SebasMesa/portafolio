export interface SectionComponentProps {
  readonly sectionId: string;
  readonly reducedMotion: boolean;
  readonly onOpenWork: (slug: string) => void;
}
