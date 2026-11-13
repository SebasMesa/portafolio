import type { RoomId } from '../scene/galleryLayout.ts';

export type Locale = 'es' | 'en';

export interface RoomNavCopy {
  readonly index: string;
  readonly shortLabel: string;
  readonly fullTitle: string;
}

export interface Dictionary {
  readonly localeCode: Locale;
  readonly htmlTitle: string;
  readonly skipToContent: string;
  readonly header: {
    readonly brandName: string;
    readonly navAriaLabel: string;
    readonly languageSwitchLabel: string;
    readonly languageChangedTo: string;
    readonly audioToggle: string;
    readonly audioActiveState: string;
    readonly audioMutedState: string;
    readonly audioReducedNote: string;
    readonly audioEnabledAnnouncement: string;
    readonly audioMutedAnnouncement: string;
    readonly audioReducedAnnouncement: string;
  };
  readonly rooms: Readonly<Record<RoomId, RoomNavCopy>>;
  readonly threshold: {
    readonly eyebrow: string;
    readonly firstName: string;
    readonly lastName: string;
    readonly headline: string;
    readonly location: string;
    readonly cta: string;
    readonly waterPromptActive: string;
    readonly waterPromptReduced: string;
  };
  readonly gallery: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly baySelectorLabel: string;
    readonly featuredBadge: string;
    readonly modularBadge: string;
    readonly openProject: string;
    readonly ctaNext: string;
  };
  readonly craft: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly summary: string;
    readonly practiceLabel: string;
    readonly practiceValue: string;
    readonly locationLabel: string;
    readonly locationValue: string;
    readonly availabilityLabel: string;
    readonly availabilityValue: string;
    readonly ctaNext: string;
  };
  readonly contact: {
    readonly eyebrow: string;
    readonly heading: string;
    readonly emailLabel: string;
    readonly copyEmailLabel: string;
    readonly emailCopiedFeedback: string;
    readonly emailCopyErrorFeedback: string;
    readonly githubLabel: string;
    readonly instagramLabel: string;
    readonly returnTop: string;
  };
  readonly dossier: {
    readonly closeLabel: string;
    readonly yearLabel: string;
    readonly roleLabel: string;
    readonly summaryLabel: string;
    readonly scopeLabel: string;
    readonly architectureLabel: string;
    readonly decisionsLabel: string;
    readonly galleryLabel: string;
    readonly stackLabel: string;
    readonly linksLabel: string;
    readonly liveLinkLabel: string;
    readonly repositoryLinkLabel: string;
    readonly featuredTag: string;
    readonly modularTag: string;
    readonly notFoundTitle: string;
    readonly notFoundBody: string;
  };
}
