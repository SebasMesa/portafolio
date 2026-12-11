export type Locale = 'es' | 'en';

export interface CampusLessonSpec {
  readonly id: string;
  readonly label: string;
  readonly prompt: string;
  readonly assertion: string;
}

export interface BoncoLayerSpec {
  readonly id: string;
  readonly label: string;
  readonly tech: string;
  readonly description: string;
  readonly snippet: string;
}

export interface Dictionary {
  readonly localeCode: Locale;
  readonly htmlTitle: string;
  readonly skipToContent: string;
  readonly header: {
    readonly brandName: string;
    readonly languageSwitchLabel: string;
    readonly languageChangedTo: string;
    readonly contactAction: string;
  };
  readonly dock: {
    readonly navAriaLabel: string;
  };
  readonly cursor: {
    readonly open: string;
    readonly interact: string;
    readonly visit: string;
    readonly copy: string;
  };
  readonly hero: {
    readonly firstName: string;
    readonly lastName: string;
    readonly statement: string;
    readonly exploreCta: string;
    readonly locationLabel: string;
    readonly timeZoneLabel: string;
    readonly availabilityLabel: string;
  };
  readonly works: {
    readonly titleRegular: string;
    readonly titleLight: string;
    readonly openCaseStudy: string;
    readonly visitLive: string;
    readonly featuredTag: string;
    readonly projectSwitcherLabel: string;
    readonly campusWorkbench: {
      readonly themeLight: string;
      readonly themeDark: string;
      readonly statusLabel: string;
      readonly modeTopology: string;
      readonly modeLiveEditor: string;
      readonly packagesHeading: string;
      readonly topologyHint: string;
      readonly livePreviewLabel: string;
      readonly livePassBadge: string;
      readonly toggleLayoutLabel: string;
      readonly lessons: readonly CampusLessonSpec[];
    };
    readonly boncoBlueprint: {
      readonly statusLabel: string;
      readonly layersHeading: string;
      readonly detailsHint: string;
      readonly layers: readonly BoncoLayerSpec[];
    };
  };
  readonly craft: {
    readonly titleRegular: string;
    readonly titleLight: string;
    readonly manifesto: string;
    readonly expandLabel: string;
    readonly collapseLabel: string;
  };
  readonly about: {
    readonly titleRegular: string;
    readonly titleLight: string;
    readonly extensionNote: string;
  };
  readonly contact: {
    readonly titleRegular: string;
    readonly titleLight: string;
    readonly orbCopy: string;
    readonly orbCopied: string;
    readonly orbCopiedAgain: string;
    readonly orbCopiedThird: string;
    readonly copyPrompt: string;
    readonly copiedFeedback: string;
    readonly copyErrorFeedback: string;
    readonly githubLabel: string;
    readonly instagramLabel: string;
    readonly backToTop: string;
  };
  readonly caseStudy: {
    readonly closeLabel: string;
    readonly escHint: string;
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
    readonly nextWorkLabel: string;
    readonly notFoundTitle: string;
    readonly notFoundBody: string;
  };
}
