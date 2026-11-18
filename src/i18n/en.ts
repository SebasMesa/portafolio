import type { Dictionary } from './types.ts';

/**
 * English dictionary keeping strict parity with ES_DICTIONARY and docs/copy-generado.md (COPY-GEN).
 */
export const EN_DICTIONARY: Dictionary = {
  localeCode: 'en',
  htmlTitle: 'Sebastian Mesa · Architectural Web Pavilion', // COPY-GEN
  skipToContent: 'Skip to editorial narrative', // COPY-GEN
  header: {
    brandName: 'Sebastian Mesa',
    navAriaLabel: 'Pavilion rooms', // COPY-GEN
    languageSwitchLabel: 'Language selector', // COPY-GEN
    languageChangedTo: 'Language switched to English', // COPY-GEN
    audioToggle: 'Room acoustics', // COPY-GEN
    audioActiveState: 'Active', // COPY-GEN
    audioMutedState: 'Muted', // COPY-GEN
    audioReducedNote: 'Disabled by reduced motion', // COPY-GEN
    audioEnabledAnnouncement: 'Generative room acoustics enabled', // COPY-GEN
    audioMutedAnnouncement: 'Room acoustics muted', // COPY-GEN
    audioReducedAnnouncement: 'Room acoustics disabled while reduced motion is active', // COPY-GEN
  },
  rooms: {
    I: {
      index: '01',
      shortLabel: 'Threshold', // COPY-GEN
      fullTitle: 'Filtered Light Threshold', // COPY-GEN
    },
    II: {
      index: '02',
      shortLabel: 'Mirror', // COPY-GEN
      fullTitle: 'Mirror & Monolith Chamber', // COPY-GEN
    },
    III: {
      index: '03',
      shortLabel: 'Limestone', // COPY-GEN
      fullTitle: 'Limestone & Craft Wall', // COPY-GEN
    },
    IV: {
      index: '04',
      shortLabel: 'Dusk', // COPY-GEN
      fullTitle: 'Dusk Patio', // COPY-GEN
    },
  },
  threshold: {
    eyebrow: 'Sebastian Mesa · Web Architecture', // COPY-GEN
    firstName: 'Sebastian',
    lastName: 'Mesa',
    headline: 'Digital systems shaped with structural rigor and visual craft.', // COPY-GEN
    location: 'Medellín, Colombia',
    cta: 'Enter the chamber', // COPY-GEN
    waterPromptActive: 'Move cursor or tap over the water mirror', // COPY-GEN
    waterPromptReduced: 'Reduced motion active', // COPY-GEN
  },
  gallery: {
    eyebrow: 'Room II · Mirror & Monolith Chamber', // COPY-GEN
    heading: 'Selected work', // COPY-GEN
    baySelectorLabel: 'Gallery monolith selection', // COPY-GEN
    featuredBadge: 'Primary monolith', // COPY-GEN
    modularBadge: 'Modular stele', // COPY-GEN
    openProject: 'Open dossier', // COPY-GEN
    ctaNext: 'Continue to Limestone Wall', // COPY-GEN
  },
  craft: {
    eyebrow: 'Room III · Limestone & Craft', // COPY-GEN
    heading: 'Craft & practice', // COPY-GEN
    summary:
      'Full Stack engineering focused on clear interfaces and maintainable web architectures.', // COPY-GEN
    practiceLabel: 'Practice', // COPY-GEN
    practiceValue: 'Full Stack engineering · React, Node.js & web architecture',
    locationLabel: 'Location', // COPY-GEN
    locationValue: 'Medellín, Colombia',
    availabilityLabel: 'Availability', // COPY-GEN
    availabilityValue: 'Freelance / Full-time',
    ctaNext: 'Continue to dusk patio', // COPY-GEN
  },
  contact: {
    eyebrow: 'Room IV · Dusk Patio', // COPY-GEN
    heading: 'Direct inquiry', // COPY-GEN
    emailLabel: 'Email', // COPY-GEN
    copyEmailLabel: 'Copy email', // COPY-GEN
    emailCopiedFeedback: 'Email copied to clipboard', // COPY-GEN
    emailCopyErrorFeedback: 'Could not copy automatically', // COPY-GEN
    githubLabel: 'GitHub',
    instagramLabel: 'Instagram',
    returnTop: 'Return to threshold', // COPY-GEN
  },
  dossier: {
    closeLabel: 'Return to gallery', // COPY-GEN
    yearLabel: 'Year', // COPY-GEN
    roleLabel: 'Role', // COPY-GEN
    summaryLabel: 'Overview', // COPY-GEN
    scopeLabel: 'Scope & learning flow', // COPY-GEN
    architectureLabel: 'Modular architecture', // COPY-GEN
    decisionsLabel: 'Engineering decisions', // COPY-GEN
    galleryLabel: 'Visual record', // COPY-GEN
    stackLabel: 'Stack', // COPY-GEN
    linksLabel: 'External links', // COPY-GEN
    liveLinkLabel: 'Visit live site', // COPY-GEN
    repositoryLinkLabel: 'View repository', // COPY-GEN
    featuredTag: 'Main pavilion · Dossier', // COPY-GEN
    modularTag: 'Modular bay · Dossier', // COPY-GEN
    notFoundTitle: 'Uncatalogued work', // COPY-GEN
    notFoundBody: 'No published project matches this identifier.', // COPY-GEN
  },
};
