import { parseProjectsCatalog, type ProjectRecord } from './projects.schema.ts';

const RAW_PROJECTS: readonly ProjectRecord[] = [
  {
    slug: 'campus',
    title: 'Campus',
    featured: true,
    order: 0,
    opticalMood: 'campus',
    visualKind: 'interactive-campus',
    category: {
      es: 'Plataforma Educativa de Programación',
      en: 'Interactive Learning Platform',
    },
    summary: {
      es: 'Plataforma web en español pensada para estudiantes de grados 10° y 11°. Permite aprender a construir páginas reales (HTML, CSS y JavaScript) directamente desde el navegador, con guía paso a paso y corrección automática al instante.',
      en: 'Spanish-language web learning platform built for grades 10 and 11. Students learn to build real websites (HTML, CSS, and JavaScript) directly in the browser, with step-by-step guidance and instant automatic feedback.',
    },
    scope: {
      es: 'Lecciones prácticas en el navegador sin necesidad de instalar programas: editor real de código, guía paso a paso, comprobación automática de cada ejercicio y base de datos lista para guardar el avance de cada estudiante.',
      en: 'Hands-on browser lessons with zero setup required: live code editor, step-by-step instructions, automatic exercise verification, and a database ready to save student progress securely.',
    },
    architecture: {
      overview: {
        es: 'Monorepo modular gestionado con pnpm workspaces y separación estricta entre la aplicación web, el sistema de diseño accesible, la configuración transversal, la capa de datos y el contenido curricular tipado.',
        en: 'Modular pnpm monorepo enforcing clear boundaries between the web application, accessible design system, shared configuration, data layer, and typed curriculum packages.',
      },
      modules: [
        {
          path: 'apps/web',
          responsibility: {
            es: 'Aplicación web Next.js 16 con lecciones prácticas en navegador y aislamiento estricto de cabeceras de seguridad.',
            en: 'Next.js 16 web application hosting in-browser interactive lessons with hardened HTTP security headers.',
          },
        },
        {
          path: 'packages/ui',
          responsibility: {
            es: 'Sistema visual propio: 15 componentes accesibles sobre @base-ui/react, paleta de color calibrada y 5 elementos gráficos adaptados a cada dispositivo.',
            en: 'Custom visual system: 15 accessible components built on @base-ui/react, calibrated color palette, and 5 hardware-adaptive decorative primitives.',
          },
        },
        {
          path: 'packages/config',
          responsibility: {
            es: 'Configuración agnóstica compartida e infraestructura común de internacionalización.',
            en: 'Shared environment-agnostic configuration and common internationalization utilities.',
          },
        },
        {
          path: 'packages/db',
          responsibility: {
            es: 'Capa de persistencia diseñada para PostgreSQL y Supabase bajo políticas Row Level Security (RLS).',
            en: 'Data persistence layer architected for PostgreSQL and Supabase with Row Level Security (RLS) policies.',
          },
        },
        {
          path: 'packages/content',
          responsibility: {
            es: 'Contenido curricular tipado para prácticas guiadas de HTML, CSS y JavaScript en grados 10° y 11°.',
            en: 'Strongly typed HTML, CSS, and JavaScript curriculum content tailored for grades 10 and 11.',
          },
        },
      ],
    },
    engineeringDecisions: [
      {
        title: {
          es: 'Sistema visual accesible y adaptable',
          en: 'Accessible & adaptive design system',
        },
        detail: {
          es: 'Contraste calibrado para lectura cómoda, 15 componentes accesibles sobre @base-ui/react, 5 primitivos visuales según la capacidad del dispositivo y tipografía autoalojada.',
          en: 'Calibrated contrast for comfortable reading, 15 accessible components on @base-ui/react, 5 hardware-tiered decorative primitives, and self-hosted fonts.',
        },
      },
      {
        title: {
          es: 'Seguridad estricta y Row Level Security',
          en: 'Strict HTTP security and Row Level Security',
        },
        detail: {
          es: 'Cabeceras HTTP con Política de Seguridad de Contenidos (CSP) basada en nonces criptográficos por petición, aislamiento de rutas internas de desarrollo y arquitectura preparada para PostgreSQL/Supabase con RLS.',
          en: 'Content Security Policy (CSP) HTTP headers backed by per-request cryptographic nonces, isolation of internal development routes, and PostgreSQL/Supabase architecture built around RLS.',
        },
      },
      {
        title: {
          es: 'Gobernanza automatizada en CI',
          en: 'Automated governance pipeline in CI',
        },
        detail: {
          es: 'Verificación continua de contraste WCAG, lint anti-plantilla, presupuesto de peso JavaScript, detección de secretos con gitleaks e integridad documental.',
          en: 'Continuous integration verification covering WCAG contrast ratios, anti-template linting, JavaScript weight budgets, secret scanning with gitleaks, and documentation integrity.',
        },
      },
    ],
    stack: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Base UI',
      'OKLCH Tokens',
      'Supabase',
      'PostgreSQL RLS',
      'Vitest',
    ],
    gallery: [],
  },
  {
    slug: 'bonco',
    title: 'Bonco S.A.S',
    featured: false,
    order: 1,
    opticalMood: 'bonco',
    visualKind: 'media',
    category: {
      es: 'Catálogo Web & Presencia Digital',
      en: 'Web Catalog & Digital Presence',
    },
    summary: {
      es: 'Sitio web comercial y catálogo digital para una empresa textil. Ordena sus colecciones y productos en una experiencia clara, rápida y fácil de recorrer desde cualquier dispositivo.',
      en: 'Commercial website and digital catalog for a textile company. Organizes fashion collections and products into a clear, fast, easy-to-browse experience on any device.',
    },
    stack: ['PHP', 'TailwindCSS', 'MySQL'],
    gallery: [
      {
        src: '/media/works/bonco-hero.webp',
        alt: {
          es: 'Vista de la portada web de Bonco S.A.S con su barra superior de navegación y exhibición textil.',
          en: 'Homepage view of the Bonco S.A.S website featuring its navigation bar and textile showcase.',
        },
        caption: {
          es: 'Portada institucional y exhibición del catálogo de textiles para moda íntima en bonco.com.co.',
          en: 'Institutional homepage and textile catalog showcase captured from bonco.com.co.',
        },
        width: 1560,
        height: 638,
      },
    ],
    links: {
      live: 'https://bonco.com.co',
    },
  },
];

export const PROJECTS: readonly ProjectRecord[] = parseProjectsCatalog(RAW_PROJECTS);

export function getProjectBySlug(slug: string): ProjectRecord | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}
