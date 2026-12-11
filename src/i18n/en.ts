import type { Dictionary } from './types.ts';

/**
 * English dictionary (lazy-loaded on demand).
 */
export const EN_DICTIONARY: Dictionary = {
  localeCode: 'en',
  htmlTitle: 'Sebastian Mesa — Full Stack & Interfaces', // COPY-GEN
  skipToContent: 'Skip to main content', // COPY-GEN
  header: {
    brandName: 'Sebastian Mesa',
    languageSwitchLabel: 'Switch language', // COPY-GEN
    languageChangedTo: 'Language switched to English', // COPY-GEN
    contactAction: 'Contact', // COPY-GEN
  },
  dock: {
    navAriaLabel: 'Portfolio chapters', // COPY-GEN
  },
  cursor: {
    open: 'Open', // COPY-GEN
    interact: 'Explore', // COPY-GEN
    visit: 'Visit', // COPY-GEN
    copy: 'Copy', // COPY-GEN
  },
  hero: {
    firstName: 'SEBASTIAN',
    lastName: 'MESA',
    statement: 'Full Stack · Web Systems · Interactive Interfaces', // COPY-GEN
    exploreCta: 'Explore works', // COPY-GEN
    locationLabel: 'Medellín, Colombia',
    coordinates: '6.2442° N · 75.5812° W',
    timeZoneLabel: 'Local time', // COPY-GEN
    availabilityLabel: 'Freelance / Full-time',
  },
  works: {
    titleRegular: 'Selected', // COPY-GEN
    titleLight: 'works', // COPY-GEN
    openCaseStudy: 'Open full case study', // COPY-GEN
    visitLive: 'Visit live site', // COPY-GEN
    featuredTag: 'Flagship engineering', // COPY-GEN
    projectSwitcherLabel: 'Exhibited project selector', // COPY-GEN
    campusWorkbench: {
      themeLight: 'Cámara clara',
      themeDark: 'Tinta fría',
      statusLabel: 'Live OKLCH', // COPY-GEN
      modeTopology: 'Topology', // COPY-GEN
      modeLiveEditor: 'Live Editor', // COPY-GEN
      packagesHeading: 'pnpm Monorepo', // COPY-GEN
      topologyHint: 'Select any package node to inspect its boundaries.', // COPY-GEN
      livePreviewLabel: 'Interactive lesson · Grades 10 & 11', // COPY-GEN
      livePassBadge: 'Assertions passing', // COPY-GEN
      toggleLayoutLabel: 'Toggle Grid / Column', // COPY-GEN
      lessons: [
        {
          id: 'semantic',
          label: '01 <main>',
          prompt: 'Accessible semantic landmark structure with header, title, and main region.', // COPY-GEN
          assertion: 'assertHtml("<main>") · PASS',
        },
        {
          id: 'grid',
          label: '02 CSS Grid',
          prompt: 'Responsive browser grid verified against computed layout styles.', // COPY-GEN
          assertion: 'assertCss("display: grid") · PASS',
        },
        {
          id: 'oklch',
          label: '03 OKLCH',
          prompt: 'Perceptual contrast calibrated across Cámara clara and Tinta fría.', // COPY-GEN
          assertion: 'assertContrast(>= 4.5:1) · PASS',
        },
      ],
    },
  },
  craft: {
    titleRegular: 'Technical', // COPY-GEN
    titleLight: 'craft', // COPY-GEN
    manifesto:
      'Full Stack engineering from relational schema design down to the final rendered frame.', // COPY-GEN
    expandLabel: 'Inspect', // COPY-GEN
    collapseLabel: 'Collapse', // COPY-GEN
  },
  about: {
    titleRegular: 'About', // COPY-GEN
    titleLight: 'me', // COPY-GEN
    coordinatesLabel: 'Coordinates', // COPY-GEN
    extensionNote:
      'Modular architecture primed for future chapters covering my story, notes, and experiments.', // COPY-GEN
  },
  contact: {
    titleRegular: 'Direct', // COPY-GEN
    titleLight: 'conversation', // COPY-GEN
    orbCopy: 'Copy email', // COPY-GEN
    orbCopied: 'Copied!', // COPY-GEN
    copyPrompt: 'Press the orb or email address to copy', // COPY-GEN
    copiedFeedback: 'sebasmesadev@gmail.com copied to clipboard', // COPY-GEN
    copyErrorFeedback: 'Select address to copy manually', // COPY-GEN
    githubLabel: 'GitHub',
    instagramLabel: 'Instagram',
    backToTop: 'Back to top', // COPY-GEN
  },
  caseStudy: {
    closeLabel: 'Close', // COPY-GEN
    escHint: 'Press ESC to return', // COPY-GEN
    yearLabel: 'Year', // COPY-GEN
    roleLabel: 'Role', // COPY-GEN
    summaryLabel: 'Overview', // COPY-GEN
    scopeLabel: 'Scope', // COPY-GEN
    architectureLabel: 'Modular architecture', // COPY-GEN
    decisionsLabel: 'Engineering decisions', // COPY-GEN
    galleryLabel: 'Visual record', // COPY-GEN
    stackLabel: 'Stack', // COPY-GEN
    linksLabel: 'Links', // COPY-GEN
    liveLinkLabel: 'Visit live site', // COPY-GEN
    repositoryLinkLabel: 'View repository', // COPY-GEN
    nextWorkLabel: 'Next work', // COPY-GEN
    notFoundTitle: 'Uncatalogued work', // COPY-GEN
    notFoundBody: 'No published project matches this identifier.', // COPY-GEN
  },
};
