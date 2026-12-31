import { parseProjectsCatalog, type ProjectRecord } from './projects.schema.ts';

const RAW_PROJECTS: readonly ProjectRecord[] = [
  {
    slug: 'bodega',
    title: 'Repuestos La Muestra',
    featured: true,
    order: 0,
    opticalMood: 'bodega',
    visualKind: 'interactive-bodega',
    category: {
      es: 'Inventario, ventas y cartera',
      en: 'Inventory, sales and receivables',
    },
    status: {
      es: 'Demo con datos inventados',
      en: 'Demo with made-up data',
    },
    line: {
      es: 'Sistema para una bodega de repuestos: cada venta descuenta el inventario y deja la deuda en la cartera, sin cuadernos ni hojas de cálculo.',
      en: 'A system for an auto parts store: every sale updates the stock and records what each customer owes, no notebooks or spreadsheets.',
    },
    preview: {
      src: '/media/works/bodega-vender.webp',
      mobileSrc: '/media/works/bodega-m-cartera.webp',
      alt: {
        es: 'Pantalla de ventas del sistema: catálogo de repuestos a la izquierda y la cuenta del cliente a la derecha.',
        en: 'Sales screen: the parts catalog on the left and the customer bill on the right.',
      },
      width: 1600,
      height: 1000,
    },
    summary: {
      es: 'Sistema web para una bodega de repuestos automotrices que manejaba su inventario de forma muy básica. Une en un solo lugar el inventario, las ventas de mostrador, las facturas y lo que cada cliente debe. La versión publicada es una demo con datos inventados que cualquiera puede probar desde el celular.',
      en: 'A web system for an auto parts store that managed its inventory in a very basic way. It brings stock, counter sales, invoices and what each customer owes into one place. The published version is a demo with made-up data that anyone can try from a phone.',
    },
    scope: {
      es: 'Inventario con ubicación en bodega y movimientos, ventas con precio público o mayorista, pagos en efectivo, transferencia, tarjeta, crédito o mixtos, cartera con vencimientos y abonos, fichas de clientes con su cupo, y una prueba guiada de un minuto.',
      en: 'Inventory with shelf locations and stock history, sales with retail or wholesale prices, cash, transfer, card, credit or split payments, receivables with due dates and partial payments, customer records with credit limits, and a one-minute guided tour.',
    },
    architecture: {
      overview: {
        es: 'Las reglas del negocio viven aparte de la pantalla: la venta, el comprobante y la cartera usan las mismas funciones, y los datos pasan por una capa que hoy guarda en el navegador y mañana puede conectarse a un servidor sin tocar lo demás.',
        en: 'Business rules live apart from the screens: the sale, the receipt and the receivables all use the same functions, and data goes through a layer that stores it in the browser today and can be connected to a server later without touching anything else.',
      },
      modules: [
        {
          path: 'src/domain',
          responsibility: {
            es: 'Reglas puras en pesos enteros: totales con descuentos e IVA, crédito y estados de cada factura, y las verdades que siempre se cumplen.',
            en: 'Pure rules in whole pesos: totals with discounts and VAT, credit and invoice states, and the invariants that must always hold.',
          },
        },
        {
          path: 'src/data',
          responsibility: {
            es: 'Repositorios intercambiables con datos validados con Zod y guardados en el navegador; 120 facturas de ejemplo generadas siempre igual.',
            en: 'Swappable repositories with Zod-validated data stored in the browser; 120 sample invoices generated the same way every time.',
          },
        },
        {
          path: 'src/features',
          responsibility: {
            es: 'Pantallas de inicio, inventario, ventas, facturas, cartera y clientes, con navegación propia para celular.',
            en: 'Home, inventory, sales, invoices, receivables and customer screens, with a dedicated mobile navigation.',
          },
        },
      ],
    },
    engineeringDecisions: [
      {
        title: { es: 'Lo que ves al cobrar es lo que se factura', en: 'What you see at checkout is what gets invoiced' },
        detail: {
          es: 'Pantalla, factura y comprobante calculan con la misma función. Cinco casos con valores exactos lo comprueban en cada cambio.',
          en: 'The screen, the invoice and the receipt all calculate with the same function. Five cases with exact values check it on every change.',
        },
      },
      {
        title: { es: 'Seis verdades que nunca se rompen', en: 'Six rules that never break' },
        detail: {
          es: 'El inventario nunca queda negativo y la deuda de cada cliente siempre es la suma de sus facturas. Se verifica después de 200 operaciones al azar.',
          en: 'Stock never goes negative and each customer’s debt always equals the sum of their invoices. It is verified after 200 random operations.',
        },
      },
      {
        title: { es: 'Pensado primero para el celular', en: 'Designed for the phone first' },
        detail: {
          es: 'Barra inferior, listas en lugar de tablas y la cuenta como una hoja que sube desde abajo. Probado de punta a punta a 390 px y 1366 px.',
          en: 'A bottom bar, lists instead of tables and the bill as a sheet that slides up. Tested end to end at 390 px and 1366 px.',
        },
      },
    ],
    stack: ['React 19', 'TypeScript', 'TanStack Router', 'TanStack Query', 'Zustand', 'Zod', 'Tailwind CSS', 'Vitest', 'Playwright'],
    gallery: [
      {
        src: '/media/works/bodega-inicio.webp',
        alt: {
          es: 'Inicio del sistema: cartera vencida, cobros de la semana, productos agotados y ventas por mes.',
          en: 'System home: overdue balances, collections due this week, out-of-stock items and monthly sales.',
        },
        caption: {
          es: 'Inicio: primero lo que pide atención hoy.',
          en: 'Home: what needs attention today comes first.',
        },
        width: 1600,
        height: 1000,
      },
      {
        src: '/media/works/bodega-cartera.webp',
        alt: {
          es: 'Cartera: totales al día, por vencer y vencidos, y la lista de facturas con su saldo.',
          en: 'Receivables: current, due soon and overdue totals, and the list of invoices with their balance.',
        },
        caption: {
          es: 'Cartera: quién debe, cuánto y desde cuándo.',
          en: 'Receivables: who owes, how much and since when.',
        },
        width: 1600,
        height: 1000,
      },
    ],
    links: {
      live: 'https://sebasmesa.github.io/demo-repuestos/',
    },
  },
  {
    slug: 'campus',
    title: 'Campus',
    featured: false,
    order: 2,
    opticalMood: 'campus',
    visualKind: 'interactive-campus',
    category: {
      es: 'Plataforma Educativa de Programación',
      en: 'Interactive Learning Platform',
    },
    status: {
      es: 'En desarrollo',
      en: 'In development',
    },
    line: {
      es: 'Plataforma para que estudiantes de colegio aprendan a crear páginas web escribiendo código real en el navegador, con corrección al instante.',
      en: 'A platform where high school students learn to build websites by writing real code in the browser, with instant feedback.',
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
    title: 'Bonco',
    featured: false,
    order: 1,
    opticalMood: 'bonco',
    visualKind: 'media',
    category: {
      es: 'Sitio web corporativo',
      en: 'Corporate website',
    },
    status: {
      es: 'En línea',
      en: 'Live',
    },
    line: {
      es: 'Sitio para una empresa textil: presenta sus servicios con claridad y facilita que los clientes la contacten desde cualquier pantalla.',
      en: 'A website for a textile company: it presents its services clearly and makes it easy to get in touch from any screen.',
    },
    preview: {
      src: '/media/works/bonco-hero.webp',
      alt: {
        es: 'Portada del sitio de Bonco con su menú y la presentación de sus servicios textiles.',
        en: 'Bonco homepage with its menu and textile services.',
      },
      width: 1560,
      height: 638,
    },
    summary: {
      es: 'Sitio web corporativo de Bonco, empresa textil con más de 20 años en bondeado y laminado para moda íntima. Presenta sus servicios con claridad y facilita el contacto desde cualquier dispositivo.',
      en: 'Corporate website for Bonco, a textile company with over 20 years in bonding and laminating for intimate apparel. It presents their services clearly and makes it easy to get in touch from any device.',
    },
    stack: ['PHP', 'TailwindCSS', 'MySQL'],
    gallery: [
      {
        src: '/media/works/bonco-hero.webp',
        alt: {
          es: 'Portada del sitio web de Bonco con su barra de navegación y la presentación de sus servicios textiles.',
          en: 'Bonco website homepage with its navigation bar and textile services showcase.',
        },
        caption: {
          es: 'Portada institucional de bonco.com.co con sus servicios de bondeado y laminado textil.',
          en: 'Institutional homepage of bonco.com.co presenting its textile bonding and laminating services.',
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
