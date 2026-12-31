import { z } from 'zod';
import { LocalizedTextSchema } from './projects.schema.ts';

export const CraftTechItemSchema = z.union([z.string().min(1), LocalizedTextSchema]);

/**
 * Cada fila tiene dos registros:
 * - "Por fuera": título y explicación en palabras de cualquier dueño de negocio.
 * - "Por dentro": nombre técnico y tecnologías, en monoespaciada.
 */
export const CraftBandSchema = z
  .object({
    id: z.string().min(1),
    title: LocalizedTextSchema,
    plain: LocalizedTextSchema,
    technicalTitle: LocalizedTextSchema,
    technical: LocalizedTextSchema,
    technologies: z.array(CraftTechItemSchema).min(1),
  })
  .strict();

export type CraftBand = z.output<typeof CraftBandSchema>;

const RAW_CRAFT_BANDS: readonly CraftBand[] = [
  {
    id: 'websites',
    title: { es: 'Páginas web', en: 'Websites' },
    plain: {
      es: 'Una página que explica qué vendes, se ve bien en el celular y carga rápido, para que te escriban en vez de irse.',
      en: 'A site that explains what you sell, looks good on a phone and loads fast, so people get in touch instead of leaving.',
    },
    technicalTitle: { es: 'Frontend e interfaces', en: 'Frontend & interfaces' },
    technical: {
      es: 'Componentes accesibles, animaciones que no bloquean el hilo principal y gráficos WebGL2 medidos.',
      en: 'Accessible components, animations that never block the main thread and measured WebGL2 graphics.',
    },
    technologies: [
      'React 19',
      'TypeScript',
      'Next.js',
      'CSS Modules / OKLCH',
      'Tailwind CSS',
      'Angular',
      'WebGL2 / GLSL',
      'GSAP / Motion',
    ],
  },
  {
    id: 'systems',
    title: { es: 'Sistemas a la medida', en: 'Custom systems' },
    plain: {
      es: 'Inventario, ventas, facturas o lo que hoy llevas en cuadernos y hojas de cálculo, en un sistema que hace las cuentas por ti.',
      en: 'Inventory, sales, invoices or whatever you track in notebooks and spreadsheets today, in a system that does the math for you.',
    },
    technicalTitle: { es: 'Backend y bases de datos', en: 'Backend & databases' },
    technical: {
      es: 'Modelado relacional, seguridad por filas (RLS) y APIs pensadas para responder bien en producción.',
      en: 'Relational modeling, row-level security (RLS) and APIs built to hold up in production.',
    },
    technologies: ['Node.js', 'PostgreSQL', 'Supabase (RLS)', 'MySQL', 'PHP', 'Python', 'Firebase'],
  },
  {
    id: 'automation',
    title: { es: 'Automatizaciones', en: 'Automations' },
    plain: {
      es: 'Conectar las herramientas que ya usas, como WhatsApp o tus hojas de cálculo, para dejar de repetir tareas a mano.',
      en: 'Connecting the tools you already use, like WhatsApp or your spreadsheets, so you stop repeating tasks by hand.',
    },
    technicalTitle: { es: 'Automatización y APIs', en: 'Automation & APIs' },
    technical: {
      es: 'Flujos en n8n que conectan APIs REST, datos en JSON y la API oficial de WhatsApp.',
      en: 'n8n workflows connecting REST APIs, JSON data and the official WhatsApp API.',
    },
    technologies: [
      'n8n',
      'WhatsApp Cloud API',
      { es: 'APIs REST', en: 'REST APIs' },
      { es: 'Flujos JSON', en: 'JSON workflows' },
    ],
  },
  {
    id: 'quality',
    title: { es: 'Arreglos y mejoras', en: 'Fixes & improvements' },
    plain: {
      es: 'Tu página carga lento, se ve mal en el celular o dejó de funcionar: la reviso, te explico qué pasa y la dejo bien.',
      en: 'Your site is slow, looks broken on phones or stopped working: I review it, explain what is wrong and fix it.',
    },
    technicalTitle: { es: 'Arquitectura y calidad', en: 'Architecture & quality' },
    technical: {
      es: 'Monorepos ordenados, cabeceras de seguridad CSP, pruebas automáticas y control real del rendimiento.',
      en: 'Tidy monorepos, strict CSP security headers, automated tests and real performance budgets.',
    },
    technologies: ['pnpm Workspaces', 'Base UI / WCAG 2.2 AA', 'CSP Nonces', 'Zod', 'Vitest', 'Core Web Vitals'],
  },
];

export const CRAFT_BANDS: readonly CraftBand[] = RAW_CRAFT_BANDS.map((band) =>
  CraftBandSchema.parse(band),
);
