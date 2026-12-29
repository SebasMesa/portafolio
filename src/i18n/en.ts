import type { Dictionary } from './types.ts';

/**
 * English dictionary (lazy-loaded on demand).
 */
export const EN_DICTIONARY: Dictionary = {
  localeCode: 'en',
  htmlTitle: 'Sebastian Mesa · Web development & automation', // COPY-GEN
  skipToContent: 'Skip to main content', // COPY-GEN
  header: {
    brandName: 'Sebastian Mesa',
    languageSwitchLabel: 'Switch language',
    languageChangedTo: 'Language switched to English',
    contactAction: 'Get in touch',
  },
  nav: {
    primaryNavLabel: 'Primary navigation',
    indexButton: 'Index',
    indexTitle: 'Portfolio index',
    closeIndex: 'Close',
    sectionsGroup: 'Sections',
    projectsGroup: 'Projects',
  },
  cursor: {
    open: 'View', // COPY-GEN
    interact: 'Explore', // COPY-GEN
    visit: 'Visit', // COPY-GEN
    copy: 'Copy', // COPY-GEN
  },
  hero: {
    availability: 'Available for new projects',
    locationLabel: 'Medellín',
    firstName: 'Sebastian',
    lastName: 'Mesa',
    offer: 'I build websites and business systems.',
    support:
      'Websites, inventory, invoicing and automation. Solid on the inside, polished on the outside.',
    whatsappCta: 'Message me on WhatsApp',
    whatsappDefaultMessage:
      'Hi Sebastian, I saw your portfolio and would like to talk about a project for my business.',
    exploreCta: 'See projects',
  },
  works: {
    titleRegular: 'Selected',
    titleLight: 'projects',
    openCaseStudy: 'View project',
    viewFullProject: 'View full project',
    visitLive: 'Visit site',
    outsideLabel: 'Outside',
    insideLabel: 'Inside',
    viewOfPrefix: 'View of',
    indexHint:
      'Every piece has two sides: outside is what people use, inside is how it works.',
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
      statusLabel: 'Bonco · Live website', // COPY-GEN
      layersHeading: 'How the site works', // COPY-GEN
      flowHint: 'Explore each part to see what powers bonco.com.co:', // COPY-GEN
      detailsHint: 'Full site screenshot opens in project details', // COPY-GEN
      layers: [
        {
          id: 'frontend',
          index: '01',
          label: 'Look and interface',
          tech: 'TailwindCSS',
          description:
            'Clean, mobile-friendly design that presents the company\'s textile bonding and laminating services clearly.', // COPY-GEN
        },
        {
          id: 'backend',
          index: '02',
          label: 'Dynamic page rendering',
          tech: 'PHP',
          description:
            'Builds every page of the site (home, about, services and contact) so it loads clearly and quickly.', // COPY-GEN
        },
        {
          id: 'database',
          index: '03',
          label: 'Site data',
          tech: 'MySQL',
          description:
            'Database that stores and organizes the Bonco website content.', // COPY-GEN
        },
      ],
    },
  },
  services: {
    titleRegular: 'What I can build',
    titleHighlight: 'for your business',
    outsideHint: 'What your business gets',
    insideHint: 'What powers it under the hood',
    switchLegend: 'Switch services view between client outcome and technology stack',
    fullStackLabel: 'View full stack',
    hideStackLabel: 'Hide full stack',
  },
  process: {
    titleRegular: 'How I',
    titleLight: 'work',
  },
  education: {
    titleRegular: 'Academic', // COPY-GEN
    titleLight: 'journey', // COPY-GEN
  },
  about: {
    titleRegular: 'About', // COPY-GEN
    titleLight: 'me', // COPY-GEN
  },
  contact: {
    titleRegular: 'Let’s work', // COPY-GEN
    titleLight: 'together', // COPY-GEN
    needPrompt: 'What do you need?',
    whatsappNeeds: [
      {
        id: 'website',
        label: 'Website',
        template:
          'Hi Sebastian, I saw your portfolio. I need a website to present my business and receive inquiries.',
      },
      {
        id: 'custom-system',
        label: 'Custom system',
        template:
          'Hi Sebastian, I saw your portfolio. I need a custom business system for my team.',
      },
      {
        id: 'automation',
        label: 'Automation',
        template:
          'Hi Sebastian, I saw your portfolio. I want to automate repetitive tasks in my business.',
      },
      {
        id: 'fix',
        label: 'Fix something',
        template:
          'Hi Sebastian, I saw your portfolio. I need help fixing or improving an existing website or system.',
      },
    ],
    messageFieldLabel: 'Message that will open in WhatsApp (editable)',
    openWhatsappCta: 'Open WhatsApp',
    privacyNote: 'This site does not send or store anything.',
    orbCopy: 'Copy email', // COPY-GEN
    orbCopied: 'Copied!', // COPY-GEN
    orbCopiedAgain: 'Again!', // COPY-GEN
    orbCopiedThird: 'Got it! :)', // COPY-GEN
    copyPrompt: 'Click the button or email address to copy', // COPY-GEN
    copiedFeedback: 'sebasmesadev@gmail.com copied to clipboard', // COPY-GEN
    copyErrorFeedback: 'Select the address to copy manually', // COPY-GEN
    githubLabel: 'GitHub',
    emailLinkLabel: 'Send an email', // COPY-GEN
    whatsappLabel: 'Message on WhatsApp', // COPY-GEN
    backToTop: 'Back to top', // COPY-GEN
  },
  xray: {
    title: 'This page',
    subtitle: 'Technical transparency',
    switchLegend: 'Flip this page piece to view live measurements on your device',
    outsideLine: 'This site also has an inside.',
    outsideHint:
      'Flip this piece to inspect how fast it loaded on your device and view the source code.',
    insideHeading: 'Measured on your device, right now.',
    lcpLabel: 'Time to main content',
    transferLabel: 'Data downloaded',
    cachedLabel: 'Already cached on your device',
    fpsLabel: 'Sculpture frames per second',
    sourceCodeCta: 'View code on GitHub',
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
