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
      es: 'Plataforma Educativa & Arquitectura Web',
      en: 'Educational Platform & Web Architecture',
    },
    summary: {
      es: 'Plataforma educativa práctica de programación web en español enfocada en educación media (grados 10° y 11°), donde el estudiante aprende escribiendo código real (HTML, CSS y JavaScript) directamente en el navegador con retroalimentación paso a paso y verificación automática.',
      en: 'Hands-on Spanish-language web programming platform designed for secondary education (grades 10 and 11), where students learn by writing real HTML, CSS, and JavaScript code directly in the browser with step-by-step feedback and automated verification.',
    },
    scope: {
      es: 'Currículo interactivo en navegador con editor real de código, guía paso a paso por lección, pruebas automáticas del resultado y base de datos preparada para persistencia y autenticación segura.',
      en: 'Interactive in-browser curriculum featuring a live code editor, step-by-step lesson guidance, automated verification checks, and a database foundation ready for persistent student progress and secure authentication.',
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
            es: 'Sistema de diseño propio: 15 componentes accesibles sobre @base-ui/react, tokens OKLCH y 5 primitivos de decoración adaptados al hardware.',
            en: 'Custom design system: 15 accessible components built on @base-ui/react, OKLCH tokens, and 5 hardware-adaptive decorative primitives.',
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
          es: 'Sistema de diseño propio sobre tokens OKLCH',
          en: 'Custom design system built on OKLCH tokens',
        },
        detail: {
          es: 'Temas calibrados matemáticamente (Cámara clara #F6F7F4 y Tinta fría #090B0F), 15 componentes accesibles sobre @base-ui/react, 5 primitivos de decoración por capacidad de hardware y tipografía autoalojada.',
          en: 'Mathematically calibrated perceptual themes (Cámara clara #F6F7F4 and Tinta fría #090B0F), 15 accessible components on @base-ui/react, 5 hardware-tiered decorative primitives, and self-hosted fonts.',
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
      es: 'Digitalización del catálogo de productos y presencia online profesional para visualizar colecciones de moda de manera fluida y estructurada.',
      en: 'Digitalization of the product catalog and professional online presence to showcase fashion collections smoothly and cohesively.',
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
