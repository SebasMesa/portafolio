import { z } from 'zod';
import { LocalizedTextSchema } from './projects.schema.ts';

export const CraftTechItemSchema = z.union([z.string().min(1), LocalizedTextSchema]);

export const CraftBandSchema = z
  .object({
    id: z.string().min(1),
    index: z.string().min(2),
    title: LocalizedTextSchema,
    description: LocalizedTextSchema,
    technologies: z.array(CraftTechItemSchema).min(1),
  })
  .strict();

export type CraftBand = z.output<typeof CraftBandSchema>;

const RAW_CRAFT_BANDS: readonly CraftBand[] = [
  {
    id: 'interfaces-motion',
    index: '01',
    title: {
      es: 'Frontend & Interfaces',
      en: 'Frontend & Interfaces',
    },
    description: {
      es: 'Componentes accesibles, animaciones fluidas sin bloquear el hilo principal y gráficos WebGL2 optimizados.',
      en: 'Accessible UI components, smooth non-blocking animations, and lean WebGL2 graphics.',
    }, // COPY-GEN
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
    id: 'systems-backend',
    index: '02',
    title: {
      es: 'Backend & Bases de datos',
      en: 'Backend & Databases',
    },
    description: {
      es: 'Modelado relacional, seguridad por filas (RLS) y APIs pensadas para responder bien en producción.',
      en: 'Relational modeling, row-level security (RLS), and reliable production APIs.',
    }, // COPY-GEN
    technologies: [
      'Node.js',
      'PostgreSQL',
      'Supabase (RLS)',
      'MySQL',
      'PHP',
      'Python',
      'Firebase',
    ],
  },
  {
    id: 'quality-architecture',
    index: '03',
    title: {
      es: 'Arquitectura & Calidad',
      en: 'Architecture & Quality',
    },
    description: {
      es: 'Monorepos ordenados, cabeceras de seguridad CSP, tests automatizados y control real de rendimiento.',
      en: 'Clean monorepos, strict CSP security headers, automated tests, and performance budgets.',
    }, // COPY-GEN
    technologies: [
      'pnpm Workspaces',
      'Base UI / WCAG 2.2 AA',
      'CSP Nonces',
      'Zod',
      'Vitest',
      'Core Web Vitals',
    ],
  },
  {
    id: 'automation-apis',
    index: '04',
    title: {
      es: 'Automatización & APIs',
      en: 'Automation & APIs',
    },
    description: {
      es: 'Diseño de automatizaciones y orquestación de procesos en n8n conectando flujos JSON y APIs REST.',
      en: 'Process orchestration and workflow automation in n8n connecting JSON pipelines and REST APIs.',
    }, // COPY-GEN
    technologies: [
      'n8n',
      { es: 'Automatizaciones', en: 'Automations' },
      { es: 'Flujos JSON', en: 'JSON Workflows' },
      { es: 'APIs REST', en: 'REST APIs' },
    ],
  },
];

const SHOULD_VALIDATE = import.meta.env.DEV || import.meta.env.SSR || import.meta.env.MODE === 'test';

export const CRAFT_BANDS: readonly CraftBand[] = SHOULD_VALIDATE
  ? RAW_CRAFT_BANDS.map((band) => CraftBandSchema.parse(band))
  : RAW_CRAFT_BANDS;
