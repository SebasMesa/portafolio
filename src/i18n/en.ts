import type { Dictionary } from './types.ts';

/**
 * English dictionary (lazy-loaded on demand).
 */
export const EN_DICTIONARY: Dictionary = {
  localeCode: 'en',
  htmlTitle: 'Sebastian Mesa — Full Stack Developer', // COPY-GEN
  skipToContent: 'Skip to main content', // COPY-GEN
  header: {
    brandName: 'Sebastian Mesa',
    languageSwitchLabel: 'Switch language', // COPY-GEN
    languageChangedTo: 'Language switched to English', // COPY-GEN
    contactAction: 'Contact', // COPY-GEN
  },
  dock: {
    navAriaLabel: 'Portfolio sections', // COPY-GEN
  },
  cursor: {
    open: 'View', // COPY-GEN
    interact: 'Explore', // COPY-GEN
    visit: 'Visit', // COPY-GEN
    copy: 'Copy', // COPY-GEN
  },
  hero: {
    firstName: 'Sebastian',
    lastName: 'Mesa',
    statement: 'Full Stack Developer · Web apps, architecture, and interactive interfaces', // COPY-GEN
    exploreCta: 'View projects', // COPY-GEN
    locationLabel: 'Medellín, Colombia',
    timeZoneLabel: 'Local time', // COPY-GEN
    availabilityLabel: 'Freelance / Full-time',
  },
  works: {
    titleRegular: 'Featured', // COPY-GEN
    titleLight: 'projects', // COPY-GEN
    openCaseStudy: 'View details', // COPY-GEN
    visitLive: 'Live site', // COPY-GEN
    featuredTag: 'Main project', // COPY-GEN
    projectSwitcherLabel: 'Project selector', // COPY-GEN
    campusWorkbench: {
      themeLight: 'Cámara clara',
      themeDark: 'Tinta fría',
      statusLabel: 'Live OKLCH', // COPY-GEN
      modeTopology: 'Modules', // COPY-GEN
      modeLiveEditor: 'Editor', // COPY-GEN
      packagesHeading: 'pnpm Monorepo', // COPY-GEN
      topologyHint: 'Select any package to see its responsibility.', // COPY-GEN
      livePreviewLabel: 'Interactive lesson · Grades 10 & 11', // COPY-GEN
      livePassBadge: 'Checks passing', // COPY-GEN
      toggleLayoutLabel: 'Toggle Grid / Column', // COPY-GEN
      lessons: [
        {
          id: 'semantic',
          label: '01 <main>',
          prompt: 'Semantic HTML layout with header, headline, and main content region.', // COPY-GEN
          assertion: 'assertHtml("<main>") · PASS',
        },
        {
          id: 'grid',
          label: '02 CSS Grid',
          prompt: 'Responsive browser grid checked against computed layout styles.', // COPY-GEN
          assertion: 'assertCss("display: grid") · PASS',
        },
        {
          id: 'oklch',
          label: '03 OKLCH',
          prompt: 'Calibrated perceptual contrast between Cámara clara and Tinta fría.', // COPY-GEN
          assertion: 'assertContrast(>= 4.5:1) · PASS',
        },
      ],
    },
    boncoBlueprint: {
      statusLabel: 'Production · bonco.com.co', // COPY-GEN
      layersHeading: 'Web architecture', // COPY-GEN
      detailsHint: 'Site screenshot opens in project details', // COPY-GEN
      layers: [
        {
          id: 'frontend',
          label: '01 Frontend',
          tech: 'TailwindCSS',
          description:
            'Responsive catalog UI crafted to browse intimate fashion textile collections smoothly.', // COPY-GEN
          snippet: `<section class="catalog-grid">\n  <!-- Responsive textile collections -->\n  <article>Bonco S.A.S</article>\n</section>`,
        },
        {
          id: 'backend',
          label: '02 Server',
          tech: 'PHP',
          description:
            'Server-side application rendering product catalog pages and collection structure.', // COPY-GEN
          snippet: `<?php\n// Dynamic catalog view rendering\n$collections = $catalog->getActive();`,
        },
        {
          id: 'database',
          label: '03 Data',
          tech: 'MySQL',
          description:
            'Relational storage backing Bonco S.A.S product entries, categories, and catalog items.', // COPY-GEN
          snippet: `SELECT id, name, category\nFROM products\nWHERE published = 1;`,
        },
      ],
    },
  },
  craft: {
    titleRegular: 'Tech', // COPY-GEN
    titleLight: 'stack', // COPY-GEN
    manifesto:
      'End-to-end Full Stack engineering: from relational databases to fast, well-crafted interfaces.', // COPY-GEN
    expandLabel: 'Details', // COPY-GEN
    collapseLabel: 'Hide', // COPY-GEN
  },
  about: {
    titleRegular: 'About', // COPY-GEN
    titleLight: 'me', // COPY-GEN
    extensionNote:
      'Modular codebase ready to add more projects, technical notes, and experiments.', // COPY-GEN
  },
  contact: {
    titleRegular: 'Let’s work', // COPY-GEN
    titleLight: 'together', // COPY-GEN
    orbCopy: 'Copy email', // COPY-GEN
    orbCopied: 'Copied!', // COPY-GEN
    orbCopiedAgain: 'Again!', // COPY-GEN
    orbCopiedThird: 'Got it! :)', // COPY-GEN
    copyPrompt: 'Click the button or email address to copy', // COPY-GEN
    copiedFeedback: 'sebasmesadev@gmail.com copied to clipboard', // COPY-GEN
    copyErrorFeedback: 'Select the address to copy manually', // COPY-GEN
    githubLabel: 'GitHub',
    instagramLabel: 'Instagram',
    backToTop: 'Back to top', // COPY-GEN
  },
  caseStudy: {
    closeLabel: 'Close', // COPY-GEN
    escHint: 'ESC to return', // COPY-GEN
    yearLabel: 'Year', // COPY-GEN
    roleLabel: 'Role', // COPY-GEN
    summaryLabel: 'Overview', // COPY-GEN
    scopeLabel: 'Scope', // COPY-GEN
    architectureLabel: 'Architecture', // COPY-GEN
    decisionsLabel: 'Technical decisions', // COPY-GEN
    galleryLabel: 'Site preview', // COPY-GEN
    stackLabel: 'Tech stack', // COPY-GEN
    linksLabel: 'Links', // COPY-GEN
    liveLinkLabel: 'Visit live site', // COPY-GEN
    repositoryLinkLabel: 'View repository', // COPY-GEN
    nextWorkLabel: 'Next project', // COPY-GEN
    notFoundTitle: 'Project not found', // COPY-GEN
    notFoundBody: 'No project exists under this identifier.', // COPY-GEN
  },
};
