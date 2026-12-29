export type Locale = 'es' | 'en';

export interface CampusLessonSpec {
  readonly id: string;
  readonly index: string;
  readonly label: string;
  readonly title: string;
  readonly prompt: string;
  readonly previewHeading: string;
  readonly previewSubtitle: string;
  readonly checkLabel: string;
}

export interface BoncoLayerSpec {
  readonly id: string;
  readonly index: string;
  readonly label: string;
  readonly tech: string;
  readonly description: string;
}

export interface WhatsappNeedOption {
  readonly id: string;
  readonly label: string;
  readonly template: string;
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
  readonly nav: {
    readonly primaryNavLabel: string;
    readonly indexButton: string;
    readonly indexTitle: string;
    readonly closeIndex: string;
    readonly sectionsGroup: string;
    readonly projectsGroup: string;
  };
  readonly cursor: {
    readonly open: string;
    readonly interact: string;
    readonly visit: string;
    readonly copy: string;
  };
  readonly hero: {
    readonly availability: string;
    readonly locationLabel: string;
    readonly firstName: string;
    readonly lastName: string;
    readonly offer: string;
    readonly support: string;
    readonly whatsappCta: string;
    readonly whatsappDefaultMessage: string;
    readonly exploreCta: string;
  };
  readonly works: {
    readonly titleRegular: string;
    readonly titleLight: string;
    readonly openCaseStudy: string;
    readonly viewFullProject: string;
    readonly visitLive: string;
    readonly outsideLabel: string;
    readonly insideLabel: string;
    readonly viewOfPrefix: string;
    readonly indexHint: string;
    readonly campusWorkbench: {
      readonly statusLabel: string;
      readonly modePractice: string;
      readonly modeStructure: string;
      readonly stepsHint: string;
      readonly livePreviewLabel: string;
      readonly livePassBadge: string;
      readonly toggleLayoutLabel: string;
      readonly layoutColumnsLabel: string;
      readonly layoutStackLabel: string;
      readonly architectureIntro: string;
      readonly moduleTitles: Readonly<Record<string, string>>;
      readonly lessons: readonly CampusLessonSpec[];
    };
    readonly boncoBlueprint: {
      readonly statusLabel: string;
      readonly layersHeading: string;
      readonly flowHint: string;
      readonly detailsHint: string;
      readonly layers: readonly BoncoLayerSpec[];
    };
  };
  readonly services: {
    readonly titleRegular: string;
    readonly titleHighlight: string;
    readonly outsideHint: string;
    readonly insideHint: string;
    readonly switchLegend: string;
    readonly fullStackLabel: string;
    readonly hideStackLabel: string;
  };
  readonly process: {
    readonly titleRegular: string;
    readonly titleLight: string;
  };
  readonly education: {
    readonly titleRegular: string;
    readonly titleLight: string;
  };
  readonly about: {
    readonly titleRegular: string;
    readonly titleLight: string;
  };
  readonly contact: {
    readonly titleRegular: string;
    readonly titleLight: string;
    readonly needPrompt: string;
    readonly whatsappNeeds: readonly WhatsappNeedOption[];
    readonly messageFieldLabel: string;
    readonly openWhatsappCta: string;
    readonly privacyNote: string;
    readonly orbCopy: string;
    readonly orbCopied: string;
    readonly orbCopiedAgain: string;
    readonly orbCopiedThird: string;
    readonly copyPrompt: string;
    readonly copiedFeedback: string;
    readonly copyErrorFeedback: string;
    readonly githubLabel: string;
    readonly emailLinkLabel: string;
    readonly whatsappLabel: string;
    readonly backToTop: string;
  };
  readonly xray: {
    readonly title: string;
    readonly subtitle: string;
    readonly switchLegend: string;
    readonly outsideLine: string;
    readonly outsideHint: string;
    readonly insideHeading: string;
    readonly lcpLabel: string;
    readonly transferLabel: string;
    readonly cachedLabel: string;
    readonly fpsLabel: string;
    readonly sourceCodeCta: string;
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
