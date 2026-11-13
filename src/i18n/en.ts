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
      fullTitle: 'Solar Threshold', // COPY-GEN
    },
    II: {
      index: '02',
      shortLabel: 'Gallery', // COPY-GEN
      fullTitle: 'Basin Gallery', // COPY-GEN
    },
    III: {
      index: '03',
      shortLabel: 'Craft', // COPY-GEN
      fullTitle: 'Limestone Wall', // COPY-GEN
    },
    IV: {
      index: '04',
      shortLabel: 'Patio', // COPY-GEN
      fullTitle: 'Contact Patio', // COPY-GEN
    },
  },
  threshold: {
    eyebrow: 'Sebastian Mesa · Web Architecture', // COPY-GEN
    firstName: 'Sebastian',
    lastName: 'Mesa',
    headline: 'Digital systems shaped with structural rigor and visual craft.', // COPY-GEN
    location: 'Medellín, Colombia',
    cta: 'Enter the basin', // COPY-GEN
    waterPromptActive: 'Move cursor or tap over the water', // COPY-GEN
    waterPromptReduced: 'Reduced motion active', // COPY-GEN
  },
  gallery: {
    eyebrow: 'Room II · Basin Gallery', // COPY-GEN
    heading: 'Selected work', // COPY-GEN
    baySelectorLabel: 'Gallery bay selection', // COPY-GEN
    featuredBadge: 'Main pavilion', // COPY-GEN
    modularBadge: 'Modular bay', // COPY-GEN
    openProject: 'Open dossier', // COPY-GEN
    ctaNext: 'Continue to Limestone Wall', // COPY-GEN
  },
  craft: {
    eyebrow: 'Room III · Practice', // COPY-GEN
    heading: 'Craft & practice', // COPY-GEN
    summary:
      'Full Stack engineering focused on clear interfaces and maintainable web architectures.', // COPY-GEN
    practiceLabel: 'Practice', // COPY-GEN
    practiceValue: 'Full Stack engineering · React, Node.js & web architecture',
    locationLabel: 'Location', // COPY-GEN
    locationValue: 'Medellín, Colombia',
    availabilityLabel: 'Availability', // COPY-GEN
    availabilityValue: 'Freelance / Full-time',
    ctaNext: 'Continue to patio', // COPY-GEN
  },
  contact: {
    eyebrow: 'Room IV · Dusk Contact Patio', // COPY-GEN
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
