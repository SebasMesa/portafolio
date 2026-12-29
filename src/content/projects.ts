import type { DossierRenderFlags, ProjectRecord } from './projects.schema.ts';

const RAW_PROJECTS: readonly ProjectRecord[] = [
  {
    slug: 'bodega',
    title: 'Sistema para bodega de repuestos',
    featured: true,
    order: 0,
    opticalMood: 'bodega',
    visualKind: 'interactive-bodega',
    category: {
      es: 'Inventario, facturación y cartera',
      en: 'Inventory, invoicing and receivables',
    },
    summary: {
      es: 'Prototipo funcional con datos inventados para una bodega de repuestos automotrices. Una sola venta mueve el inventario, genera la factura con IVA y actualiza la cartera del cliente al mismo tiempo.',
      en: 'Functional prototype with sample data for an auto parts warehouse. A single sale updates stock, generates the invoice with VAT, and updates customer receivables at the same time.',
    },
    scope: {
      es: 'Catálogo de 65 repuestos con ubicación física en estantería, punto de venta con tarifas público y mayorista, kárdex de movimientos, facturación en pesos enteros, cartera por cliente con vencimientos y registro de abonos.',
      en: 'Catalog of 65 parts with physical rack locations, point of sale with retail and wholesale tiers, stock ledger, exact integer-peso invoicing, customer receivables aging, and partial payments.',
    },
    architecture: {
      overview: {
        es: 'Aplicación React y TypeScript con reglas de negocio puras separadas de la interfaz y una capa de repositorios desacoplada: los datos viven hoy en tu navegador y la misma interfaz queda lista para conectar a un servidor.',
        en: 'React and TypeScript application keeping pure domain rules separate from the UI and a decoupled repository layer: data currently lives in the browser and is ready to plug into a backend server.',
      },
      modules: [
        {
          path: 'src/domain',
          responsibility: {
            es: 'Reglas puras de precios, IVA del 19 %, crédito y verificador de 6 invariantes contables (stock no negativo, deuda igual a suma de facturas, total igual a pagado más saldo).',
            en: 'Pure pricing, 19% VAT, credit rules, and an invariant checker enforcing 6 accounting truths (non-negative stock, debt equal to open invoices, total equal to paid plus balance).',
          },
        },
        {
          path: 'src/data/repositories',
          responsibility: {
            es: 'Contratos de acceso a productos, clientes y facturas desacoplados del almacenamiento local para migrar a API y base de datos sin reescribir las pantallas.',
            en: 'Repository contracts for products, customers, and invoices decoupled from browser storage so a server API can be connected without rewriting UI screens.',
          },
        },
        {
          path: 'src/data/schema',
          responsibility: {
            es: 'Esquemas Zod estrictos que validan repuestos, clientes, facturas y movimientos de kárdex antes de persistir o mostrar cualquier cambio.',
            en: 'Strict Zod schemas validating products, customers, invoices, and stock movements before any change is persisted or displayed.',
          },
        },
        {
          path: 'src/features',
          responsibility: {
            es: 'Módulos independientes para Inicio, Inventario, Vender (POS), Facturas, Cartera y Clientes con navegación rápida por teclado y vista móvil.',
            en: 'Independent feature modules for Dashboard, Inventory, POS Selling, Invoices, Receivables, and Customers with keyboard navigation and mobile layout.',
          },
        },
      ],
    },
    engineeringDecisions: [
      {
        title: {
          es: 'Cálculos financieros en pesos enteros',
          en: 'Exact integer-peso financial math',
        },
        detail: {
          es: 'Todos los precios, descuentos por línea, descuentos globales por mayor residuo e IVA se calculan en enteros sin errores de punto flotante: lo que ves al cobrar coincide exactamente con lo facturado.',
          en: 'All prices, line discounts, largest-remainder global discounts, and VAT are calculated in exact integers with zero floating-point drift: checkout always matches the issued invoice.',
        },
      },
      {
        title: {
          es: 'Estado derivado y verificado por invariantes',
          en: 'Derived state verified by invariants',
        },
        detail: {
          es: 'La existencia de cada repuesto es siempre la suma de sus movimientos y la cartera del cliente se deriva de sus facturas abiertas, impidiendo saldos descuadrados.',
          en: 'Each part stock level always equals the sum of its ledger movements and customer debt is derived from open invoices, preventing mismatched balances.',
        },
      },
      {
        title: {
          es: 'Capa de datos lista para conectar servidor',
          en: 'Backend-ready data layer',
        },
        detail: {
          es: 'Aunque el prototipo corre 100 % en el navegador para probarlo sin cuentas ni instalación, TanStack Query consume interfaces de repositorio listas para HTTP/PostgreSQL.',
          en: 'While the prototype runs entirely in the browser for zero-friction testing, TanStack Query talks to repository interfaces ready for an HTTP and PostgreSQL backend.',
        },
      },
    ],
    stack: ['React', 'TypeScript', 'TanStack', 'Zod', 'Zustand'],
    gallery: [
      {
        src: '/media/works/bodega-vender-desktop.webp',
        avifSrc: '/media/works/bodega-vender-desktop.avif',
        mobileSrc: '/media/works/bodega-cartera-mobile.webp',
        mobileAvifSrc: '/media/works/bodega-cartera-mobile.avif',
        alt: {
          es: 'Pantalla real de Vender en el sistema para bodega de repuestos con catálogo de filtros y cuenta activa.',
          en: 'Live POS screen of the auto parts warehouse system showing filter catalog and active order.',
        },
        caption: {
          es: 'Módulo de venta y cartera del prototipo interactivo con datos inventados.',
          en: 'POS and receivables screens from the interactive prototype with sample data.',
        },
        width: 1280,
        height: 800,
      },
    ],
    links: {
      live: 'https://sebasmesa.github.io/demo-repuestos/',
      repository: 'https://github.com/SebasMesa/demo-repuestos',
    },
  },
  {
    slug: 'bonco',
    title: 'Bonco',
    featured: false,
    order: 1,
    opticalMood: 'bonco',
    visualKind: 'media',
    category: {
      es: 'Sitio web corporativo',
      en: 'Corporate website',
    },
    summary: {
      es: 'Sitio web corporativo de Bondeados y Laminados Comerciales S.A., empresa textil con más de 20 años en bondeado y laminado para moda íntima. Presenta sus servicios con claridad y facilita el contacto desde cualquier dispositivo.',
      en: 'Corporate website for Bondeados y Laminados Comerciales S.A., a textile company with over 20 years in bonding and laminating for intimate apparel. It presents their services clearly and makes it easy to get in touch from any device.',
    },
    stack: ['PHP', 'TailwindCSS', 'MySQL'],
    gallery: [
      {
        src: '/media/works/bonco-desktop.webp',
        avifSrc: '/media/works/bonco-desktop.avif',
        mobileSrc: '/media/works/bonco-mobile.webp',
        mobileAvifSrc: '/media/works/bonco-mobile.avif',
        alt: {
          es: 'Portada del sitio web de Bondeados y Laminados Comerciales S.A. (Bonco) con su barra de navegación y presentación de servicios textiles.',
          en: 'Homepage of Bondeados y Laminados Comerciales S.A. (Bonco) presenting its textile bonding and laminating services.',
        },
        caption: {
          es: 'Portada en vivo de bonco.com.co adaptada a computador y celular.',
          en: 'Live homepage of bonco.com.co adapted for desktop and mobile.',
        },
        width: 1280,
        height: 800,
      },
    ],
    links: {
      live: 'https://bonco.com.co',
    },
  },
  {
    slug: 'campus',
    title: 'Campus',
    featured: false,
    order: 2,
    opticalMood: 'campus',
    visualKind: 'interactive-campus',
    statusTag: {
      es: 'En desarrollo',
      en: 'In development',
    },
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
];

export const PROJECTS: readonly ProjectRecord[] = [...RAW_PROJECTS].sort(
  (a, b) => a.order - b.order,
);

export function getProjectBySlug(slug: string): ProjectRecord | undefined {
  return PROJECTS.find((project) => project.slug === slug);
}

export function getDossierRenderFlags(project: ProjectRecord): DossierRenderFlags {
  return {
    hasYearOrRole: project.year !== undefined || project.role !== undefined,
    hasScope: project.scope !== undefined,
    hasArchitecture: project.architecture !== undefined && project.architecture.modules.length > 0,
    hasEngineeringDecisions:
      project.engineeringDecisions !== undefined && project.engineeringDecisions.length > 0,
    hasGallery: project.gallery.length > 0,
    hasStack: project.stack.length > 0,
    hasLinks:
      project.links !== undefined &&
      (project.links.live !== undefined || project.links.repository !== undefined),
  };
}
