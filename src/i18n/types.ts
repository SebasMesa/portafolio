export type Locale = 'es' | 'en';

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
    readonly titleItalic: string;
    readonly openCaseStudy: string;
    readonly visitLive: string;
    readonly featuredTag: string;
    readonly campusArtifact: {
      readonly themeLight: string;
      readonly themeDark: string;
      readonly statusLabel: string;
      readonly packagesHeading: string;
      readonly verificationLabel: string;
      readonly verificationCheck: string;
    };
  };
  readonly craft: {
    readonly titleRegular: string;
    readonly titleItalic: string;
    readonly intro: string;
  };
  readonly about: {
    readonly titleRegular: string;
    readonly titleItalic: string;
    readonly extensionNote: string;
  };
  readonly contact: {
    readonly titleRegular: string;
    readonly titleItalic: string;
    readonly copyPrompt: string;
    readonly copiedFeedback: string;
    readonly copyErrorFeedback: string;
    readonly githubLabel: string;
    readonly instagramLabel: string;
    readonly backToTop: string;
  };
  readonly caseStudy: {
    readonly closeLabel: string;
    readonly dragHint: string;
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
    readonly notFoundTitle: string;
    readonly notFoundBody: string;
  };
}
