import type { Dictionary } from './types.ts';

/**
 * English dictionary (lazy-loaded on demand).
 */
export const EN_DICTIONARY: Dictionary = {
  localeCode: 'en',
  htmlTitle: 'Sebastian Mesa · Full Stack Developer', // COPY-GEN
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
    roleBadge: 'Full Stack Developer', // COPY-GEN
    headline: 'I build complete, fast, production-ready web products.', // COPY-GEN
    statement:
      'Combining reliable backend and data architecture with clear, interactive interfaces anyone enjoys using.', // COPY-GEN
    exploreCta: 'View projects', // COPY-GEN
    contactCta: 'Contact me', // COPY-GEN
    specialtyLabel: 'Core focus', // COPY-GEN
    specialtyValue: 'Frontend, Backend & Databases', // COPY-GEN
    specialtyStack: 'React · Next.js · TypeScript · PostgreSQL · PHP', // COPY-GEN
    projectsLabel: 'Featured work', // COPY-GEN
    locationLabel: 'Medellín, Colombia',
    timeZoneLabel: 'Local time', // COPY-GEN
    availabilityLabel: 'Freelance / Full-time',
  },
  works: {
    titleRegular: 'Featured', // COPY-GEN
    titleLight: 'projects', // COPY-GEN
    openCaseStudy: 'View project', // COPY-GEN
    visitLive: 'Live site', // COPY-GEN
    featuredTag: 'Main project', // COPY-GEN
    projectSwitcherLabel: 'Project selector', // COPY-GEN
    stackNoteLabel: 'Technologies used', // COPY-GEN
    indexHint: 'Select a project to explore how it works inside.', // COPY-GEN
    shortSummaries: {
      campus:
        'Interactive platform to learn web development by writing real code in the browser.', // COPY-GEN
      bonco: 'Digital catalog and web presence built to showcase textile collections.', // COPY-GEN
    },
    campusWorkbench: {
      statusLabel: 'Campus · Grades 10 & 11', // COPY-GEN
      modePractice: 'How it works', // COPY-GEN
      modeStructure: 'Under the hood', // COPY-GEN
      stepsHint: 'Choose a learning stage to see it in action:', // COPY-GEN
      livePreviewLabel: 'Live visual output', // COPY-GEN
      livePassBadge: 'Automatic check ready', // COPY-GEN
      toggleLayoutLabel: 'Switch layout (1 or 2 columns)', // COPY-GEN
      layoutColumnsLabel: 'Two-column view', // COPY-GEN
      layoutStackLabel: 'Single-column view', // COPY-GEN
      architectureIntro:
        'The platform is split into 5 clear modules so the interface, lesson content, and student progress stay clean and reliable:', // COPY-GEN
      moduleTitles: {
        'apps/web': 'Main web application', // COPY-GEN
        'packages/ui': 'Accessible visual system', // COPY-GEN
        'packages/config': 'Shared language & settings', // COPY-GEN
        'packages/db': 'Database & security', // COPY-GEN
        'packages/content': 'Guided lessons & exercises', // COPY-GEN
      },
      lessons: [
        {
          id: 'structure',
          index: '01',
          label: 'Structure',
          title: 'Students build real web pages right in the browser', // COPY-GEN
          prompt:
            'No software installation needed: write real content directly online and see it take shape immediately.', // COPY-GEN
          previewHeading: 'My first web page', // COPY-GEN
          previewSubtitle: 'Step-by-step guided HTML practice.', // COPY-GEN
          checkLabel: '✓ Page structure validated', // COPY-GEN
        },
        {
          id: 'design',
          index: '02',
          label: 'Visual layout',
          title: 'Experiment with columns and responsive layouts live', // COPY-GEN
          prompt:
            'Test how sections arrange on screen, from multi-column desktop grids to mobile stacks, in real time.', // COPY-GEN
          previewHeading: 'Responsive design', // COPY-GEN
          previewSubtitle: 'Content blocks adapt cleanly to any screen.', // COPY-GEN
          checkLabel: '✓ Clean responsive layout', // COPY-GEN
        },
        {
          id: 'verify',
          index: '03',
          label: 'Instant check',
          title: 'Every exercise gets checked automatically', // COPY-GEN
          prompt:
            'Once a step is completed, the platform verifies the actual result and guides the student if anything needs adjusting.', // COPY-GEN
          previewHeading: 'Verified practice', // COPY-GEN
          previewSubtitle: 'Ready to continue to the next lesson.', // COPY-GEN
          checkLabel: '✓ Exercise checks passing', // COPY-GEN
        },
      ],
    },
    boncoBlueprint: {
      statusLabel: 'Bonco S.A.S · Live website', // COPY-GEN
      layersHeading: 'How the site works', // COPY-GEN
      flowHint: 'Explore each part to see what powers bonco.com.co:', // COPY-GEN
      detailsHint: 'Full site screenshot opens in project details', // COPY-GEN
      layers: [
        {
          id: 'frontend',
          index: '01',
          label: 'Visual storefront',
          tech: 'TailwindCSS',
          description:
            'Clean, mobile-friendly presentation crafted so visitors browse intimate fashion textile collections smoothly.', // COPY-GEN
        },
        {
          id: 'backend',
          index: '02',
          label: 'Dynamic page rendering',
          tech: 'PHP',
          description:
            'Server logic organizing and serving each product collection page cleanly and reliably.', // COPY-GEN
        },
        {
          id: 'database',
          index: '03',
          label: 'Structured product catalog',
          tech: 'MySQL',
          description:
            'Relational database storing Bonco S.A.S products, categories, and catalog entries cleanly.', // COPY-GEN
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
